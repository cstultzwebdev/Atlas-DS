/**
 * Theme Studio engine: turns "brand color + neutral" into overrides for the semantic
 * `--ds-color-*` variables that Tailwind's `@theme inline` block reads (see src/styles/tokens.css).
 *
 * It works from the token references, not from hand-picked roles: every semantic role that
 * points at the brand family (`{color.indigo.600}`) is re-pointed at the same step of the new
 * brand scale, and every role on the neutral family (`{color.gray.900}`) at the new neutral.
 * Then it re-runs the build's contrast gate (tokens.contrast) on the result and, where a brand
 * role fails, moves it one step at a time until it passes.
 */
import { tokens } from '@/styles/tokens.generated';

import { contrast, formatOklch, hexToOklch, hueDistance, isHex, parseColor, toHex } from './color';
import {
  BRAND_PALETTES,
  NEUTRAL_PALETTES,
  SCALE_STEPS,
  type BrandName,
  type NeutralName,
  type Scale,
  type Step,
} from './palettes';

export type Mode = 'light' | 'dark';
export type Role = keyof typeof tokens.semantic.light;
type Roles = Record<Role, string>;

export type BrandChoice = { kind: 'preset'; name: BrandName } | { kind: 'custom'; hex: string };

export interface ThemeConfig {
  brand: BrandChoice;
  neutral: NeutralName;
}

export interface ContrastResult {
  mode: Mode;
  fg: Role;
  bg: Role;
  ratio: number;
  min: number;
  ok: boolean;
}

export interface BuiltTheme {
  scales: { brand: Scale; neutral: Scale };
  /** The overridden roles per mode (same keys in both). */
  roles: Record<Mode, Partial<Roles>>;
  /** Every pair the build checks, re-run on this theme. */
  contrast: ContrastResult[];
  /** Human-readable notes for roles moved off their usual step to keep contrast. */
  adjustments: string[];
  /** CSS to inject. Empty for the default theme. */
  css: string;
}

const MODES: Mode[] = ['light', 'dark'];
const REF_RE = /^\{color\.([a-z]+)\.(\d+)\}$/;

function refOf(mode: Mode, role: Role): { family: string; step: Step } | null {
  const m = tokens.semanticRefs[mode][role].match(REF_RE);
  return m?.[1] && m[2] ? { family: m[1], step: Number(m[2]) as Step } : null;
}

/** The families the tokens use today: whatever `primary` and `bg` point at (indigo + gray). */
export const SOURCE_BRAND = refOf('light', 'primary')?.family as BrandName;
export const SOURCE_NEUTRAL = refOf('light', 'bg')?.family as NeutralName;

export const DEFAULT_THEME: ThemeConfig = {
  brand: { kind: 'preset', name: SOURCE_BRAND },
  neutral: SOURCE_NEUTRAL,
};

export function isDefaultTheme(config: ThemeConfig): boolean {
  return (
    config.brand.kind === 'preset' &&
    config.brand.name === SOURCE_BRAND &&
    config.neutral === SOURCE_NEUTRAL
  );
}

// ── scales ──────────────────────────────────────────────────────────────────

/**
 * Build a 50–950 scale around any color, shaped like Tailwind's own palettes:
 * borrow the lightness and chroma curve of the Tailwind palette closest in hue, scale the
 * chroma to the picked color, and keep that palette's slight hue drift across steps.
 * The picked color itself lands, unchanged, on the step closest to it in lightness.
 * (Colors are not gamut-mapped: like Tailwind's palettes, they may exceed sRGB and the browser
 * maps them to the display; contrast is measured on the sRGB-clipped value, as in the build.)
 */
export function generateScale(hex: string): Scale {
  const target = hexToOklch(hex);
  const template = (Object.values(BRAND_PALETTES) as Scale[])
    .map((scale) => ({ scale, hue: parseColor(scale[500]).h }))
    .sort((a, b) => hueDistance(a.hue, target.h) - hueDistance(b.hue, target.h))[0]!.scale;
  const tpl = SCALE_STEPS.map((step) => ({ step, ...parseColor(template[step]) }));
  // 50 and 950 are the subtle fills (accent-subtle in light and dark), so they only take the
  // picked color when it is lighter or darker than Tailwind's own ends; otherwise 100–900.
  const first = tpl[0]!;
  const last = tpl[tpl.length - 1]!;
  const anchor =
    target.l >= first.l
      ? first
      : target.l <= last.l
        ? last
        : tpl
            .slice(1, -1)
            .reduce((best, t) =>
              Math.abs(t.l - target.l) < Math.abs(best.l - target.l) ? t : best,
            );
  const ratio = Math.min(target.c / anchor.c, 1.5);

  const scale = {} as Scale;
  for (const t of tpl) {
    scale[t.step] =
      t.step === anchor.step
        ? formatOklch(target)
        : formatOklch({
            l: t.l,
            c: Math.min(t.c * ratio, 0.37),
            h: target.h + (t.h - anchor.h),
          });
  }
  return scale;
}

