import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Figma Variables REST API -> W3C DTCG (.tokens.json) Synchronizer
//
// Enterprise Pipeline:
//   1. Triggered by GitHub Actions (`repository_dispatch` from Figma webhook or manual `workflow_dispatch`).
//   2. Calls `GET https://api.figma.com/v1/files/:file_key/variables/local` (Figma Enterprise API).
//   3. Maps Figma `COLOR` / `FLOAT` / `STRING` variables and `VARIABLE_ALIAS` links into
//      W3C DTCG (`$value`, `$type`, `{alias.path}`) JSON files under `packages/tokens/src/`.
//   4. Downstream step runs Style Dictionary v4 (`npm run build:tokens`) + WCAG AA contrast tests,
//      then opens an automated Pull Request for design-system review.
//
// Note: For Figma Professional/Org tiers (where `/variables/local` REST API is restricted),
//       Tokens Studio / Figma DTCG Export pushes directly to `src/brands/<brand>/<mode>.tokens.json` and triggers CI.

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SRC_DIR = path.resolve(__dirname, '../src');

function figmaRgbaToHex({ r, g, b, a = 1 }) {
  const toHex = (n) => Math.round(n * 255).toString(16).padStart(2, '0').toUpperCase();
  const base = `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  return a < 1 ? `${base}${toHex(a)}` : base;
}

function setNestedToken(target, pathSegments, tokenObj) {
  let cursor = target;
  for (let i = 0; i < pathSegments.length - 1; i++) {
    const key = pathSegments[i];
    cursor[key] ??= {};
    cursor = cursor[key];
  }
  cursor[pathSegments[pathSegments.length - 1]] = tokenObj;
}

export function transformFigmaPayloadToDtcg(meta) {
  const { variables, variableCollections } = meta;
  const outputs = {};

  for (const collection of Object.values(variableCollections)) {
    for (const mode of collection.modes) {
      const tree = {};
      for (const variableId of collection.variableIds) {
        const variable = variables[variableId];
        if (!variable) continue;

        const rawVal = variable.valuesByMode[mode.modeId];
        if (rawVal === undefined) continue;

        const segments = variable.name.split('/').map((s) => s.trim());
        const dtcgType =
          variable.resolvedType === 'COLOR'
            ? 'color'
            : variable.resolvedType === 'FLOAT'
              ? 'number'
              : 'string';

        let dtcgValue;
        if (rawVal && typeof rawVal === 'object' && rawVal.type === 'VARIABLE_ALIAS') {
          const aliased = variables[rawVal.id];
          if (!aliased) throw new Error(`Broken Figma alias ${rawVal.id} on ${variable.name}`);
          dtcgValue = `{${aliased.name.split('/').map((s) => s.trim()).join('.')}}`;
        } else if (variable.resolvedType === 'COLOR') {
          dtcgValue = figmaRgbaToHex(rawVal);
        } else {
          dtcgValue = rawVal;
        }

        setNestedToken(tree, segments, { $value: dtcgValue, $type: dtcgType });
      }
      outputs[`${collection.name}:${mode.name}`] = tree;
    }
  }

  return outputs;
}

async function main() {
  const token = process.env.FIGMA_TOKEN;
  const fileKey = process.env.FIGMA_FILE_KEY;

  if (!token || !fileKey) {
    console.log('[sync:figma] FIGMA_TOKEN / FIGMA_FILE_KEY not set — validating existing W3C DTCG files in src/...');
    const primitivesPath = path.join(SRC_DIR, 'core/primitives.tokens.json');
    const raw = JSON.parse(await fs.readFile(primitivesPath, 'utf8'));
    if (!raw.color || !raw.space) {
      throw new Error('Invalid core primitives DTCG schema');
    }
    console.log('[sync:figma] Local W3C DTCG token schemas verified.');
    return;
  }

  const res = await fetch(`https://api.figma.com/v1/files/${fileKey}/variables/local`, {
    headers: { 'X-Figma-Token': token },
  });

  if (!res.ok) {
    throw new Error(`Figma API error (${res.status}): ${await res.text()}`);
  }

  const json = await res.json();
  const trees = transformFigmaPayloadToDtcg(json.meta);

  // Map Figma Collection:Mode pairs to our monorepo DTCG file paths
  const FILE_MAP = {
    'Primitives:Default': 'core/primitives.tokens.json',
    'Semantic:BrandA-Light': 'brands/brand-a/light.tokens.json',
    'Semantic:BrandA-Dark': 'brands/brand-a/dark.tokens.json',
    'Semantic:BrandB-Light': 'brands/brand-b/light.tokens.json',
    'Semantic:BrandB-Dark': 'brands/brand-b/dark.tokens.json',
    'Semantic:BrandC-Light': 'brands/brand-c/light.tokens.json',
    'Semantic:BrandC-Dark': 'brands/brand-c/dark.tokens.json',
  };

  for (const [key, relPath] of Object.entries(FILE_MAP)) {
    if (!trees[key]) continue;
    const dest = path.join(SRC_DIR, relPath);
    await fs.mkdir(path.dirname(dest), { recursive: true });
    await fs.writeFile(dest, JSON.stringify(trees[key], null, 2) + '\n', 'utf8');
    console.log(`[sync:figma] Updated ${relPath}`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
