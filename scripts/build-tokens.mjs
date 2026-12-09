#!/usr/bin/env node
/**
 * Design token build — the single source of truth pipeline.
 *
 *   tokens/*.json  (W3C DTCG format, edited by hand or synced from Figma variables)
 *        │
 *        ├─► src/styles/tokens.css            Tailwind v4 @theme + light/dark CSS variables + type utilities
 *        ├─► src/styles/tokens.generated.ts   Typed token object (Storybook docs, JS consumers)
 *        └─► figma/variables.json             Collections/modes/aliases for the Figma variables sync
 *
 * Also enforces WCAG 2.x contrast on key semantic pairs in BOTH modes — the build fails if a
 * token change breaks accessibility.
 *
 * Usage:  node scripts/build-tokens.mjs           write outputs
 *         node scripts/build-tokens.mjs --check   fail if outputs are stale (CI)
 *
 * Zero dependencies on purpose: it runs before `npm install` finishes and in any CI image.
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { contrast, parseShadow, toHex } from './lib/color.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHECK = process.argv.includes('--check');

const load = async (f) => JSON.parse(await readFile(path.join(root, 'tokens', f), 'utf8'));
const [primitives, base, light, dark] = await Promise.all([
  load('primitives.json'),
  load('base.json'),
  load('semantic.light.json'),
  load('semantic.dark.json'),
]);

// ── helpers ─────────────────────────────────────────────────────────────────

/** Flatten a DTCG tree into leaf tokens, inheriting $type from groups. */
function flatten(node, trail = [], inheritedType) {
  const out = [];
  const type = node.$type ?? inheritedType;
  if (node && typeof node === 'object' && '$value' in node) {
    return [
      {
        path: trail,
        type,
        value: node.$value,
        description: node.$description,
        alpha: node.$extensions?.atlas?.alpha,
      },
    ];
  }
  for (const [key, child] of Object.entries(node)) {
    if (key.startsWith('$')) continue;
    out.push(...flatten(child, [...trail, key], type));
  }
  return out;
}

const primitiveTokens = flatten(primitives);
const lookup = new Map(primitiveTokens.map((t) => [t.path.join('.'), t]));

function resolve(value, seen = new Set()) {
  if (typeof value !== 'string') return value;
  const m = value.match(/^\{(.+)\}$/);
  if (!m) return value;
  const ref = m[1];
  if (seen.has(ref)) throw new Error(`Circular token reference: ${ref}`);
  const target = lookup.get(ref);
  if (!target) throw new Error(`Unknown token reference: {${ref}}`);
  seen.add(ref);
  return resolve(target.value, seen);
}

/** ['color','fg','muted'] → 'fg-muted'; ['color','surface','default'] → 'surface' */
const semanticName = (p) =>
  p
    .slice(1)
    .filter((s) => s !== 'default')
    .join('-');
const px = (n) => (n === 9999 ? '9999px' : `${n / 16}rem`);

// ── semantic tokens (light/dark must have identical keys) ─────────────────────

const lightTokens = flatten(light);
const darkTokens = flatten(dark);
const lightNames = lightTokens.map((t) => semanticName(t.path)).sort();
const darkNames = darkTokens.map((t) => semanticName(t.path)).sort();
const missing = lightNames
  .filter((n) => !darkNames.includes(n))
  .concat(darkNames.filter((n) => !lightNames.includes(n)));
if (missing.length) {
  console.error(`✖ Light/dark semantic tokens out of sync: ${missing.join(', ')}`);
  process.exit(1);
}