export function brandScale(choice: BrandChoice): Scale {
  return choice.kind === 'preset' ? BRAND_PALETTES[choice.name] : generateScale(choice.hex);
}

// ── roles ───────────────────────────────────────────────────────────────────

/** Roles with an alpha (ring-subtle at 40%) keep it when their color changes. */
function withAlphaOf(defaultValue: string, color: string): string {
  const pct = defaultValue.match(/\/\s*([\d.]+)%\)$/)?.[1];
  if (pct) return color.replace(/\)$/, ` / ${pct}%)`);
  const hexAlpha = defaultValue.match(/^#[0-9a-f]{6}([0-9a-f]{2})$/i)?.[1];
  if (hexAlpha) return `${toHex(color)}${hexAlpha.toUpperCase()}`;
  return color;
}

const minFor = (fg: Role, bg: Role) =>
  tokens.contrast.find((c) => c.mode === 'light' && c.fg === fg && c.bg === bg)?.min ?? 4.5;

/** Brand roles that may move along the scale to pass contrast, and the pairs that decide it. */
interface NudgeResult {
  score: number;
  offset: number;
  onColor?: string;
}

const NUDGES: { keys: Role[]; onColor?: Role; checks: [Role, Role][] }[] = [
  {
    keys: ['primary', 'primary-hover'],
    onColor: 'primary-fg',
    checks: [
      ['primary-fg', 'primary'],
      ['primary-fg', 'primary-hover'],
      ['primary', 'surface'],
    ],
  },
  { keys: ['ring', 'ring-subtle'], checks: [['ring', 'bg']] },
  { keys: ['accent-subtle-fg'], checks: [['accent-subtle-fg', 'accent-subtle']] },
];

const stepAt = (step: Step, offset: number): Step => {
  const i = SCALE_STEPS.indexOf(step) + offset;
  return SCALE_STEPS[Math.min(Math.max(i, 0), SCALE_STEPS.length - 1)]!;
};

export function buildTheme(config: ThemeConfig): BuiltTheme {
  const scales = { brand: brandScale(config.brand), neutral: NEUTRAL_PALETTES[config.neutral] };
  const roles = { light: {}, dark: {} } as Record<Mode, Partial<Roles>>;
  const adjustments: string[] = [];

  for (const mode of MODES) {
    const defaults = tokens.semantic[mode] as Roles;
    const out = roles[mode];
    const steps: Partial<Record<Role, Step>> = {};

    // 1. Re-point brand and neutral references at the new scales.
    for (const role of Object.keys(defaults) as Role[]) {
      const ref = refOf(mode, role);
      if (!ref) continue;
      const scale =
        ref.family === SOURCE_BRAND
          ? scales.brand
          : ref.family === SOURCE_NEUTRAL
            ? scales.neutral
            : null;
      if (!scale) continue;
      steps[role] = ref.step;
      out[role] = withAlphaOf(defaults[role], scale[ref.step]);
    }

    const value = (role: Role) => out[role] ?? defaults[role];
    const ratio = (fg: Role, bg: Role) => contrast(value(fg), value(bg));
    // Text on the brand color: white, or the neutral's darkest step, whichever reads better.
    const onColors = [defaults['primary-fg'], scales.neutral[950]];

    // 2. Contrast guard: walk failing brand roles along the scale (darker in light mode,
    //    lighter in dark mode), the same pairs the build gate checks.
    const direction = mode === 'light' ? 1 : -1;
    for (const nudge of NUDGES) {
      if (!nudge.keys.every((k) => steps[k] !== undefined)) continue;
      const base = Object.fromEntries(nudge.keys.map((k) => [k, steps[k]!])) as Record<Role, Step>;
      const candidates = nudge.onColor ? onColors : [undefined];
      // score ≥ 1 means every check passes; the smallest offset that passes wins.
      let best: NudgeResult | null = null;

      for (let k = 0; k <= 3; k++) {
        const offset = k * direction;
        let atOffset: NudgeResult | null = null;
        for (const onColor of candidates) {
          for (const key of nudge.keys) {
            out[key] = withAlphaOf(defaults[key], scales.brand[stepAt(base[key], offset)]);
          }
          if (nudge.onColor && onColor) out[nudge.onColor] = onColor;
          const score = Math.min(...nudge.checks.map(([fg, bg]) => ratio(fg, bg) / minFor(fg, bg)));
          // Strictly better only, so ties keep the token's own on-color (white).
          if (!atOffset || score > atOffset.score) atOffset = { score, offset, onColor };
        }
        if (!best || atOffset!.score > best.score) best = atOffset;
        if (atOffset!.score >= 1) {
          best = atOffset;
          break;
        }
      }

      for (const key of nudge.keys) {
        out[key] = withAlphaOf(defaults[key], scales.brand[stepAt(base[key], best!.offset)]);
      }
      if (nudge.onColor && best!.onColor) out[nudge.onColor] = best!.onColor;
      if (best!.offset !== 0) {
        const from = base[nudge.keys[0]!];
        const to = stepAt(from, best!.offset);
        adjustments.push(
          `${mode === 'light' ? 'Light' : 'Dark'}: ${nudge.keys[0]} uses ${to} instead of ${from} for contrast.`,
        );
      }
    }
  }

  const contrastResults: ContrastResult[] = tokens.contrast.map(({ mode, fg, bg, min }) => {
    const m = mode as Mode;
    const r = contrast(
      roles[m][fg as Role] ?? tokens.semantic[m][fg as Role],
      roles[m][bg as Role] ?? tokens.semantic[m][bg as Role],
    );
    return {
      mode: m,
      fg: fg as Role,
      bg: bg as Role,
      ratio: Math.round(r * 100) / 100,
      min,
      ok: r >= min,
    };
  });

  return {
    scales,
    roles,
    contrast: contrastResults,
    adjustments,
    css: isDefaultTheme(config) ? '' : toCss(roles, config, scales.brand),
  };
}

