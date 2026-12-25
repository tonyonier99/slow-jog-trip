import { Color } from "three";
import { extendShader, injectAfter } from "../shaderInject.js";
import { GROUND_WEAR } from "./groundWearConfig.js";
import { CITY } from "./cityConfig.js";
import { ROAD_SCANNED } from "./roadScan.js";
import { zoneWear } from "./roadZones.js";
import { patchFree } from "./patchFree.js";

const f = (value) => value.toFixed(4);
const { asphalt: A, slab: S, paint: P, curb: C, tracks: T } = GROUND_WEAR;
const hex = (value) => `vec3(${[16, 8, 0].map((shift) => f(((value >> shift) & 255) / 255)).join(", ")})`;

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

const calmZone = (rect) => (rect ? `float calmZone = step(${f(rect[0])}, wp.x) * step(${f(rect[1])}, wp.y) * step(wp.x, ${f(rect[2])}) * step(wp.y, ${f(rect[3])});\n  ` : "");
const calm = (rect) => (rect ? " * (1.0 - calmZone)" : "");
const RAG = A.patchRag ? `\n  edge += (vec2(wearNoise(wp * ${f(A.patchRag.scale)}), wearNoise(wp * ${f(A.patchRag.scale)} + 17.0)) - 0.5) * ${f(A.patchRag.width)} + (vec2(wearNoise(wp * ${f(A.patchRag.scale * 4.3)} + 5.0), wearNoise(wp * ${f(A.patchRag.scale * 4.3)} + 9.0)) - 0.5) * ${f(A.patchRag.width * 0.35)};` : "";
const B = CITY.asphaltBand ?? null;
const bandZone = B ? `vec2 fromBand = wp - vec2(${f(B.origin[0])}, ${f(B.origin[1])});
  float bandAcross = dot(fromBand, vec2(${f(B.heading[1])}, ${f(B.heading[0])}));
  float bandAlong = dot(fromBand, vec2(${f(B.heading[0])}, ${f(-B.heading[1])}));
  float bandZone = step(abs(bandAcross), ${f(B.half)}) * step(${f(B.along[0])}, bandAlong) * step(bandAlong, ${f(B.along[1])});
  ` : "";
const bandCalm = B ? " * (1.0 - bandZone)" : "";
const BAND_TONE = B ? `\n  diffuseColor.rgb *= mix(vec3(1.0), ${hex(B.tint)} * ${f(B.tone)}, bandZone);` : "";
const FLATTEN = A.flatten ? `diffuseColor.rgb = mix(diffuseColor.rgb, vec3(${f(A.flattenTo)}), ${f(A.flatten)});` : "";