/** Semantic roles may carry an alpha ($extensions.atlas.alpha), e.g. ring-subtle = ring at 40%. */
// Hex primitives (white, black) get an 8-digit hex; function colors (oklch) get "/ NN%".
const withAlpha = (color, alpha) => {
  if (alpha === undefined) return color;
  const c = String(color);
  if (/^#[0-9a-f]{6}$/i.test(c))
    return (
      c +
      Math.round(alpha * 255)
        .toString(16)
        .padStart(2, '0')
        .toUpperCase()
    );
  return c.replace(/\)$/, ` / ${Math.round(alpha * 100)}%)`);
};
const semantic = {
  light: Object.fromEntries(
    lightTokens.map((t) => [semanticName(t.path), withAlpha(resolve(t.value), t.alpha)]),
  ),
  dark: Object.fromEntries(
    darkTokens.map((t) => [semanticName(t.path), withAlpha(resolve(t.value), t.alpha)]),
  ),
};
const semanticAlpha = {
  light: Object.fromEntries(
    lightTokens.filter((t) => t.alpha !== undefined).map((t) => [semanticName(t.path), t.alpha]),
  ),
  dark: Object.fromEntries(
    darkTokens.filter((t) => t.alpha !== undefined).map((t) => [semanticName(t.path), t.alpha]),
  ),
};
const semanticRefs = {
  light: Object.fromEntries(lightTokens.map((t) => [semanticName(t.path), t.value])),
  dark: Object.fromEntries(darkTokens.map((t) => [semanticName(t.path), t.value])),
};

// ── contrast gate ─────────────────────────────────────────────────────────────

// [foreground, background, minimum ratio]  4.5 = AA body text, 3 = AA large text / UI components
const CONTRAST_PAIRS = [
  ['fg', 'bg', 4.5],
  ['fg', 'surface', 4.5],
  ['fg', 'surface-raised', 4.5],
  ['fg-muted', 'bg', 4.5],
  ['fg-muted', 'surface', 4.5],
  ['fg-subtle', 'surface', 3],
  ['primary-fg', 'primary', 4.5],
  ['primary-fg', 'primary-hover', 4.5],
  ['primary', 'surface', 3],
  ['danger-fg', 'danger', 4.5],
  ['danger-fg', 'danger-hover', 4.5],
  ['success-fg', 'success', 4.5],
  ['success-fg', 'success-hover', 4.5],
  ['warning-fg', 'warning', 4.5],
  ['warning-fg', 'warning-hover', 4.5],
  ['info-fg', 'info', 4.5],
  ['info-fg', 'info-hover', 4.5],
  ['danger', 'surface', 4.5], // error message text
  ['accent-subtle-fg', 'accent-subtle', 4.5],
  // Indigo text (eyebrows, back links). `primary` is only 3:1-safe (fills, icons, borders):
  // in dark mode indigo-500 has to keep white text readable, so it can't also be text.
  ['accent-subtle-fg', 'bg', 4.5],
  ['accent-subtle-fg', 'surface', 4.5],
  ['fg', 'accent-subtle', 4.5], // text in selected rows (List, Table)
  ['fg-muted', 'accent-subtle', 4.5],
  ['success-subtle-fg', 'success-subtle', 4.5],
  ['warning-subtle-fg', 'warning-subtle', 4.5],
  ['danger-subtle-fg', 'danger-subtle', 4.5],
  ['info-subtle-fg', 'info-subtle', 4.5],
  ['border-input', 'surface', 3],
  ['ring', 'bg', 3],
  ['media-fg', 'media', 4.5],
  ['media-muted', 'media', 4.5],
];

const contrastReport = [];
let contrastFailed = false;
for (const mode of ['light', 'dark']) {
  for (const [fg, bg, min] of CONTRAST_PAIRS) {
    const ratio = contrast(semantic[mode][fg], semantic[mode][bg]);
    const ok = ratio >= min;
    if (!ok) contrastFailed = true;
    contrastReport.push({ mode, fg, bg, ratio: Math.round(ratio * 100) / 100, min, ok });
  }
}
if (contrastFailed) {
  console.error('✖ Contrast check failed:');
  for (const r of contrastReport.filter((r) => !r.ok)) {
    console.error(`  [${r.mode}] ${r.fg} on ${r.bg}: ${r.ratio}:1 (needs ${r.min}:1)`);
  }
  process.exit(1);
}

