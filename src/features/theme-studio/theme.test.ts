import { afterEach, describe, expect, it } from 'vitest';

import { tokens } from '@/styles/tokens.generated';

import { contrast, formatOklch, hexToOklch, parseColor, toHex } from './color';
import {
  BRAND_PALETTES,
  NEUTRAL_PALETTES,
  SCALE_STEPS,
  type BrandName,
  type NeutralName,
} from './palettes';
import {
  applyTheme,
  buildTheme,
  DEFAULT_THEME,
  generateScale,
  loadConfig,
  parseConfig,
  STORAGE_KEY,
  STYLE_ID,
} from './theme';

describe('color math', () => {
  it('round-trips hex through OKLCH', () => {
    for (const hex of ['#4F46E5', '#FF5733', '#00C2A8', '#111111', '#FFFFFF']) {
      expect(toHex(formatOklch(hexToOklch(hex)))).toBe(hex);
    }
  });

  it('reads Tailwind neutral values whose hue is "none"', () => {
    expect(parseColor('oklch(98.5% 0 none)')).toEqual({ l: 0.985, c: 0, h: 0 });
  });

  it('agrees with the build gate on a known pair', () => {
    const built = tokens.contrast.find(
      (c) => c.mode === 'light' && c.fg === 'primary-fg' && c.bg === 'primary',
    )!;
    const ratio = contrast(tokens.semantic.light['primary-fg'], tokens.semantic.light.primary);
    expect(Math.round(ratio * 100) / 100).toBe(built.ratio);
  });
});

describe('buildTheme', () => {
  it('reproduces the shipped tokens exactly for the default theme', () => {
    const theme = buildTheme(DEFAULT_THEME);
    for (const mode of ['light', 'dark'] as const) {
      for (const [role, value] of Object.entries(theme.roles[mode])) {
        expect(value, `${mode} ${role}`).toBe(
          tokens.semantic[mode][role as keyof typeof tokens.semantic.light],
        );
      }
    }
    expect(theme.css).toBe('');
    expect(theme.adjustments).toEqual([]);
  });

  it('passes the full contrast gate for every brand × neutral pairing it offers', () => {
    for (const brand of Object.keys(BRAND_PALETTES) as BrandName[]) {
      for (const neutral of Object.keys(NEUTRAL_PALETTES) as NeutralName[]) {
        const failures = buildTheme({ brand: { kind: 'preset', name: brand }, neutral })
          .contrast.filter((c) => !c.ok)
          .map((c) => `${brand}/${neutral} ${c.mode} ${c.fg} on ${c.bg}: ${c.ratio}`);
        expect(failures).toEqual([]);
      }
    }
  });

  it('passes the gate for awkward custom colors too', () => {
    for (const hex of ['#F7E017', '#00FF74', '#FF5733', '#1E1E1E', '#FFFFFF', '#8A2BE2']) {
      const failures = buildTheme({
        brand: { kind: 'custom', hex },
        neutral: 'gray',
      }).contrast.filter((c) => !c.ok);
      expect(failures, hex).toEqual([]);
    }
  });

  it('moves a too-light brand color down the scale and says so', () => {
    const theme = buildTheme({ brand: { kind: 'preset', name: 'yellow' }, neutral: 'gray' });
    expect(theme.roles.light.primary).toBe(BRAND_PALETTES.yellow[700]);
    expect(theme.adjustments).toContain('Light: primary uses 700 instead of 600 for contrast.');
  });

  it('keeps the alpha on ring-subtle', () => {
    const theme = buildTheme({ brand: { kind: 'preset', name: 'emerald' }, neutral: 'gray' });
    expect(theme.roles.light['ring-subtle']).toMatch(/\/ 40%\)$/);
  });

  it('writes the same variables in light and dark so neither leaks into the other', () => {
    const { css } = buildTheme({ brand: { kind: 'preset', name: 'rose' }, neutral: 'stone' });
    const blocks = css
      .split('{')
      .slice(1)
      .map((b) => (b.match(/--ds-color-[a-z-]+/g) ?? []).sort());
    const nonEmpty = blocks.filter((b) => b.length);
    expect(nonEmpty).toHaveLength(3);
    expect(nonEmpty[1]).toEqual(nonEmpty[0]);
    expect(nonEmpty[2]).toEqual(nonEmpty[0]);
  });
});

describe('generateScale', () => {
  it('puts the picked color on the step closest in lightness, unchanged', () => {
    const hex = '#3B82F6';
    const scale = generateScale(hex);
    expect(Object.keys(scale).map(Number)).toEqual([...SCALE_STEPS]);
    expect(Object.values(scale).map((v) => toHex(v))).toContain(hex);
  });

  it('runs light to dark', () => {
    const ls = SCALE_STEPS.map((s) => parseColor(generateScale('#00C2A8')[s]).l);
    expect([...ls].sort((a, b) => b - a)).toEqual(ls);
  });
});

describe('persistence', () => {
  afterEach(() => {
    localStorage.clear();
    document.getElementById(STYLE_ID)?.remove();
  });

  it('rejects malformed stored config', () => {
    expect(parseConfig({ brand: { kind: 'preset', name: 'nope' }, neutral: 'gray' })).toBeNull();
    expect(parseConfig({ brand: { kind: 'custom', hex: 'red' }, neutral: 'gray' })).toBeNull();
    expect(parseConfig({ brand: { kind: 'custom', hex: '#abcdef' }, neutral: 'zinc' })).toEqual({
      brand: { kind: 'custom', hex: '#ABCDEF' },
      neutral: 'zinc',
    });
  });

  it('injects, stores and clears the override', () => {
    const config = { brand: { kind: 'preset', name: 'teal' }, neutral: 'slate' } as const;
    applyTheme(config, buildTheme(config).css);
    expect(document.getElementById(STYLE_ID)?.textContent).toContain('--ds-color-primary');
    expect(loadConfig()).toEqual(config);

    applyTheme(DEFAULT_THEME, '');
    expect(document.getElementById(STYLE_ID)).toBeNull();
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(loadConfig()).toEqual(DEFAULT_THEME);
  });
});
