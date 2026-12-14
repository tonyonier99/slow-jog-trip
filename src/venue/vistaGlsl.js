export const FOLLOW = "transformed.xz += cameraPosition.xz;";

export const NOISE = `
float vistaHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vistaNoise(vec2 p) {
  vec2 cell = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(vistaHash(cell), vistaHash(cell + vec2(1.0, 0.0)), f.x), mix(vistaHash(cell + vec2(0.0, 1.0)), vistaHash(cell + vec2(1.0, 1.0)), f.x), f.y);
}`;

export const glsl = (value) => (Number.isInteger(value) ? value.toFixed(1) : String(value));
