import { extendShader, injectAfter } from "../shaderInject.js";
import { glsl } from "./groundFrame.js";
import { GRIME_BREAK } from "./fieldWearConfig.js";
import { NOISE_TEXTURE_GLSL, noiseUniform } from "./noiseTexture.js";

// 出處：docs/技術規範.md 第 9 節第 38 條（看台水痕：把平滑的漸層拆成一條條垂流）。
const VERTEX_HEAD = "varying vec3 vGrimeWorld;\nvarying vec3 vGrimeNormal;";
const VERTEX_BODY = "vGrimeWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvGrimeNormal = mat3(modelMatrix) * objectNormal;";
const { columns, length, from, to, keep } = GRIME_BREAK;
const FRAGMENT = `
{
  vec2 grimeAcross = normalize(vec2(-vGrimeNormal.z, vGrimeNormal.x) + vec2(0.00001));
  float grimeAlong = dot(vGrimeWorld.xz, grimeAcross);
  float grimeRun = texNoise(vec2(grimeAlong / ${glsl(columns)}, vGrimeWorld.y / ${glsl(length)})) * 0.65 + texNoise(vec2(grimeAlong / ${glsl(columns * 3)}, vGrimeWorld.y / ${glsl(length * 2.5)}) + 7.0) * 0.35;
  diffuseColor.a *= mix(${glsl(keep)}, 1.35, smoothstep(${glsl(from)}, ${glsl(to)}, grimeRun));
}`;

export function brokenGrime(material) {
  return extendShader(material, "venue-grime-break", (shader) => {
    shader.uniforms.uNoiseTexture = noiseUniform;
    shader.vertexShader = injectAfter(injectAfter(shader.vertexShader, "#include <common>", VERTEX_HEAD), "#include <begin_vertex>", VERTEX_BODY);
    shader.fragmentShader = injectAfter(injectAfter(shader.fragmentShader, "#include <common>", `${VERTEX_HEAD}${NOISE_TEXTURE_GLSL}`), "#include <color_fragment>", FRAGMENT);
  });
}
