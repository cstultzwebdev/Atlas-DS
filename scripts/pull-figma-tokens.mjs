#!/usr/bin/env node
/**
 * Pull: Figma → tokens/*.json, without any premium tool.
 *
 *   1. In Figma: run the local "Atlas Tokens" plugin → Export JSON → save as figma/variables.figma.json
 *   2. npm run tokens:pull            (dry run: prints the diff)
 *      npm run tokens:pull -- --write (writes tokens/*.json)
 *   3. npm run tokens                 (regenerates CSS / TS / variables.json + contrast gate)
 *
 * Rules:
 *  - Primitive colors keep their exact OKLCH source unless the Figma hex actually changed
 *    (Figma only stores sRGB, so an unchanged swatch must not overwrite Tailwind's OKLCH value).
 *  - Semantic roles are matched by their Tailwind name (color/surface-raised ↔ surface.raised).
 *    Works with both the Starter layout (Semantic + Semantic (Dark)) and real Light/Dark modes.
 *  - Spacing / Typography collections mirror Tailwind's built-in scales and aren't stored in tokens.
 *  - New semantic roles are reported, not invented: add them to tokens/semantic.*.json by hand.
 */
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { parseShadow, toHex } from './lib/color.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const WRITE = args.includes('--write');
const input = args.find((a) => !a.startsWith('--')) ?? 'figma/variables.figma.json';

const read = async (f) => JSON.parse(await readFile(path.join(root, f), 'utf8'));
const exported = await read(input).catch(() => {
  console.error(`✖ Couldn't read ${input}. Export it from the Atlas Tokens plugin first.`);
  process.exit(1);
});
const files = {
  primitives: await read('tokens/primitives.json'),
  base: await read('tokens/base.json'),
  light: await read('tokens/semantic.light.json'),
  dark: await read('tokens/semantic.dark.json'),
};
const changes = [];
const dirty = new Set();
const change = (file, what) => {
  changes.push(`  ${file.padEnd(10)} ${what}`);
  dirty.add(file);
};

const coll = (name) => exported.collections.find((c) => c.name === name);
const figmaRefToToken = (v) =>
  v && typeof v === 'object' && v.alias ? `{${v.alias.replaceAll('/', '.')}}` : v;

// ── primitives ────────────────────────────────────────────────────────────────
for (const v of coll('Primitives')?.variables ?? []) {
  const hex = String(Object.values(v.values)[0]).slice(0, 7).toUpperCase();
  const parts = v.name.split('/').slice(1); // color/gray/50 → [gray, 50]
  let node = files.primitives.color;
  for (const p of parts.slice(0, -1)) node = node[p] ??= {};
  const leaf = parts.at(-1);
  const current = node[leaf]?.$value;
  if (current === undefined) {
    node[leaf] = { $value: hex };
    change('primitives', `+ ${v.name} = ${hex}`);
  } else if (toHex(current) !== hex) {
    node[leaf].$value = hex;
    change('primitives', `~ ${v.name}: ${current} → ${hex}`);
  }
}

// ── semantic (Starter: two collections; paid plans: one collection with two modes) ──
const flatten = (obj, trail = []) =>
  Object.entries(obj).flatMap(([k, v]) =>
    k.startsWith('$')
      ? []
      : v && typeof v === 'object' && '$value' in v
        ? [[trail.concat(k), v]]
        : flatten(v, trail.concat(k)),
  );
const roleName = (p) =>
  p
    .slice(1)
    .filter((s) => s !== 'default')
    .join('-');
