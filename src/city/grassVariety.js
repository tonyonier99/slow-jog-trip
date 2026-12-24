import { extendShader, injectAfter } from "../shaderInject.js";
import { GRASS_VARIETY as G } from "./qijiaochuanLook.js";

const f = (value) => value.toFixed(4);
const v3 = (list) => `vec3(${list.map(f).join(", ")})`;

export const GRASS_NOISE_GLSL = `float grassHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float grassNoise(vec2 p) {
  vec2 cell = floor(p);
  vec2 blend = smoothstep(0.0, 1.0, fract(p));
  return mix(mix(grassHash(cell), grassHash(cell + vec2(1.0, 0.0)), blend.x), mix(grassHash(cell + vec2(0.0, 1.0)), grassHash(cell + vec2(1.0, 1.0)), blend.x), blend.y);
}
`;

const HEAD = `
varying vec2 vGrassXZ;
${GRASS_NOISE_GLSL}`;

const BODY = `
{
  vec2 p = vGrassXZ;
  float near = 1.0 - smoothstep(${f(G.fade[0])}, ${f(G.fade[1])}, length(vViewPosition));
  float hue = grassNoise(p / ${f(G.hue.meters)}) * 0.7 + grassNoise(p / ${f(G.hue.meters * 0.37)} + 9.0) * 0.3;
  diffuseColor.rgb *= mix(${v3(G.hue.cool)}, ${v3(G.hue.warm)}, smoothstep(0.25, 0.75, hue));
  float dry = smoothstep(${f(G.dry.from)}, ${f(G.dry.to)}, grassNoise(p / ${f(G.dry.meters)} + 31.0) * 0.75 + grassNoise(p / ${f(G.dry.meters * 0.3)}) * 0.25);
  diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(G.dry.color)} * (0.85 + 0.3 * grassNoise(p * 3.0)), dry * 0.6);
  float baldField = grassNoise(p / ${f(G.bald.meters)} + 57.0) * 0.6 + grassNoise(p / ${f(G.bald.fine)} + 3.0) * 0.4;
  float bald = smoothstep(${f(G.bald.from)}, ${f(G.bald.to)}, baldField);
  diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(G.bald.color)} * (0.8 + 0.4 * grassNoise(p * 6.0)), bald);
  float weed = smoothstep(${f(G.weed.from)}, ${f(G.weed.to)}, grassNoise(p / ${f(G.weed.meters)} + 11.0));
  diffuseColor.rgb *= mix(1.0, ${f(G.weed.dark)}, weed * (1.0 - bald) * mix(0.5, 1.0, near));
}
`;

export function withGrassVariety(material) {
  return extendShader(material, "grass-variety", (shader) => {
    shader.vertexShader = injectAfter(injectAfter(shader.vertexShader, "#include <common>", "varying vec2 vGrassXZ;"), "#include <begin_vertex>", "vGrassXZ = (modelMatrix * vec4(transformed, 1.0)).xz;");
    shader.fragmentShader = injectAfter(injectAfter(shader.fragmentShader, "#include <common>", HEAD), "#include <color_fragment>", BODY);
  });
}
