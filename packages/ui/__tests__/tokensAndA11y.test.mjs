import test from 'node:test';
import assert from 'node:assert/strict';
import { themes } from '../../tokens/dist/index.mjs';
import { transformFigmaPayloadToDtcg } from '../../tokens/scripts/sync-figma-variables.mjs';
import { getContrastRatio } from '../src/utils/contrast.ts';

const BRANDS = ['brand-a', 'brand-b', 'brand-c'];
const MODES = ['light', 'dark'];

test('all 3 brands x 2 modes share identical semantic token structure and >= 48dp touch targets', () => {
  const baselineKeys = JSON.stringify(Object.keys(themes['brand-a'].light.color).sort());

  for (const brand of BRANDS) {
    for (const mode of MODES) {
      const t = themes[brand][mode];
      assert.ok(t, `Missing compiled theme for ${brand}/${mode}`);
      assert.equal(JSON.stringify(Object.keys(t.color).sort()), baselineKeys);
      assert.ok(
        t.typography.minTouchTarget >= 48,
        `Expected >= 48dp touch target for ${brand}/${mode}, got ${t.typography.minTouchTarget}`
      );
      assert.ok(t.fontFamilyVariable.length > 0);
    }
  }
});

test('every Brand x Mode meets WCAG 2.1 AA (>= 4.5:1) contrast on canvas, elevated cards, and primary buttons', () => {
  for (const brand of BRANDS) {
    for (const mode of MODES) {
      const t = themes[brand][mode];

      const bodyOnCanvas = getContrastRatio(t.color.text.primary, t.color.surface.canvas);
      const bodyOnElevated = getContrastRatio(t.color.text.primary, t.color.surface.elevated);
      const mutedOnCanvas = getContrastRatio(t.color.text.muted, t.color.surface.canvas);
      const labelOnPrimaryBtn = getContrastRatio(t.color.text.onAction, t.color.action.primary);

      assert.ok(
        bodyOnCanvas >= 4.5,
        `${brand}/${mode} text.primary on surface.canvas failed AA (${bodyOnCanvas}:1)`
      );
      assert.ok(
        bodyOnElevated >= 4.5,
        `${brand}/${mode} text.primary on surface.elevated failed AA (${bodyOnElevated}:1)`
      );
      assert.ok(
        mutedOnCanvas >= 4.5,
        `${brand}/${mode} text.muted on surface.canvas failed AA (${mutedOnCanvas}:1)`
      );
      assert.ok(
        labelOnPrimaryBtn >= 4.5,
        `${brand}/${mode} text.onAction on action.primary failed AA (${labelOnPrimaryBtn}:1)`
      );
    }
  }
});

test('Figma Variables REST payload translates cleanly into W3C DTCG tokens with aliases', () => {
  const mockFigmaMeta = {
    variableCollections: {
      col1: {
        name: 'Primitives',
        modes: [{ modeId: 'm1', name: 'Default' }],
        variableIds: ['v_blue'],
      },
      col2: {
        name: 'Semantic',
        modes: [{ modeId: 'm2', name: 'BrandA-Light' }],
        variableIds: ['v_action'],
      },
    },
    variables: {
      v_blue: {
        name: 'color/blue/600',
        resolvedType: 'COLOR',
        valuesByMode: { m1: { r: 0.1137, g: 0.3059, b: 0.8471, a: 1 } },
      },
      v_action: {
        name: 'semantic/action/primary',
        resolvedType: 'COLOR',
        valuesByMode: { m2: { type: 'VARIABLE_ALIAS', id: 'v_blue' } },
      },
    },
  };

  const dtcg = transformFigmaPayloadToDtcg(mockFigmaMeta);
  assert.deepEqual(dtcg['Primitives:Default'].color.blue['600'], {
    $value: '#1D4ED8',
    $type: 'color',
  });
  assert.deepEqual(dtcg['Semantic:BrandA-Light'].semantic.action.primary, {
    $value: '{color.blue.600}',
    $type: 'color',
  });
});