// ── CSS ─────────────────────────────────────────────────────────────────────

function describe(config: ThemeConfig): string {
  const brand = config.brand.kind === 'preset' ? config.brand.name : `custom ${config.brand.hex}`;
  return `brand ${brand}, neutral ${config.neutral}`;
}

/**
 * Same three selectors as tokens.css, each with one extra attribute/pseudo so it outranks the
 * generated rules whatever order the stylesheets load in (Vite injects CSS after this <style>
 * in dev). Light and dark set the same variables, so the doubled `:root` never leaks light
 * values into dark mode. The dark selector also matches nested `data-theme="dark"` elements
 * (the intro cover), as the generated one does.
 */
function toCss(roles: Record<Mode, Partial<Roles>>, config: ThemeConfig, brand: Scale): string {
  // Light maps `fg` to the neutral but dark maps it to white (and the reverse for `surface`),
  // so each block writes the union of both, falling back to the token's own value.
  const keys = [...new Set([...Object.keys(roles.light), ...Object.keys(roles.dark)])] as Role[];
  const block = (mode: Mode, pad: string) =>
    keys
      .map(
        (role) => `${pad}--ds-color-${role}: ${roles[mode][role] ?? tokens.semantic[mode][role]};`,
      )
      .join('\n');
  return `/* Atlas Theme Studio: ${describe(config)} */
:root:root,
[data-theme='light'][data-theme] {
${block('light', '  ')}
}
[data-theme='dark'][data-theme] {
${block('dark', '  ')}
}
@media (prefers-color-scheme: dark) {
  :root:root:not([data-theme]) {
${block('dark', '    ')}
  }
}
${textureFilter(brand)}`;
}

/**
 * The page texture (index.css) is a still of the indigo cover shader. Turn its hue to the new
 * brand, or drop its color for a near-gray brand. hue-rotate() keeps luminance, so the
 * texture's contrast notes in index.css still hold.
 */
function textureFilter(brand: Scale): string {
  const to = parseColor(brand[500]);
  const from = parseColor(BRAND_PALETTES[SOURCE_BRAND][500]);
  const delta = Math.round((((to.h - from.h + 540) % 360) - 180) * 10) / 10;
  const filter = to.c < 0.04 ? 'grayscale(1)' : delta === 0 ? '' : `hue-rotate(${delta}deg)`;
  return filter ? `.root::before {\n  filter: ${filter};\n}\n` : '';
}

// ── persistence ─────────────────────────────────────────────────────────────

/** Read by the inline script in index.html, which injects `css` before first paint. */
export const STORAGE_KEY = 'atlas-theme-colors';
export const STYLE_ID = 'atlas-theme-colors';

export function parseConfig(raw: unknown): ThemeConfig | null {
  if (!raw || typeof raw !== 'object') return null;
  const { brand, neutral } = raw as Partial<ThemeConfig>;
  if (typeof neutral !== 'string' || !(neutral in NEUTRAL_PALETTES)) return null;
  if (brand?.kind === 'preset' && brand.name in BRAND_PALETTES) {
    return { brand: { kind: 'preset', name: brand.name }, neutral };
  }
  if (brand?.kind === 'custom' && typeof brand.hex === 'string' && isHex(brand.hex)) {
    return { brand: { kind: 'custom', hex: brand.hex.toUpperCase() }, neutral };
  }
  return null;
}

export function loadConfig(): ThemeConfig {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as {
      config?: unknown;
    } | null;
    return parseConfig(stored?.config) ?? DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

/** Apply now and remember for the next visit (this browser only). */
export function applyTheme(config: ThemeConfig, css: string): void {
  let style = document.getElementById(STYLE_ID);
  if (!css) {
    style?.remove();
  } else {
    if (!style) {
      style = document.createElement('style');
      style.id = STYLE_ID;
      document.head.append(style);
    }
    style.textContent = css;
  }
  try {
    if (css) localStorage.setItem(STORAGE_KEY, JSON.stringify({ config, css }));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* storage unavailable — still applied for this visit */
  }
}
