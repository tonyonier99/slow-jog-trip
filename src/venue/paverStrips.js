import { extendShader, injectAfter } from "../shaderInject.js";

const f = (value) => value.toFixed(4);

const body = ({ long, wide, joint, depth, tone }, tile, across) => `
{
  vec2 at = vec2(vMapUv.y * ${f(tile)}, vMapUv.x * ${f(tile / across)});
  vec2 soft = max(fwidth(at), vec2(0.0005));
  float row = floor(at.x / ${f(wide)});
  float shift = fract(row * 0.5) * ${f(long)} + ${f(long * 0.12)} * fract(sin(row * 12.9898) * 43758.5453);
  vec2 cell = vec2(fract(at.x / ${f(wide)}) * ${f(wide)}, fract((at.y + shift) / ${f(long)}) * ${f(long)});
  vec2 edge = min(cell, vec2(${f(wide)}, ${f(long)}) - cell);
  vec2 half2 = vec2(${f(joint / 2)});
  vec2 reach = max(half2, soft * 0.6);
  vec2 line = (1.0 - smoothstep(reach, reach + soft * 0.6, edge)) * min(half2 * 2.2 / reach, vec2(1.0));
  float plank = fract(sin(dot(vec2(row, floor((at.y + shift) / ${f(long)})), vec2(127.1, 311.7))) * 43758.5453);
  diffuseColor.rgb *= mix(${f(tone[0])}, ${f(tone[1])}, plank) * (1.0 - ${f(depth)} * max(line.x, line.y));
}`;

export const withPaverStrips = (material, { strips, tile, across }) => extendShader(material, `paver-strips-${strips.long}-${strips.wide}`, (shader) => {
  shader.fragmentShader = injectAfter(shader.fragmentShader, "#include <map_fragment>", body(strips, tile, across));
});
