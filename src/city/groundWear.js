import { extendShader, injectAfter } from "../shaderInject.js";
import { GROUND_WEAR } from "./groundWearConfig.js";

const f = (value) => value.toFixed(4);
const { asphalt: A, slab: S, paint: P, curb: C } = GROUND_WEAR;

const HEAD = `
varying vec3 vWearPos;
varying float vWearUp;
float wearHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float wearNoise(vec2 p) {
  vec2 cell = floor(p);
  vec2 blend = smoothstep(0.0, 1.0, fract(p));
  return mix(mix(wearHash(cell), wearHash(cell + vec2(1.0, 0.0)), blend.x), mix(wearHash(cell + vec2(0.0, 1.0)), wearHash(cell + vec2(1.0, 1.0)), blend.x), blend.y);
}
`;

const VERTEX_HEAD = "varying vec3 vWearPos;\nvarying float vWearUp;";
const VERTEX_BODY = "vWearPos = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvWearUp = normalize(mat3(modelMatrix) * objectNormal).y;";

const ASPHALT = `
{
  vec2 wp = vWearPos.xz;
  float near = 1.0 - smoothstep(${f(A.crackFade[0])}, ${f(A.crackFade[1])}, length(vViewPosition));
  vec2 cell = floor(wp / ${f(A.patchCell)});
  vec2 local = fract(wp / ${f(A.patchCell)});
  vec2 size = mix(vec2(${f(A.patchSize[0])}), vec2(${f(A.patchSize[1])}), vec2(wearHash(cell + 7.7), wearHash(cell + 9.2)));
  vec2 corner = (1.0 - size) * vec2(wearHash(cell + 1.3), wearHash(cell + 5.9));
  vec2 edge = min(local - corner, corner + size - local) * ${f(A.patchCell)};
  float mend = step(0.0, min(edge.x, edge.y)) * step(${f(1 - A.patchShare)}, wearHash(cell + 3.1));
  float seam = mend * (1.0 - smoothstep(0.0, ${f(A.seamWidth)}, min(edge.x, edge.y)));
  diffuseColor.rgb *= mix(1.0, ${f(A.patchTone)}, mend) * (1.0 - ${f(A.seamDepth)} * seam * near);
  wearOil = smoothstep(0.7, 0.86, wearNoise(wp * ${f(A.oilScale)} + 13.0)) * smoothstep(0.6, 0.8, wearNoise(wp * 0.12 + 4.0));
  diffuseColor.rgb *= 1.0 - ${f(A.oilDepth)} * wearOil;
  float ridge = abs(wearNoise(wp * ${f(A.crackScale)}) + 0.5 * wearNoise(wp * ${f(A.crackScale * 2.7)} + 5.0) - 0.75);
  float crack = (1.0 - smoothstep(0.0, ${f(A.crackWidth)}, ridge)) * smoothstep(0.5, 0.72, wearNoise(wp * 0.07 + 21.0)) * near;
  diffuseColor.rgb *= 1.0 - ${f(A.crackDepth)} * crack * (1.0 - mend);
  diffuseColor.rgb *= mix(${f(A.age[0])}, ${f(A.age[1])}, wearNoise(wp * ${f(A.ageScale)} + 40.0));
}
`;

const SLAB = `
{
  vec2 wp = vWearPos.xz;
  float luma = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
  diffuseColor.rgb = mix(vec3(luma), diffuseColor.rgb, ${f(S.keepColour)});
  vec2 slab = floor(wp / vec2(${f(S.size[0])}, ${f(S.size[1])}));
  vec2 inSlab = fract(wp / vec2(${f(S.size[0])}, ${f(S.size[1])})) * vec2(${f(S.size[0])}, ${f(S.size[1])});
  float toJoint = min(min(inSlab.x, ${f(S.size[0])} - inSlab.x), min(inSlab.y, ${f(S.size[1])} - inSlab.y));
  float near = 1.0 - smoothstep(${f(S.jointFade[0])}, ${f(S.jointFade[1])}, length(vViewPosition));
  diffuseColor.rgb *= 1.0 - ${f(S.jointDepth)} * (1.0 - smoothstep(0.0, ${f(S.joint)}, toJoint)) * near;
  diffuseColor.rgb *= mix(${f(S.tone[0])}, ${f(S.tone[1])}, wearHash(slab + 2.3));
  diffuseColor.rgb *= 1.0 - ${f(S.stainDepth)} * smoothstep(0.6, 0.85, wearNoise(wp * ${f(S.stainScale)} + 8.0));
}
`;

const PAINT = `
{
  float worn = smoothstep(${f(P.wornFrom)}, ${f(P.wornTo)}, wearNoise(vWearPos.xz * ${f(P.scale)}) * 0.7 + wearNoise(vWearPos.xz * ${f(P.scale * 6)}) * 0.3);
  diffuseColor.rgb *= mix(1.0, 1.0 - ${f(P.worn)}, worn) * (1.0 - ${f(P.dirt)} * wearNoise(vWearPos.xz * 0.3));
}
`;

const CURB = `
{
  float upright = 1.0 - step(0.5, abs(vWearUp));
  diffuseColor.rgb *= mix(1.0, ${f(C.tone)} * mix(${f(C.footShade)}, 1.0, smoothstep(0.0, ${f(C.foot)}, vWearPos.y)), upright);
}
`;

function wear(material, key, body, rough = "") {
  return extendShader(material, key, (shader) => {
    shader.vertexShader = injectAfter(injectAfter(shader.vertexShader, "#include <common>", VERTEX_HEAD), "#include <begin_vertex>", VERTEX_BODY);
    const head = injectAfter(shader.fragmentShader, "#include <common>", `${HEAD}\nfloat wearOil = 0.0;`);
    const shaded = injectAfter(head, "#include <color_fragment>", body);
    shader.fragmentShader = rough ? injectAfter(shaded, "#include <roughnessmap_fragment>", rough) : shaded;
  });
}

export const withAsphaltWear = (material) => wear(material, "asphalt-wear", ASPHALT, `roughnessFactor = mix(roughnessFactor, roughnessFactor * ${f(A.oilRough)}, wearOil);`);
export const withSlabJoints = (material) => wear(material, "slab-joints", SLAB);
export const withPaintWear = (material) => wear(material, "paint-wear", PAINT);
export const withCurbFace = (material) => wear(material, "curb-face", CURB);

export const wornGround = (mats, tinted) => ({ ...mats, asphalt: withAsphaltWear(tinted(mats.asphalt, GROUND_WEAR.asphaltTint)) });