// ── base tokens ───────────────────────────────────────────────────────────────

const baseTokens = flatten(base);
const fonts = Object.fromEntries(
  baseTokens.filter((t) => t.path[0] === 'font').map((t) => [t.path.at(-1), t.value]),
);
const radii = baseTokens.filter((t) => t.path[0] === 'radius');
const shadows = baseTokens.filter((t) => t.path[0] === 'shadow');
const typography = baseTokens.filter((t) => t.path[0] === 'typography');
const fontStack = (arr) => arr.map((f) => (f.includes(' ') ? `'${f}'` : f)).join(', ');

// ── tokens.css ────────────────────────────────────────────────────────────────

const HEADER =
  '/* ⚠️ GENERATED by scripts/build-tokens.mjs from tokens/*.json — do not edit by hand. */';
const indent = (lines) => lines.map((l) => `  ${l}`).join('\n');
const semVars = (mode) => Object.entries(semantic[mode]).map(([k, v]) => `--ds-color-${k}: ${v};`);

const css = `${HEADER}

/* Primitives + base scales. The default Tailwind palette is cleared so only system colors exist. */
@theme {
  --color-*: initial;
${indent(primitiveTokens.map((t) => `--color-${t.path.slice(1).join('-')}: ${t.value};`))}

${indent(Object.entries(fonts).map(([k, v]) => `--font-${k}: ${fontStack(v)};`))}

${indent(radii.map((t) => `--radius-${t.path[1]}: ${px(t.value)};`))}

${indent(shadows.map((t) => `--shadow-${t.path[1]}: ${t.value};`))}
}

/* Semantic roles — Light (default) */
:root,
[data-theme='light'] {
  color-scheme: light;
${indent(semVars('light'))}
}

/* Semantic roles — Dark (explicit) */
[data-theme='dark'] {
  color-scheme: dark;
${indent(semVars('dark'))}
}

/* Semantic roles — Dark (follow OS when the user hasn't chosen) */
@media (prefers-color-scheme: dark) {
  :root:not([data-theme]) {
    color-scheme: dark;
${semVars('dark')
  .map((l) => `    ${l}`)
  .join('\n')}
  }
}

/* Expose semantic roles as Tailwind utilities: bg-surface, text-fg-muted, border-border, ring-ring … */
@theme inline {
${indent(Object.keys(semantic.light).map((k) => `--color-${k}: var(--ds-color-${k});`))}
}

/* Composite text styles — 1:1 with Figma text styles. Usage: <h1 className="type-display-lg"> */
/* Always generate every style (docs render them dynamically, which Tailwind can't scan). */
@source inline("${typography.map((t) => `type-${t.path[1]}`).join(' ')}");

${typography
  .map((t) => {
    const v = t.value;
    return `@utility type-${t.path[1]} {
  font-family: var(--font-${v.fontFamily});
  font-size: ${px(v.fontSize)};
  line-height: ${px(v.lineHeight)};
  font-weight: ${v.fontWeight};
  letter-spacing: ${v.letterSpacing ? `${Math.round((v.letterSpacing / v.fontSize) * 1000) / 1000}em` : '0'};
}`;
  })
  .join('\n\n')}
`;

// ── tokens.generated.ts ───────────────────────────────────────────────────────

const tsObject = {
  primitives: Object.fromEntries(primitiveTokens.map((t) => [t.path.slice(1).join('-'), t.value])),
  semantic,
  semanticRefs,
  fonts,
  radius: Object.fromEntries(radii.map((t) => [t.path[1], t.value])),
  shadow: Object.fromEntries(shadows.map((t) => [t.path[1], t.value])),
  typography: Object.fromEntries(typography.map((t) => [t.path[1], t.value])),
  contrast: contrastReport,
};
const ts = `// ⚠️ GENERATED by scripts/build-tokens.mjs — do not edit by hand.
export const tokens = ${JSON.stringify(tsObject, null, 2)} as const;

export type SemanticColor = keyof typeof tokens.semantic.light;
export type TypographyStyle = keyof typeof tokens.typography;
`;