const asphaltBody = (rect = null) => `
{
  vec2 wp = vWearPos.xz;
  ${FLATTEN}
  ${calmZone(rect)}${bandZone}float near = 1.0 - smoothstep(${f(A.crackFade[0])}, ${f(A.crackFade[1])}, length(vViewPosition));
  vec2 cell = floor(wp / ${f(A.patchCell)});
  vec2 local = fract(wp / ${f(A.patchCell)});
  vec2 size = mix(vec2(${f(A.patchSize[0])}), vec2(${f(A.patchSize[1])}), vec2(wearHash(cell + 7.7), wearHash(cell + 9.2)));${zoneWear(ROAD_SCANNED)}
  vec2 corner = (1.0 - size) * vec2(wearHash(cell + 1.3), wearHash(cell + 5.9));
  vec2 edge = min(local - corner, corner + size - local) * ${f(A.patchCell)};${RAG}
  float mend = step(0.0, min(edge.x, edge.y)) * step(${f(1 - A.patchShare)}, wearHash(cell + 3.1))${calm(rect)}${bandCalm}${patchFree("wp")};
  float seam = mend * (1.0 - smoothstep(0.0, ${f(A.seamWidth)}, min(edge.x, edge.y)));
  diffuseColor.rgb *= mix(1.0, ${f(A.patchTone)}, mend) * (1.0 - ${f(A.seamDepth)} * seam * near);
  wearOil = smoothstep(0.7, 0.86, wearNoise(wp * ${f(A.oilScale)} + 13.0)) * smoothstep(0.6, 0.8, wearNoise(wp * 0.12 + 4.0))${calm(rect)}${bandCalm};
  diffuseColor.rgb *= 1.0 - ${f(A.oilDepth)} * wearOil;
  float ridge = abs(wearNoise(wp * ${f(A.crackScale)}) + 0.5 * wearNoise(wp * ${f(A.crackScale * 2.7)} + 5.0) - 0.75);
  float crack = (1.0 - smoothstep(0.0, ${f(A.crackWidth)}, ridge)) * smoothstep(0.5, 0.72, wearNoise(wp * 0.07 + 21.0)) * near${calm(rect)}${bandCalm};
  diffuseColor.rgb *= 1.0 - ${f(ROAD_SCANNED ? 0 : A.crackDepth)} * crack * (1.0 - mend);
  diffuseColor.rgb *= mix(${f(A.age[0])}, ${f(A.age[1])}, wearNoise(wp * ${f(A.ageScale)} + 40.0));${BAND_TONE}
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
  diffuseColor.rgb *= ${f(P.tone)} * mix(1.0, 1.0 - ${f(P.worn)}, worn) * (1.0 - ${f(P.dirt)} * wearNoise(vWearPos.xz * 0.3));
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

export function junctionGlsl(junctions, at) {
  if (!junctions?.length) return "";
  const terms = junctions.map(({ at: [x, z], radius }) => `junctionCalm *= smoothstep(${f(radius * 0.5)}, ${f(radius * 1.2)}, length(${at} - vec2(${f(x)}, ${f(z)})));`);
  return ["float junctionCalm = 1.0;", ...terms].join("\n  ");
}

export const CALM_SPOTS = CITY.roadJunctions ? Object.freeze([...CITY.roadJunctions, ...(CITY.roadCalm ?? [])]) : undefined;

const TRACK_BODY = `
if (vAcross.y > 0.5) {
  vec2 wp = vWearPos.xz;
  ${junctionGlsl(CALM_SPOTS, "wp")}
  float roadHalf = vAcross.y;
  float lane = roadHalf * 2.0 > ${f(T.twoWay)} ? roadHalf * 0.5 : 0.0;
  float side = abs(vAcross.x) + (wearNoise(wp * ${f(T.wanderScale)}) - 0.5) * ${f(T.wander)} * 2.0;
  float wheel = min(abs(side - lane - ${f(T.gauge / 2)}), abs(side - lane + ${f(T.gauge / 2)}));
  float near = 1.0 - smoothstep(${f(T.fade[0])}, ${f(T.fade[1])}, length(vViewPosition));
  float patchy = mix(${f(T.patchy[0])}, ${f(T.patchy[1])}, wearNoise(wp * ${f(T.patchyScale)} + 31.0));
  trackWorn = (1.0 - smoothstep(0.0, ${f(T.width / 2)}, wheel)) * patchy;
  diffuseColor.rgb *= 1.0 - ${f(T.darken)} * trackWorn;
  float toEdge = roadHalf - abs(vAcross.x) + (wearNoise(wp * ${f(T.gritScale)}) - 0.5) * ${f(T.edge * 0.6)};
  float grit = (1.0 - smoothstep(0.0, ${f(T.edge)}, toEdge)) * (0.6 + 0.4 * wearNoise(wp * ${f(T.gritScale * 5)}));
  diffuseColor.rgb = mix(diffuseColor.rgb, ${hex(T.grit)} * (0.85 + 0.3 * wearNoise(wp * 9.0)), grit${CITY.roadJunctions?.length ? " * junctionCalm" : ""} * ${f(T.gritShare)} * mix(0.6, 1.0, near));
}
`;

export function withRoadTracks(material) {
  return extendShader(material, "road-tracks", (shader) => {
    shader.vertexShader = injectAfter(injectAfter(shader.vertexShader, "#include <common>", "attribute vec2 aAcross;\nvarying vec2 vAcross;"), "#include <begin_vertex>", "vAcross = aAcross;");
    const head = injectAfter(shader.fragmentShader, "#include <common>", "varying vec2 vAcross;\nfloat trackWorn = 0.0;");
    const shaded = injectAfter(head, "#include <color_fragment>", TRACK_BODY);
    shader.fragmentShader = injectAfter(shaded, "#include <roughnessmap_fragment>", `roughnessFactor *= mix(1.0, ${f(T.polish)}, trackWorn);`);
  });
}

const calmRect = CITY.calmLanes?.rect ?? null;
export const withAsphaltWear = (material) => wear(material, calmRect ? "asphalt-wear-calm" : "asphalt-wear", asphaltBody(calmRect), `roughnessFactor = mix(roughnessFactor, roughnessFactor * ${f(A.oilRough)}, wearOil);`);
export const withSlabJoints = (material) => wear(material, "slab-joints", SLAB);
export const withPaintWear = (material) => wear(material, "paint-wear", PAINT);
export const withCurbFace = (material) => wear(material, "curb-face", CURB);

export function withCurbStone(material, { tint, every, joint, depth }) {
  const stone = new Color(tint).toArray().map(f).join(", ");
  return extendShader(material, "curb-stone", (shader) => {
    shader.vertexShader = injectAfter(injectAfter(shader.vertexShader, "#include <common>", "attribute vec2 aAcross;\nvarying vec2 vCurbAt;"), "#include <begin_vertex>", "vCurbAt = aAcross;");
    const head = injectAfter(shader.fragmentShader, "#include <common>", "varying vec2 vCurbAt;");
    shader.fragmentShader = injectAfter(head, "#include <color_fragment>", `if (vCurbAt.y < -0.5) {
  float run = fract(vCurbAt.x / ${f(every)}) * ${f(every)};
  float seam = (1.0 - smoothstep(0.0, ${f(joint)}, min(run, ${f(every)} - run))) * (1.0 - smoothstep(8.0, 22.0, length(vViewPosition)));
  float stone = 0.86 + 0.28 * wearNoise(vec2(vCurbAt.x * 1.7, 3.0)) - 0.1 * wearNoise(vWearPos.xz * 7.0);
  diffuseColor.rgb = vec3(${stone}) * stone * (1.0 - ${f(depth)} * seam) * mix(0.72, 1.0, smoothstep(0.0, 0.06, vWearPos.y));
}`);
  });
}

export const wornGround = (mats, tinted) => ({ ...mats, asphalt: withAsphaltWear(tinted(mats.asphalt, GROUND_WEAR.asphaltTint)) });
