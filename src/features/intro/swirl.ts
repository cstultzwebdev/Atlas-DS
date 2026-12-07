/**
 * "Atlas Swirl": a WebGL 1 port of the Figma shader fill on the Cover frame
 * (Figma shader `Atlas Swirl`, WGSL → GLSL ES 1.0). The math is line for line the same:
 * a centre-weighted swirl, domain-warped fBm, two tints over a base, and static film grain.
 *
 * Colors are not hard-coded: the caller passes RGB read from CSS custom properties
 * (see `readCssColor`), so the shader follows the tokens.
 */

export type Rgb = readonly [number, number, number];

export interface SwirlColors {
  base: Rgb;
  tintA: Rgb;
  tintB: Rgb;
}

/** Shader parameters exactly as set on the Figma Cover's swirl layer. */
export const SWIRL_DEFAULTS = {
  speed: 0.3,
  swirl: 1.5,
  intensity: 0.45,
  scale: 1.6,
  grain: 0.035,
} as const;

export type SwirlParams = { [K in keyof typeof SWIRL_DEFAULTS]: number };

const VERTEX = /* glsl */ `
attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
`;

const FRAGMENT = /* glsl */ `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 u_res;
uniform vec3 u_base;
uniform vec3 u_tintA;
uniform vec3 u_tintB;
// x: time (s), y: speed, z: swirl, w: intensity
uniform vec4 u_motion;
// x: grain, y: scale, z: aspect (w/h)
uniform vec4 u_look;

float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 w = f * f * (3.0 - 2.0 * f);
  float a = hash2(i);
  float b = hash2(i + vec2(1.0, 0.0));
  float c = hash2(i + vec2(0.0, 1.0));
  float d = hash2(i + vec2(1.0, 1.0));
  return mix(mix(a, b, w.x), mix(c, d, w.x), w.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 5; i++) {
    v += amp * vnoise(p);
    p = p * 2.02 + vec2(1.7, 9.2);
    amp *= 0.5;
  }
  return v;
}

void main() {
  // Figma's uv has y pointing down; gl_FragCoord has it pointing up.
  vec2 uv = vec2(gl_FragCoord.x / u_res.x, 1.0 - gl_FragCoord.y / u_res.y);
  float t = u_motion.x * u_motion.y;
  vec2 p = (uv - 0.5) * vec2(u_look.z, 1.0) * u_look.y;

  // Swirl: strongest near the centre, fading outward, drifting slowly over time.
  float r = length(p);
  float ang = u_motion.z * exp(-r * 0.9) + t * 0.12;
  float cs = cos(ang);
  float sn = sin(ang);
  p = vec2(cs * p.x - sn * p.y, sn * p.x + cs * p.y);

  // Domain-warped fBm: the soft, smoky movement.
  vec2 q = vec2(fbm(p + vec2(0.0, t * 0.30)), fbm(p + vec2(5.2, 1.3) - vec2(t * 0.20, 0.0)));
  float n1 = fbm(p + 2.5 * q + vec2(t * 0.10, -t * 0.07));
  float n2 = fbm(p * 1.3 + 1.8 * q + vec2(3.1 - t * 0.05, 7.4 + t * 0.08));

  vec3 col = u_base;
  col = mix(col, u_tintA, smoothstep(0.38, 0.88, n1) * u_motion.w);
  col = mix(col, u_tintB, smoothstep(0.42, 0.92, n2) * u_motion.w * 0.85);

  // Very light, static film grain per output pixel: texture stays calm while color moves.
  float g = hash2(floor(gl_FragCoord.xy)) - 0.5;
  col += vec3(g * u_look.x);

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

export interface SwirlRenderer {
  /** True when the browser warned it can only render without a GPU (software WebGL). */
  readonly software: boolean;
  /** Draw one frame at `seconds` on the shader's clock. */
  draw(seconds: number): void;
  /** Match the drawing buffer to the canvas's CSS size × pixel ratio. */
  resize(pixelRatio: number): void;
  dispose(): void;
}

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('Could not create shader');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`Swirl shader failed to compile: ${log ?? 'unknown error'}`);
  }
  return shader;
}

/** Returns null when WebGL is unavailable; callers fall back to the plain `bg` color. */
export function createSwirlRenderer(
  canvas: HTMLCanvasElement,
  colors: SwirlColors,
  params: SwirlParams = SWIRL_DEFAULTS,
): SwirlRenderer | null {
  const attrs: WebGLContextAttributes = {
    antialias: false,
    alpha: false,
    preserveDrawingBuffer: false,
  };
  // Ask for a GPU-backed context first. If the browser would fall back to software
  // rendering (no GPU, blocklisted driver, headless test runs) this returns null, and
  // we take the software context but report it so the caller can skip the animation.
  const strict: WebGLRenderingContext | null = canvas.getContext('webgl', {
    ...attrs,
    failIfMajorPerformanceCaveat: true,
  });
  const gl: WebGLRenderingContext | null = strict ?? canvas.getContext('webgl', attrs);
  if (!gl) return null;
  const software = !strict;

  const program = gl.createProgram();
  if (!program) return null;
  const vs = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(
      `Swirl program failed to link: ${gl.getProgramInfoLog(program) ?? 'unknown error'}`,
    );
  }
  gl.useProgram(program);

  // One oversized triangle covers the viewport.
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(program, 'a_pos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const u = (name: string) => gl.getUniformLocation(program, name);
  const uRes = u('u_res');
  const uMotion = u('u_motion');
  const uLook = u('u_look');
  gl.uniform3fv(u('u_base'), colors.base);
  gl.uniform3fv(u('u_tintA'), colors.tintA);
  gl.uniform3fv(u('u_tintB'), colors.tintB);

  return {
    software,
    resize(pixelRatio) {
      const w = Math.max(1, Math.round(canvas.clientWidth * pixelRatio));
      const h = Math.max(1, Math.round(canvas.clientHeight * pixelRatio));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uRes, w, h);
    },
    draw(seconds) {
      gl.uniform4f(uMotion, seconds, params.speed, params.swirl, params.intensity);
      gl.uniform4f(uLook, params.grain, params.scale, canvas.width / canvas.height, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    },
  };
}

/**
 * Resolve a CSS custom property (any color syntax, including oklch) to 0–1 sRGB channels
 * (the same space Figma's shader color params use) by painting it into a 1×1 canvas. Read it from an element inside the theme scope
 * you want (e.g. under `data-theme="dark"`).
 */
export function readCssColor(el: Element, property: string): Rgb | null {
  const value = getComputedStyle(el).getPropertyValue(property).trim();
  if (!value) return null;
  const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  ctx.fillStyle = '#000';
  ctx.fillStyle = value;
  ctx.fillRect(0, 0, 1, 1);
  const [r = 0, g = 0, b = 0] = ctx.getImageData(0, 0, 1, 1).data;
  return [r / 255, g / 255, b / 255];
}