// ── figma/variables.json ──────────────────────────────────────────────────────

const toFigmaRef = (v) => {
  const m = typeof v === 'string' && v.match(/^\{(.+)\}$/);
  return m ? { alias: m[1].replaceAll('.', '/') } : { value: v };
};
/** Figma aliases can't add alpha, so alpha roles ship as a raw #RRGGBBAA value per mode. */
const figmaSemantic = (mode, name) => {
  const a = semanticAlpha[mode][name];
  if (a === undefined) return toFigmaRef(semanticRefs[mode][name]);
  return {
    value:
      toHex(resolve(semanticRefs[mode][name])) +
      Math.round(a * 255)
        .toString(16)
        .padStart(2, '0')
        .toUpperCase(),
    ref: semanticRefs[mode][name],
    alpha: a,
  };
};
// Naming rule (Tailwind parity): Figma path with "/" → "-" equals the Tailwind theme variable.
//   color/surface-raised → --color-surface-raised → bg-surface-raised
//   color/gray/500       → --color-gray-500       → bg-gray-500
//   spacing/4            → p-4  (calc(var(--spacing) * 4)); Figma forbids ".", so 0.5 is spacing/0_5
//   type/body-sm         → the type-body-sm utility
// Starter fallback (FIGMA_MODES=false): Figma allows 1 mode per collection there, so Dark ships as "Semantic (Dark)".
const SPACING = [
  '0',
  'px',
  '0.5',
  '1',
  '1.5',
  '2',
  '2.5',
  '3',
  '3.5',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '10',
  '11',
  '12',
  '14',
  '16',
  '20',
  '24',
  '28',
  '32',
  '36',
  '40',
  '44',
  '48',
  '56',
  '64',
  '72',
  '80',
  '96',
];
const TEXT_SIZES = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 20,
  '2xl': 24,
  '3xl': 30,
  '4xl': 36,
  '5xl': 48,
};
const FONT_WEIGHTS = { normal: 400, medium: 500, semibold: 600, bold: 700 };
// Figma variable scopes: which property pickers each variable appears in (never ALL_SCOPES).
const STATUS_ROLES = ['primary', 'success', 'warning', 'danger', 'info'];
const scopeFor = (name) => {
  if (name.startsWith('fg') || name.endsWith('-fg')) return ['TEXT_FILL', 'SHAPE_FILL'];
  if (name.startsWith('border') || name.startsWith('ring')) return ['STROKE_COLOR', 'EFFECT_COLOR'];
  if (STATUS_ROLES.includes(name)) return ['FRAME_FILL', 'SHAPE_FILL', 'TEXT_FILL', 'STROKE_COLOR'];
  return ['FRAME_FILL', 'SHAPE_FILL'];
};
const semanticCollection = (mode) => ({
  name: mode === 'light' ? 'Semantic' : 'Semantic (Dark)',
  modes: [mode === 'light' ? 'Light' : 'Dark'],
  variables: (mode === 'light' ? lightTokens : darkTokens).map((t) => {
    const name = semanticName(t.path);
    return {
      name: `color/${name}`,
      codeSyntax: { WEB: `var(--color-${name})` },
      type: 'COLOR',
      scopes: scopeFor(name),
      description: t.description,
      values: { [mode === 'light' ? 'Light' : 'Dark']: figmaSemantic(mode, name) },
    };
  }),
});
const figma = {
  $schema:
    'Atlas Figma variables. Figma names map 1:1 to Tailwind theme variables ("/" → "-"). Apply with the local plugin in figma/plugin (no premium tools needed).',
  collections: [
    {
      name: 'Primitives',
      modes: ['Value'],
      variables: primitiveTokens.map((t) => ({
        name: t.path.join('/'),
        codeSyntax: { WEB: `var(--color-${t.path.slice(1).join('-')})` },
        type: 'COLOR',
        scopes: [],
        values: { Value: toHex(t.value) },
        oklch: t.value,
        hiddenFromPublishing: true,
      })),
    },
    // Default: one Semantic collection with Light/Dark modes (the Atlas file is on a Pro plan).
    // On Figma Starter (1 mode per collection) run `FIGMA_MODES=false npm run tokens` to ship Dark as its own collection.
    ...(process.env.FIGMA_MODES !== 'false'
      ? [
          {
            name: 'Semantic',
            modes: ['Light', 'Dark'],
            variables: lightTokens.map((t) => {
              const name = semanticName(t.path);
              return {
                name: `color/${name}`,
                codeSyntax: { WEB: `var(--color-${name})` },
                type: 'COLOR',
                scopes: scopeFor(name),
                description: t.description,
                values: { Light: figmaSemantic('light', name), Dark: figmaSemantic('dark', name) },
              };
            }),
          },
        ]
      : [semanticCollection('light'), semanticCollection('dark')]),
    {
      name: 'Radius',
      modes: ['Value'],
      variables: radii.map((t) => ({
        name: `radius/${t.path[1]}`,
        type: 'FLOAT',
        scopes: ['CORNER_RADIUS'],
        codeSyntax: { WEB: `var(--radius-${t.path[1]})` },
        values: { Value: t.value },
      })),
    },
    {
      name: 'Spacing',
      modes: ['Value'],
      variables: SPACING.map((k) => ({
        name: `spacing/${k.replace('.', '_')}`,
        type: 'FLOAT',
        scopes: ['GAP', 'WIDTH_HEIGHT'],
        codeSyntax: { WEB: k === 'px' ? '1px' : `calc(var(--spacing) * ${k})` },
        values: { Value: k === 'px' ? 1 : Number(k) * 4 },
      })),
    },
    {
      name: 'Typography',
      modes: ['Value'],
      variables: [
        ...Object.entries(TEXT_SIZES).map(([k, v]) => ({
          name: `text/${k}`,
          type: 'FLOAT',
          scopes: ['FONT_SIZE'],
          codeSyntax: { WEB: `var(--text-${k})` },
          values: { Value: v },
        })),
        ...Object.entries(FONT_WEIGHTS).map(([k, v]) => ({
          name: `font-weight/${k}`,
          type: 'FLOAT',
          scopes: ['FONT_WEIGHT'],
          codeSyntax: { WEB: `var(--font-weight-${k})` },
          values: { Value: v },
        })),
      ],
    },
  ],
  textStyles: typography.map((t) => ({
    name: `type/${t.path[1]}`,
    ...t.value,
    fontFamily: fonts[t.value.fontFamily][0],
  })),
  effectStyles: shadows.map((t) => ({
    name: `shadow/${t.path[1]}`,
    css: t.value,
    layers: parseShadow(t.value),
  })),
};

// ── write / check ─────────────────────────────────────────────────────────────

const outputs = [
  ['src/styles/tokens.css', css],
  ['src/styles/tokens.generated.ts', ts],
  ['figma/variables.json', `${JSON.stringify(figma, null, 2)}\n`],
];

if (CHECK) {
  let stale = false;
  for (const [file, content] of outputs) {
    const current = await readFile(path.join(root, file), 'utf8').catch(() => '');
    if (current !== content) {
      console.error(`✖ ${file} is out of date — run \`npm run tokens\``);
      stale = true;
    }
  }
  if (stale) process.exit(1);
  console.log('✔ Tokens up to date; contrast checks pass.');
} else {
  for (const [file, content] of outputs) {
    await mkdir(path.dirname(path.join(root, file)), { recursive: true });
    await writeFile(path.join(root, file), content);
  }
  const passed = contrastReport.length;
  console.log(
    `✔ Tokens built: ${primitiveTokens.length} primitives, ${lightNames.length} semantic × 2 modes, ${typography.length} text styles. ${passed}/${passed} contrast checks pass.`,
  );
}
