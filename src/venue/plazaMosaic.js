import { extendShader, injectAfter } from "../shaderInject.js";

const f = (value) => value.toFixed(4);
const v2 = (list) => `vec2(${list.map(f).join(", ")})`;
const v3 = (list) => `vec3(${list.map(f).join(", ")})`;

const HEAD = `
varying vec2 vMosaicAt;
vec2 mosaicHash(vec2 p) { return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
vec2 mosaicStone(vec2 p) {
  vec2 cell = floor(p);
  vec2 nearest = vec2(8.0);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 spot = cell + vec2(float(x), float(y));
    float away = length(spot + mosaicHash(spot) - p);
    nearest = away < nearest.x ? vec2(away, nearest.x) : vec2(nearest.x, min(nearest.y, away));
  }
  return nearest;
}
`;

const bodyOf = ({ at, along, side, cell, band, stone, gap, light, joint, dark, trim, every, phase, fade, stripe }) => `
{
  vec2 off = vMosaicAt - ${v2(at)};
  vec2 local = vec2(dot(off, ${v2(along)}), dot(off, ${v2(side)}));
  vec2 inCell = mod(local, ${v2(cell)});
  vec2 id = floor(local / ${v2(cell)});
  vec2 soft = max(fwidth(local), vec2(0.001));
  vec2 rim = min(inCell, ${v2(cell)} - inCell);
  vec2 cover = smoothstep(vec2(${f(band / 2)}) - soft, vec2(${f(band / 2)}) + soft, rim);
  float inside = cover.x * cover.y;
  float near = 1.0 - smoothstep(${f(fade[0])}, ${f(fade[1])}, length(vViewPosition));
  vec2 stones = mosaicStone(local / ${f(stone)});
  float crack = 1.0 - smoothstep(${f(gap * 0.4)}, ${f(gap)}, stones.y - stones.x);
  float darkCell = 1.0 - step(0.5, mod(id.x + id.y * 2.0 + ${f(phase)}, ${f(every)}));
  vec3 plain = ${v3(light)} * mix(0.9, 1.06, mosaicHash(id + 3.0).x);
  vec3 pebble = mix(plain * 0.8, mix(plain, ${v3(joint)}, crack), near);
  vec3 slate = ${v3(dark)} * mix(0.85, 1.12, mosaicHash(id + 9.0).y);
  float grit = dot(diffuseColor.rgb, vec3(0.333)) / max(dot(diffuse, vec3(0.333)), 0.001);
  vec3 tone = mix(${v3(trim)}, mix(pebble, slate, darkCell), inside);
  float painted = step(abs(local.y - ${f(stripe.side)}), ${f(stripe.half)}) * step(local.x, ${f(stripe.until)});
  tone = mix(tone, ${v3(stripe.color)}, painted * 0.75);
  diffuseColor.rgb = tone * mix(1.0, clamp(grit * 2.2, 0.75, 1.2), 0.45);
}`;

export const mosaicPaving = (material, mosaic) => extendShader(material, `plaza-mosaic-${JSON.stringify(mosaic)}`, (shader) => {
  const vertex = injectAfter(shader.vertexShader, "#include <common>", "varying vec2 vMosaicAt;");
  shader.vertexShader = injectAfter(vertex, "#include <begin_vertex>", "vMosaicAt = (modelMatrix * vec4(position, 1.0)).xz;");
  const fragment = injectAfter(shader.fragmentShader, "#include <common>", HEAD);
  shader.fragmentShader = injectAfter(fragment, "#include <map_fragment>", bodyOf(mosaic));
});
