/**
 * Color math for the Theme Studio: OKLCH ⇄ sRGB and WCAG contrast. Same formulas as
 * scripts/lib/color.mjs (the build's contrast gate), so the studio and the build agree on
 * every ratio. Zero dependencies.
 */

export interface Oklch {
  /** Lightness, 0–1. */
  l: number;
  /** Chroma, 0 to about 0.37. */
  c: number;
  /** Hue in degrees, 0–360. */
  h: number;
}

const OKLCH_RE = /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+|none)\s*(?:\/\s*[\d.]+%?\s*)?\)$/i;
const HEX_RE = /^#([0-9a-f]{6})([0-9a-f]{2})?$/i;

export function isHex(value: string): boolean {
  return /^#[0-9a-f]{6}$/i.test(value);
}

/** Parse `oklch(51.1% 0.262 276.966)` (hue may be `none`, as in Tailwind's neutral) or `#RRGGBB`; alpha is ignored. */
export function parseColor(value: string): Oklch {
  const m = value.trim().match(OKLCH_RE);
  if (m) {
    return {
      l: m[2] ? Number(m[1]) / 100 : Number(m[1]),
      c: Number(m[3]),
      h: m[4] === 'none' ? 0 : Number(m[4]),
    };
  }
  const hex = value.trim().match(HEX_RE);
  if (hex?.[1]) return hexToOklch(`#${hex[1]}`);
  throw new Error(`Unsupported color: ${value}`);
}

const round = (n: number, digits: number) => Number(n.toFixed(digits));

export function formatOklch({ l, c, h }: Oklch): string {
  return `oklch(${round(l * 100, 2)}% ${round(c, 4)} ${round(((h % 360) + 360) % 360, 3)})`;
}

function oklchToLinear({ l: L, c: C, h }: Oklch): [number, number, number] {
  const rad = (h * Math.PI) / 180;
  const a = C * Math.cos(rad);
  const b = C * Math.sin(rad);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

const encode = (x: number) => {
  const c = Math.min(Math.max(x, 0), 1);
  return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
};
const decode = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

/** Any supported color → `#RRGGBB`, clipped to sRGB (what contrast checks and color inputs use). */
export function toHex(value: string): string {
  const hex = value.trim().match(HEX_RE);
  if (hex?.[1]) return `#${hex[1].toUpperCase()}`;
  const channels = oklchToLinear(parseColor(value)).map((x) =>
    Math.round(encode(x) * 255)
      .toString(16)
      .padStart(2, '0'),
  );
  return `#${channels.join('').toUpperCase()}`;
}

export function hexToOklch(hex: string): Oklch {
  const n = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => decode(parseInt(n.slice(i, i + 2), 16) / 255)) as [
    number,
    number,
    number,
  ];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const C = Math.hypot(A, B);
  const h = C < 1e-4 ? 0 : ((((Math.atan2(B, A) * 180) / Math.PI) % 360) + 360) % 360;
  return { l: L, c: C, h };
}

/** WCAG 2.x relative luminance (same 0.03928 threshold as the build gate). */
export function luminance(value: string): number {
  const n = toHex(value).replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(n.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

/** Smallest angle between two hues, 0–180. */
export function hueDistance(a: number, b: number): number {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}