const primitiveByHex = new Map(
  flatten(files.primitives).map(([p, tok]) => [toHex(tok.$value), `{${p.join('.')}}`]),
);
const semanticSources = [];
const single = coll('Semantic');
if (single && single.modes.length > 1) {
  semanticSources.push([single, 'Light', 'light'], [single, 'Dark', 'dark']);
} else {
  if (single) semanticSources.push([single, single.modes[0], 'light']);
  const darkColl = coll('Semantic (Dark)');
  if (darkColl) semanticSources.push([darkColl, darkColl.modes[0], 'dark']);
}
for (const [c, mode, file] of semanticSources) {
  const index = new Map(flatten(files[file]).map(([p, tok]) => [roleName(p), tok]));
  for (const v of c.variables) {
    const role = v.name.replace(/^color\//, '');
    const tok = index.get(role);
    if (!tok) {
      change(file, `! new role "${role}" in Figma: add it to tokens/semantic.*.json by hand`);
      continue;
    }
    const alpha = tok.$extensions?.atlas?.alpha;
    if (alpha !== undefined) {
      // Alpha roles (e.g. ring-subtle) are raw #RRGGBBAA in Figma: map the RGB back to a primitive, keep alpha in $extensions.
      const raw = String(v.values[mode]?.value ?? v.values[mode]).toUpperCase();
      const rgb = raw.slice(0, 7),
        a = raw.length === 9 ? Math.round((parseInt(raw.slice(7), 16) / 255) * 100) / 100 : 1;
      const ref = primitiveByHex.get(rgb) ?? rgb;
      if (tok.$value !== ref) {
        change(file, `~ ${role}: ${tok.$value} → ${ref}`);
        tok.$value = ref;
      }
      if (Math.abs(alpha - a) > 0.01) {
        change(file, `~ ${role} alpha: ${alpha} → ${a}`);
        tok.$extensions.atlas.alpha = a;
      }
      continue;
    }
    const next = figmaRefToToken(v.values[mode]);
    if (tok.$value !== next) {
      change(file, `~ ${role}: ${tok.$value} → ${next}`);
      tok.$value = next;
    }
  }
}

// ── radius ────────────────────────────────────────────────────────────────────
for (const v of coll('Radius')?.variables ?? []) {
  const key = v.name.replace('radius/', '');
  const value = Object.values(v.values)[0];
  const tok = files.base.radius[key];
  if (!tok) {
    files.base.radius[key] = { $value: value };
    change('base', `+ radius/${key} = ${value}`);
  } else if (tok.$value !== value) {
    change('base', `~ radius/${key}: ${tok.$value} → ${value}`);
    tok.$value = value;
  }
}

// ── text styles ───────────────────────────────────────────────────────────────
const familyKey = Object.fromEntries(
  Object.entries(files.base.font.family)
    .filter(([k]) => !k.startsWith('$'))
    .map(([k, v]) => [v.$value[0], k]),
);
for (const s of exported.textStyles ?? []) {
  if (!s.name.startsWith('type/')) continue;
  const key = s.name.slice(5);
  const tok = files.base.typography[key];
  const next = {
    fontFamily: familyKey[s.fontFamily] ?? s.fontFamily,
    fontSize: s.fontSize,
    lineHeight: s.lineHeight,
    fontWeight: s.fontWeight,
    letterSpacing: Math.round(s.letterSpacing * 100) / 100,
  };
  if (!tok) {
    change('base', `! new text style ${s.name}: add it to tokens/base.json by hand`);
    continue;
  }
  const diff = Object.keys(next).filter((k) => next[k] !== null && tok.$value[k] !== next[k]);
  if (diff.length) {
    change(
      'base',
      `~ ${s.name}: ${diff.map((k) => `${k} ${tok.$value[k]} → ${next[k]}`).join(', ')}`,
    );
    Object.assign(tok.$value, Object.fromEntries(diff.map((k) => [k, next[k]])));
  }
}

// ── shadows ───────────────────────────────────────────────────────────────────
const px = (n) => (n === 0 ? '0' : `${n}px`);
const toCss = (layers) =>
  layers
    .map(
      (l) =>
        `${px(l.x)} ${px(l.y)} ${px(l.blur)} ${px(l.spread)} rgb(${Math.round(l.color.r * 255)} ${Math.round(l.color.g * 255)} ${Math.round(l.color.b * 255)} / ${Math.round(l.color.a * 100) / 100})`,
    )
    .join(', ');
const sig = (layers) =>
  JSON.stringify(layers.map((l) => [l.x, l.y, l.blur, l.spread, Math.round(l.color.a * 100)]));
for (const s of exported.effectStyles ?? []) {
  const key = s.name.replace('shadow/', '');
  const tok = files.base.shadow[key];
  if (!tok) continue;
  if (sig(parseShadow(tok.$value)) !== sig(s.layers)) {
    const css = toCss(s.layers);
    change('base', `~ shadow/${key}: ${tok.$value} → ${css}`);
    tok.$value = css;
  }
}

// ── report / write ────────────────────────────────────────────────────────────
if (!changes.length) {
  console.log('✔ Figma and tokens/*.json already match.');
  process.exit(0);
}
console.log(`${WRITE ? 'Writing' : 'Dry run:'} ${changes.length} change(s)\n${changes.join('\n')}`);
if (WRITE) {
  const target = {
    primitives: 'tokens/primitives.json',
    base: 'tokens/base.json',
    light: 'tokens/semantic.light.json',
    dark: 'tokens/semantic.dark.json',
  };
  for (const f of dirty)
    await writeFile(path.join(root, target[f]), `${JSON.stringify(files[f], null, 2)}\n`);
  console.log('\n✔ Updated. Now run `npm run tokens` (it re-checks contrast and regenerates CSS).');
} else {
  console.log('\nRe-run with --write to apply.');
}
