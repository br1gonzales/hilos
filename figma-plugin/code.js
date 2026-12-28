// RN 0.88 Multi-Brand Tokens — Local Figma Plugin (Plugin API)
//
// Why this bypasses Figma's Enterprise REST API wall:
//   `GET /v1/files/:key/variables/local` requires Figma Enterprise.
//   The local Figma Plugin API (`figma.variables.*`) works on Starter/Free, Pro, Org, and Enterprise!
//
// Two actions:
//   1. "seed-variables": Creates `Primitives` + Semantic collections (3 brands x light/dark),
//      gracefully falling back to separate 1-mode collections on Starter/Free plans.
//   2. "export-dtcg": Reads local Variable Collections & VARIABLE_ALIAS links and outputs
//      W3C DTCG JSON ready to drop into `packages/tokens/scripts/import-plugin-export.mjs`.

figma.showUI(__html__, { width: 420, height: 520, themeColors: true });

function hexToRgb(hex) {
  const clean = hex.replace('#', '').trim();
  return {
    r: parseInt(clean.slice(0, 2), 16) / 255,
    g: parseInt(clean.slice(2, 4), 16) / 255,
    b: parseInt(clean.slice(4, 6), 16) / 255,
  };
}

function rgbToHex({ r, g, b, a = 1 }) {
  const toHex = (n) => Math.round(n * 255).toString(16).padStart(2, '0').toUpperCase();
  const base = `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  return a < 1 ? `${base}${toHex(a)}` : base;
}

function setNested(obj, segments, value) {
  let cursor = obj;
  for (let i = 0; i < segments.length - 1; i++) {
    const k = segments[i];
    if (!cursor[k] || typeof cursor[k] !== 'object') cursor[k] = {};
    cursor = cursor[k];
  }
  cursor[segments[segments.length - 1]] = value;
}

const PRIMITIVES = [
  ['color/neutral/0', 'COLOR', '#FFFFFF'],
  ['color/neutral/50', 'COLOR', '#F8FAFC'],
  ['color/neutral/200', 'COLOR', '#E2E8F0'],
  ['color/neutral/300', 'COLOR', '#CBD5E1'],
  ['color/neutral/600', 'COLOR', '#475569'],
  ['color/neutral/800', 'COLOR', '#1E293B'],
  ['color/neutral/900', 'COLOR', '#0F172A'],
  ['color/neutral/950', 'COLOR', '#020617'],
  ['color/blue/300', 'COLOR', '#93C5FD'],
  ['color/blue/400', 'COLOR', '#60A5FA'],
  ['color/blue/600', 'COLOR', '#1D4ED8'],
  ['color/blue/700', 'COLOR', '#1E40AF'],
  ['color/emerald/300', 'COLOR', '#6EE7B7'],
  ['color/emerald/400', 'COLOR', '#34D399'],
  ['color/emerald/700', 'COLOR', '#047857'],
  ['color/emerald/800', 'COLOR', '#065F46'],
  ['color/violet/300', 'COLOR', '#C4B5FD'],
  ['color/violet/400', 'COLOR', '#A78BFA'],
  ['color/violet/700', 'COLOR', '#6D28D9'],
  ['color/violet/800', 'COLOR', '#5B21B6'],
  ['color/red/300', 'COLOR', '#FCA5A5'],
  ['color/red/700', 'COLOR', '#B91C1C'],
  ['space/xs', 'FLOAT', 4],
  ['space/sm', 'FLOAT', 8],
  ['space/md', 'FLOAT', 16],
  ['space/lg', 'FLOAT', 24],
  ['space/xl', 'FLOAT', 32],
  ['radius/sm', 'FLOAT', 6],
  ['radius/md', 'FLOAT', 10],
  ['radius/lg', 'FLOAT', 16],
  ['radius/pill', 'FLOAT', 999],
  ['typography/size/caption', 'FLOAT', 12],
  ['typography/size/body', 'FLOAT', 16],
  ['typography/size/title', 'FLOAT', 20],
  ['typography/size/heading', 'FLOAT', 26],
  ['typography/minTouchTarget', 'FLOAT', 48],
];

const BRAND_MODES = {
  'BrandA-Light': {
    'semantic/brandName': ['STRING', 'Brand A (Fintech)'],
    'semantic/fontFamilyVariable': ['STRING', 'InterVariable'],
    'semantic/surface/canvas': ['ALIAS', 'color/neutral/0'],
    'semantic/surface/elevated': ['ALIAS', 'color/neutral/50'],
    'semantic/surface/border': ['ALIAS', 'color/neutral/200'],
    'semantic/text/primary': ['ALIAS', 'color/neutral/900'],
    'semantic/text/muted': ['ALIAS', 'color/neutral/600'],
    'semantic/text/onAction': ['ALIAS', 'color/neutral/0'],
    'semantic/action/primary': ['ALIAS', 'color/blue/600'],
    'semantic/action/primaryPressed': ['ALIAS', 'color/blue/700'],
    'semantic/action/focusRing': ['ALIAS', 'color/blue/600'],
    'semantic/status/danger': ['ALIAS', 'color/red/700'],
    'semantic/component/buttonRadius': ['ALIAS', 'radius/md'],
  },
  'BrandA-Dark': {
    'semantic/brandName': ['STRING', 'Brand A (Fintech)'],
    'semantic/fontFamilyVariable': ['STRING', 'InterVariable'],
    'semantic/surface/canvas': ['ALIAS', 'color/neutral/950'],
    'semantic/surface/elevated': ['ALIAS', 'color/neutral/900'],
    'semantic/surface/border': ['ALIAS', 'color/neutral/800'],
    'semantic/text/primary': ['ALIAS', 'color/neutral/50'],
    'semantic/text/muted': ['ALIAS', 'color/neutral/300'],
    'semantic/text/onAction': ['ALIAS', 'color/neutral/950'],
    'semantic/action/primary': ['ALIAS', 'color/blue/300'],
    'semantic/action/primaryPressed': ['ALIAS', 'color/blue/400'],
    'semantic/action/focusRing': ['ALIAS', 'color/blue/300'],
    'semantic/status/danger': ['ALIAS', 'color/red/300'],
    'semantic/component/buttonRadius': ['ALIAS', 'radius/md'],
  },
  'BrandB-Light': {
    'semantic/brandName': ['STRING', 'Brand B (Retail)'],
    'semantic/fontFamilyVariable': ['STRING', 'PlusJakartaSansVariable'],
    'semantic/surface/canvas': ['ALIAS', 'color/neutral/0'],
    'semantic/surface/elevated': ['ALIAS', 'color/neutral/50'],
    'semantic/surface/border': ['ALIAS', 'color/neutral/200'],
    'semantic/text/primary': ['ALIAS', 'color/neutral/900'],
    'semantic/text/muted': ['ALIAS', 'color/neutral/600'],
    'semantic/text/onAction': ['ALIAS', 'color/neutral/0'],
    'semantic/action/primary': ['ALIAS', 'color/emerald/700'],
    'semantic/action/primaryPressed': ['ALIAS', 'color/emerald/800'],
    'semantic/action/focusRing': ['ALIAS', 'color/emerald/700'],
    'semantic/status/danger': ['ALIAS', 'color/red/700'],
    'semantic/component/buttonRadius': ['ALIAS', 'radius/pill'],
  },
  'BrandB-Dark': {
    'semantic/brandName': ['STRING', 'Brand B (Retail)'],
    'semantic/fontFamilyVariable': ['STRING', 'PlusJakartaSansVariable'],
    'semantic/surface/canvas': ['ALIAS', 'color/neutral/950'],
    'semantic/surface/elevated': ['ALIAS', 'color/neutral/900'],
    'semantic/surface/border': ['ALIAS', 'color/neutral/800'],
    'semantic/text/primary': ['ALIAS', 'color/neutral/50'],
    'semantic/text/muted': ['ALIAS', 'color/neutral/300'],
    'semantic/text/onAction': ['ALIAS', 'color/neutral/950'],
    'semantic/action/primary': ['ALIAS', 'color/emerald/300'],
    'semantic/action/primaryPressed': ['ALIAS', 'color/emerald/400'],
    'semantic/action/focusRing': ['ALIAS', 'color/emerald/300'],
    'semantic/status/danger': ['ALIAS', 'color/red/300'],
    'semantic/component/buttonRadius': ['ALIAS', 'radius/pill'],
  },
  'BrandC-Light': {
    'semantic/brandName': ['STRING', 'Brand C (Telecom)'],
    'semantic/fontFamilyVariable': ['STRING', 'DMMonoSansVariable'],
    'semantic/surface/canvas': ['ALIAS', 'color/neutral/0'],
    'semantic/surface/elevated': ['ALIAS', 'color/neutral/50'],
    'semantic/surface/border': ['ALIAS', 'color/neutral/200'],
    'semantic/text/primary': ['ALIAS', 'color/neutral/900'],
    'semantic/text/muted': ['ALIAS', 'color/neutral/600'],
    'semantic/text/onAction': ['ALIAS', 'color/neutral/0'],
    'semantic/action/primary': ['ALIAS', 'color/violet/700'],
    'semantic/action/primaryPressed': ['ALIAS', 'color/violet/800'],
    'semantic/action/focusRing': ['ALIAS', 'color/violet/700'],
    'semantic/status/danger': ['ALIAS', 'color/red/700'],
    'semantic/component/buttonRadius': ['ALIAS', 'radius/sm'],
  },
  'BrandC-Dark': {
    'semantic/brandName': ['STRING', 'Brand C (Telecom)'],
    'semantic/fontFamilyVariable': ['STRING', 'DMMonoSansVariable'],
    'semantic/surface/canvas': ['ALIAS', 'color/neutral/950'],
    'semantic/surface/elevated': ['ALIAS', 'color/neutral/900'],
    'semantic/surface/border': ['ALIAS', 'color/neutral/800'],
    'semantic/text/primary': ['ALIAS', 'color/neutral/50'],
    'semantic/text/muted': ['ALIAS', 'color/neutral/300'],
    'semantic/text/onAction': ['ALIAS', 'color/neutral/950'],
    'semantic/action/primary': ['ALIAS', 'color/violet/300'],
    'semantic/action/primaryPressed': ['ALIAS', 'color/violet/400'],
    'semantic/action/focusRing': ['ALIAS', 'color/violet/300'],
    'semantic/status/danger': ['ALIAS', 'color/red/300'],
    'semantic/component/buttonRadius': ['ALIAS', 'radius/sm'],
  },
};

function resolvedTypeForAlias(primMap, aliasName) {
  const v = primMap.get(aliasName);
  return v ? v.resolvedType : 'COLOR';
}

async function seedVariables() {
  const existingCollections = await figma.variables.getLocalVariableCollectionsAsync();
  let primCollection = existingCollections.find((c) => c.name === 'Primitives');
  if (!primCollection) {
    primCollection = figma.variables.createVariableCollection('Primitives');
    primCollection.renameMode(primCollection.modes[0].modeId, 'Default');
  }
  const primModeId = primCollection.modes[0].modeId;

  const existingVars = await figma.variables.getLocalVariablesAsync();
  const primMap = new Map(
    existingVars.filter((v) => v.variableCollectionId === primCollection.id).map((v) => [v.name, v])
  );

  for (const [name, type, raw] of PRIMITIVES) {
    let variable = primMap.get(name);
    if (!variable) {
      variable = figma.variables.createVariable(name, primCollection, type);
      primMap.set(name, variable);
    }
    variable.setValueForMode(primModeId, type === 'COLOR' ? hexToRgb(raw) : raw);
  }

  // Try creating a single multi-mode `Semantic` collection (Pro/Org/Enterprise).
  // On Starter/Free (max 1 mode per collection), fall back to 6 separate 1-mode collections.
  let multiModeUsed = true;
  let semCollection = existingCollections.find((c) => c.name === 'Semantic');
  const modeNames = Object.keys(BRAND_MODES);
  const modeIdByName = {};

  if (!semCollection) {
    semCollection = figma.variables.createVariableCollection('Semantic');
    semCollection.renameMode(semCollection.modes[0].modeId, modeNames[0]);
  }
  modeIdByName[semCollection.modes[0].name] = semCollection.modes[0].modeId;

  try {
    for (const mName of modeNames) {
      const existing = semCollection.modes.find((m) => m.name === mName);
      if (existing) {
        modeIdByName[mName] = existing.modeId;
      } else {
        modeIdByName[mName] = semCollection.addMode(mName);
      }
    }
  } catch (err) {
    multiModeUsed = false;
  }

  if (multiModeUsed) {
    const semVars = new Map(
      existingVars.filter((v) => v.variableCollectionId === semCollection.id).map((v) => [v.name, v])
    );
    const tokenKeys = Object.keys(BRAND_MODES[modeNames[0]]);
    for (const key of tokenKeys) {
      const [kind, val] = BRAND_MODES[modeNames[0]][key];
      const vType = kind === 'ALIAS' ? resolvedTypeForAlias(primMap, val) : kind;
      let variable = semVars.get(key);
      if (!variable) {
        variable = figma.variables.createVariable(key, semCollection, vType);
        semVars.set(key, variable);
      }
      for (const mName of modeNames) {
        const [k2, v2] = BRAND_MODES[mName][key];
        if (k2 === 'ALIAS') {
          const target = primMap.get(v2);
          variable.setValueForMode(
            modeIdByName[mName],
            figma.variables.createVariableAlias(target)
          );
        } else {
          variable.setValueForMode(modeIdByName[mName], v2);
        }
      }
    }
  } else {
    // Clean up empty multi-mode placeholder collection before creating 1-mode collections
    if (semCollection && semCollection.variableIds.length === 0) {
      try {
        semCollection.remove();
      } catch {
        // Ignore if runtime disallows removing in older API versions
      }
    }
    // Single-mode fallback for Starter/Free plans: one collection per Brand x Mode named `Semantic:<Mode>`
    for (const mName of modeNames) {
      const colName = `Semantic:${mName}`;
      let col = existingCollections.find((c) => c.name === colName);
      if (!col) {
        col = figma.variables.createVariableCollection(colName);
        col.renameMode(col.modes[0].modeId, 'Default');
      }
      const mId = col.modes[0].modeId;
      const colVars = new Map(
        existingVars.filter((v) => v.variableCollectionId === col.id).map((v) => [v.name, v])
      );
      for (const [key, [kind, val]] of Object.entries(BRAND_MODES[mName])) {
        const vType = kind === 'ALIAS' ? resolvedTypeForAlias(primMap, val) : kind;
        let variable = colVars.get(key);
        if (!variable) {
          variable = figma.variables.createVariable(key, col, vType);
          colVars.set(key, variable);
        }
        if (kind === 'ALIAS') {
          variable.setValueForMode(mId, figma.variables.createVariableAlias(primMap.get(val)));
        } else {
          variable.setValueForMode(mId, val);
        }
      }
    }
  }

  return {
    multiModeUsed,
    primitivesCount: PRIMITIVES.length,
    modesCount: modeNames.length,
  };
}

async function exportDtcg() {
  const collections = await figma.variables.getLocalVariableCollectionsAsync();
  const variables = await figma.variables.getLocalVariablesAsync();
  const varById = new Map(variables.map((v) => [v.id, v]));

  const outputs = {};

  for (const col of collections) {
    for (const mode of col.modes) {
      if (col.variableIds.length === 0) continue;
      // Normalize fallback collection name (`Semantic:BrandA-Light` with mode `Default`)
      const key =
        col.name.startsWith('Semantic:') && mode.name === 'Default'
          ? col.name
          : `${col.name}:${mode.name}`;

      const tree = {};
      for (const varId of col.variableIds) {
        const v = varById.get(varId);
        if (!v) continue;
        const raw = v.valuesByMode[mode.modeId];
        if (raw === undefined) continue;

        const dtcgType =
          v.resolvedType === 'COLOR'
            ? 'color'
            : v.resolvedType === 'FLOAT'
              ? 'number'
              : 'string';

        let dtcgValue;
        if (raw && typeof raw === 'object' && raw.type === 'VARIABLE_ALIAS') {
          const target = varById.get(raw.id);
          if (!target) continue;
          dtcgValue = `{${target.name.split('/').map((s) => s.trim()).join('.')}}`;
        } else if (v.resolvedType === 'COLOR') {
          dtcgValue = rgbToHex(raw);
        } else {
          dtcgValue = raw;
        }

        setNested(tree, v.name.split('/').map((s) => s.trim()), {
          $value: dtcgValue,
          $type: dtcgType,
        });
      }

      outputs[key] = tree;
    }
  }

  return outputs;
}

const GITHUB_TOKEN_KEY = 'hilos_github_pat';
const GITHUB_REPO_KEY = 'hilos_github_repo';

figma.ui.onmessage = async (msg) => {
  try {
    if (msg.type === 'load-settings') {
      const token = (await figma.clientStorage.getAsync(GITHUB_TOKEN_KEY)) || '';
      const repo = (await figma.clientStorage.getAsync(GITHUB_REPO_KEY)) || 'br1gonzales/hilos';
      figma.ui.postMessage({ type: 'settings-loaded', token, repo });
    } else if (msg.type === 'save-settings') {
      await figma.clientStorage.setAsync(GITHUB_TOKEN_KEY, msg.token || '');
      await figma.clientStorage.setAsync(GITHUB_REPO_KEY, msg.repo || 'br1gonzales/hilos');
      figma.ui.postMessage({ type: 'settings-saved' });
    } else if (msg.type === 'seed-variables') {
      const info = await seedVariables();
      figma.ui.postMessage({ type: 'seed-ok', info });
    } else if (msg.type === 'export-dtcg') {
      const payload = await exportDtcg();
      figma.ui.postMessage({ type: 'export-ok', payload });
    } else if (msg.type === 'export-and-push') {
      const payload = await exportDtcg();
      figma.ui.postMessage({ type: 'push-ready', payload });
    }
  } catch (err) {
    figma.ui.postMessage({
      type: 'error',
      message: err instanceof Error ? err.message : String(err),
    });
  }
};
