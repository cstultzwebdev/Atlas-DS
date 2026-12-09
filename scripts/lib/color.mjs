/** Color helpers shared by build-tokens and pull-figma-tokens. Zero dependencies. */

/**
 * Primitives are Tailwind v4's own OKLCH values (copied verbatim so code matches Tailwind exactly).
 * Contrast checks and Figma need sRGB hex: convert OKLCH → OKLab → linear sRGB → gamma-encoded,
 * clipped to the sRGB gamut (Figma variables are sRGB).
 */
export function toHex(value) {
  if (/^#[0-9a-f]{6}$/i.test(value)) return value.toUpperCase();
  const m = String(value).match(/^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)\s*\)$/i);
  if (!m) throw new Error(`Unsupported color: ${value}`);
  const L = m[2] ? Number(m[1]) / 100 : Number(m[1]);
  const C = Number(m[3]);
  const h = (Number(m[4]) * Math.PI) / 180;
  const a = C * Math.cos(h),
    b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const mm = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const lin = [
    4.0767416621 * l - 3.3077115913 * mm + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * mm - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * mm + 1.707614701 * s,
  ];
  const enc = (x) => {
    const c = Math.min(Math.max(x, 0), 1);
    return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
  };
  return `#${lin
    .map((x) =>
      Math.round(enc(x) * 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')
    .toUpperCase()}`;
}

export function luminance(color) {
  const n = toHex(color).replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(n.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a, b) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

/** Parse one CSS box-shadow layer list ("0 4px 12px -2px rgb(11 15 26 / 0.10), …") into Figma-ready layers. */
export function parseShadow(css) {
  return css.split(/,(?![^(]*\))/).map((layer) => {
    const color = layer.match(/rgba?\(([^)]+)\)/);
    const nums = layer
      .replace(/rgba?\([^)]+\)/, '')
      .trim()
      .split(/\s+/)
      .map((n) => parseFloat(n));
    const [x = 0, y = 0, blur = 0, spread = 0] = nums;
    let rgba = { r: 0, g: 0, b: 0, a: 1 };
    if (color) {
      const parts = color[1]
        .split(/[\s,/]+/)
        .filter(Boolean)
        .map(Number);
      rgba = { r: parts[0] / 255, g: parts[1] / 255, b: parts[2] / 255, a: parts[3] ?? 1 };
    }
    return { x, y, blur, spread, color: rgba };
  });
}
