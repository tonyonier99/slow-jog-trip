// 規則見 docs/技術規範.md 第 9 節第 210 條（近看的牆面與鋪面）。
import * as THREE from "three";
import { extendShader, injectAfter, injectBefore } from "../shaderInject.js";
import { NEAR } from "./nearSurfaceConfig.js";
import { CAMPUS_LINES, CAMPUS_SCAN as SCAN, CAMPUS_SCANNED } from "./campusScanConfig.js";
import { CITY } from "./cityConfig.js";

const f = (value) => Number(value).toFixed(5);
const { fade, meters, age } = NEAR;
const v3 = (hex) => `vec3(${new THREE.Color(hex).toArray().map(f).join(", ")})`;

// 磚縫照橫、直兩個方向各自的像素寬度取平均：斜著看時，跟視線平行的縫照樣清楚。見 docs/技術規範.md 第 9 節第 216 條「縫」。
export const LINE_GLSL = CAMPUS_LINES ? `
#ifndef NEAR_LINES
#define NEAR_LINES
vec2 nearFoot(vec2 uv) { return max(vec2(length(vec2(dFdx(uv.x), dFdy(uv.x))), length(vec2(dFdx(uv.y), dFdy(uv.y)))), vec2(0.0001)); }
vec2 nearCover(vec2 gap, vec2 size, float joint, vec2 px) {
  vec2 seen = clamp((min(gap + px * 0.5, vec2(joint)) - max(gap - px * 0.5, vec2(-joint))) / px, 0.0, 1.0);
  return mix(seen, min(vec2(2.0 * joint) / size, 1.0), smoothstep(vec2(0.5), vec2(1.0), px / size));
}
float nearLines(vec2 gap, vec2 size, float joint, vec2 px) {
  vec2 seen = nearCover(gap, size, joint, px);
  return 1.0 - (1.0 - seen.x) * (1.0 - seen.y);
}
float nearWhole(vec2 px, vec2 size) { return 1.0 - smoothstep(0.35, 1.0, max(px.x / size.x, px.y / size.y)); }
#endif
` : "";

const FACE_AT = "nearUv / nearFace.y + nearSkew";
const SAMPLER = CAMPUS_SCANNED ? "precision highp sampler2DArray;\nuniform sampler2DArray uNearGrain;" : "uniform sampler2D uNearGrain;";
const facePick = ({ layer, meters: wide }) => `vec2(${f(layer)}, ${f(wide)})`;

export const facing = (name) => {
  if (!CAMPUS_SCANNED) return "";
  const face = SCAN.faces[name];
  return `nearFace = ${facePick(face)};\n    nearGrit = vec2(${f(face.tone)}, ${f(face.depth)});`;
};

const GRAIN = CAMPUS_SCANNED ? `
float nearGrain(vec2 dx, vec2 dy) {
  float seen = nearShare * (1.0 - smoothstep(${f(SCAN.fade[0])}, ${f(SCAN.fade[1])}, sqrt(length(dx) * length(dy))));
  vec3 grain = (textureGrad(uNearGrain, vec3(${FACE_AT}, nearFace.x), dx / nearFace.y, dy / nearFace.y).rgb - 0.5) * 2.0;
  nearSlope += grain.rg * nearGrit.y * seen;
  return 1.0 + grain.b * nearGrit.x * seen;
}` : `
float nearGrain(vec2 dx, vec2 dy) {
  float seen = nearShare * (1.0 - smoothstep(${f(fade[0])}, ${f(fade[1])}, length(abs(dx) + abs(dy))));
  vec3 grain = (textureGrad(uNearGrain, nearUv / ${f(meters)} + nearSkew, dx / ${f(meters)}, dy / ${f(meters)}).rgb - 0.5) * 2.0;
  nearSlope += grain.rg * nearGrit.y * seen;
  return 1.0 + grain.b * nearGrit.x * seen;
}`;

const { wall: WORN } = SCAN;
// 雨痕：掃描的水漬從每道樓層線往下流，濃淡分區；high 是離地高度、fall 是離上面那道線多遠。
const WEAR = CAMPUS_SCANNED ? `
float nearAged = 0.0;
vec2 nearFace = ${facePick(SCAN.faces.grain)};
float nearSheet(vec2 uv, float layer) { return textureGrad(uNearGrain, vec3(uv, layer), dFdx(uv), dFdy(uv)).b; }
vec3 nearWorn(vec3 tone, vec2 uv, float high, float fall) {
  float broad = nearSheet(uv / 5.3, ${f(SCAN.soil)}) - 0.5;
  float fine = nearSheet(uv.yx / 1.9 + 0.37, ${f(SCAN.soil)}) - 0.5;
  float soak = smoothstep(0.45, 0.58, nearSheet(uv / vec2(12.7, 8.3) + 0.21, ${f(SCAN.soil)}));
  float drip = nearSheet(uv / vec2(2.7, 5.1), ${f(SCAN.leak)}) * exp(-max(fall, 0.0) / ${f(WORN.reach)});
  float run = nearSheet(uv / vec2(4.3, 11.0) + 0.53, ${f(SCAN.leak)}) * soak * ${f(WORN.run)};
  float splash = nearSheet(uv / vec2(7.3, 5.9) + 0.61, ${f(SCAN.soil)}) - 0.5;
  float foot = 1.0 - smoothstep(0.0, ${f(WORN.foot)}, high + fine * 0.9 + splash * 1.9);
  nearAged = 1.0;
  tone *= 1.0 + ${f(WORN.broad)} * broad + ${f(WORN.fine)} * fine;
  tone *= mix(vec3(1.0), ${v3(WORN.dirt)}, clamp(max(drip * mix(0.3, 1.0, soak), run), 0.0, 1.0) * ${f(WORN.streak)});
  return tone * mix(vec3(1.0), ${v3(WORN.footColor)}, foot * ${f(WORN.footShare)});
}
vec3 nearTiles(vec3 tone, vec2 uv, vec2 size, float joint, float grout, float spread, float offset) {
  float row = floor(uv.y / size.y);
  float x = uv.x / size.x + offset * mod(row, 2.0);
  vec2 l = vec2(fract(x) * size.x, fract(uv.y / size.y) * size.y);
  vec2 px = nearFoot(uv);
  tone *= mix(1.0, mix(1.0 - spread, 1.0 + spread, nearHash(vec2(floor(x), row) + 0.5)), nearWhole(px, size));
  return tone * mix(1.0, grout, nearLines(min(l, size - l), size, joint, px));
}
vec3 nearAge(vec3 tone, vec2 uv, float upright) {
  return upright > 0.5 ? nearWorn(tone, uv, uv.y, ${f(CITY.levelHeight)} - mod(uv.y, ${f(CITY.levelHeight)})) : tone;
}` : `
vec3 nearAge(vec3 tone, vec2 uv, float upright) {
  float broad = nearNoise(uv * vec2(0.35, 0.5) + 3.1) * 0.6 + nearNoise(uv * 1.7 + 9.7) * 0.4;
  float run = smoothstep(${f(age.run[0])}, ${f(age.run[1])}, nearNoise(vec2(uv.x * 2.6, uv.y * 0.14)) * 0.65 + nearNoise(vec2(uv.x * 11.0, uv.y * 0.35)) * 0.35) * nearNoise(uv * 0.5 + 21.0);
  return tone * (1.0 + ${f(age.broad)} * (broad - 0.5)) * mix(vec3(1.0), ${v3(age.dirt)}, run * ${f(age.streak)} * upright);
}`;

const SPLIT_GROOVE = CAMPUS_SCANNED ? `
float nearSeen(vec2 px, float size) { return nearSeen(sqrt(px.x * px.y), size); }
void nearGroove(vec2 off, vec2 halfSize, float joint, float bevel, float groove, float tilt, vec2 id, vec2 px) {
  vec2 gap = halfSize - abs(off);
  vec2 fall = (1.0 - smoothstep(vec2(joint), vec2(joint + bevel), gap)) * smoothstep(vec2(joint * 0.15), vec2(joint), gap);
  nearSlope += sign(off) * fall * groove * (1.0 - smoothstep(vec2(0.35), vec2(1.2), px / (joint + bevel)));
  nearSlope += (vec2(nearHash(id + 3.7), nearHash(id + 8.1)) - 0.5) * tilt * nearSeen(px, min(halfSize.x, halfSize.y));
  nearSkew = vec2(nearHash(id + 1.3), nearHash(id + 5.9));
}` : "";

const HEAD = `
${SAMPLER}
vec2 nearUv = vec2(0.0);
vec2 nearSlope = vec2(0.0);
vec2 nearSkew = vec2(0.0);
vec2 nearGrit = vec2(${f(NEAR.wall.tone)}, ${f(NEAR.wall.depth)});
float nearShare = 1.0;
float nearSheen = 1.0;
float nearSheenShare = 0.0;
float nearHash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float nearNoise(vec2 p) {
  vec2 c = floor(p);
  vec2 b = smoothstep(0.0, 1.0, fract(p));
  return mix(mix(nearHash(c), nearHash(c + vec2(1.0, 0.0)), b.x), mix(nearHash(c + vec2(0.0, 1.0)), nearHash(c + vec2(1.0, 1.0)), b.x), b.y);
}
${LINE_GLSL}${WEAR}
vec3 nearWorld() { return (-vViewPosition - viewMatrix[3].xyz) * mat3(viewMatrix); }
vec3 nearFacing(vec3 inView) { return normalize(inView) * mat3(viewMatrix); }
vec2 nearPlane(vec3 p, vec3 n) {
  vec3 a = abs(n);
  return a.y > 0.6 ? p.xz : a.x > a.z ? p.zy : p.xy;
}
float nearSeen(float pixel, float size) { return 1.0 - smoothstep(0.25, 0.9, pixel / size); }
void nearGroove(vec2 off, vec2 halfSize, float joint, float bevel, float groove, float tilt, vec2 id, float pixel) {
  vec2 gap = halfSize - abs(off);
  vec2 fall = (1.0 - smoothstep(vec2(joint), vec2(joint + bevel), gap)) * smoothstep(vec2(joint * 0.15), vec2(joint), gap);
  nearSlope += sign(off) * fall * groove * nearSeen(pixel, joint + bevel);
  nearSlope += (vec2(nearHash(id + 3.7), nearHash(id + 8.1)) - 0.5) * tilt * nearSeen(pixel, min(halfSize.x, halfSize.y));
  nearSkew = vec2(nearHash(id + 1.3), nearHash(id + 5.9));
}
${SPLIT_GROOVE}${GRAIN}
vec3 nearBend(vec3 n) {
  vec3 px = -dFdx(vViewPosition);
  vec3 py = -dFdy(vViewPosition);
  vec3 r1 = cross(py, n);
  vec3 r2 = cross(n, px);
  float det = dot(px, r1);
  vec2 ux = dFdx(nearUv);
  vec2 uy = dFdy(nearUv);
  return normalize(n * abs(det) + sign(det) * nearShare * (nearSlope.x * (ux.x * r1 + uy.x * r2) + nearSlope.y * (ux.y * r1 + uy.y * r2)));
}
`;

export const NEAR_TINT = "diffuseColor.rgb *= nearGrain(dFdx(nearUv), dFdy(nearUv));";
export const NEAR_ROUGH = "roughnessFactor = mix(roughnessFactor, nearSheen, nearSheenShare * nearShare);";
export const NEAR_NORMAL = "normal = nearBend(normalize(mix(normal, nonPerturbedNormal, nearSheenShare)));";

// 函式宣告要排在用到它的程式前面：同一個材質可能被兩層包裝各加一次，所以先拿掉再放回最前面。
export const nearHeaded = (fragment) => injectAfter(fragment.replace(HEAD, ""), "#include <common>", HEAD);

export function nearFinished(fragment) {
  if (fragment.includes(NEAR_TINT)) return fragment;
  const tinted = injectBefore(fragment, "#include <roughnessmap_fragment>", NEAR_TINT);
  return injectAfter(injectAfter(tinted, "#include <roughnessmap_fragment>", NEAR_ROUGH), "#include <normal_fragment_maps>", NEAR_NORMAL);
}

const WORLD_PLACED = "nearUv = nearPlane(nearWorld(), nearFacing(vNormal));";

export const nearUniform = (textures) => ({ value: CAMPUS_SCANNED ? textures.stack({ ...SCAN.art, colorSpace: THREE.NoColorSpace }) : textures.tiled(NEAR.url) });

// 粗粉刷貼圖當油漆面用時，把髒點與凹凸收掉。
const CALM_TONE = `{
  vec3 calmWay = nearFacing(vNormal);
  diffuseColor.rgb = nearAge(mix(diffuseColor.rgb, diffuse * vColor.rgb * ${f(NEAR.rest.stucco)}, ${f(NEAR.rest.plain)}), nearPlane(nearWorld(), calmWay), step(abs(calmWay.y), 0.5));
}`;
const CALM_NORMAL = `normal = normalize(mix(normal, nonPerturbedNormal, ${f(NEAR.rest.plain)}));`;

// 沒有自己分割的水泥、粉刷、磚面：只疊細顆粒。
export function withGrain(material, textures, calm = false) {
  const grain = nearUniform(textures);
  return extendShader(material, `near-grain${calm ? "-calm" : ""}${CAMPUS_SCANNED ? "-scan" : ""}`, (shader) => {
    shader.uniforms.uNearGrain = grain;
    const grained = nearFinished(nearHeaded(injectBefore(shader.fragmentShader, "#include <roughnessmap_fragment>", WORLD_PLACED)));
    shader.fragmentShader = calm ? injectAfter(injectAfter(grained, "#include <color_fragment>", CALM_TONE), "#include <normal_fragment_maps>", CALM_NORMAL) : grained;
  });
}

// 磁磚面：off 是離磚心多遠，小磚當上釉磁磚，大塊分割只留縫。
export function glazed([w, h], joint, offset, uv, face = "wash") {
  if (!NEAR.on) return "";
  const { bevel, groove, tilt, rough, jointRough, tone, depth } = NEAR.glaze;
  const small = Math.min(w, h) < NEAR.glazedBelow;
  return `{
    vec2 nearSize = vec2(${f(w)}, ${f(h)});
    vec2 nearAt = ${uv} / nearSize;
    nearAt.x += ${f(offset)} * mod(floor(nearAt.y), 2.0);
    vec2 nearOff = (fract(nearAt) - 0.5) * nearSize;
    ${CAMPUS_SCANNED ? `vec2 nearPixel = nearFoot(${uv});` : `float nearPixel = length(fwidth(${uv}));`}
    nearGroove(nearOff, nearSize * 0.5, ${f(joint)}, ${f(bevel)}, ${f(groove)}, ${f(small ? tilt : 0)}, floor(nearAt), nearPixel);
    ${small ? `nearGrit = vec2(${f(tone)}, ${f(depth)});
    vec2 nearGap = nearSize * 0.5 - abs(nearOff);
    float nearLine = 1.0 - smoothstep(${f(joint * 0.6)}, ${f(joint * 1.4)}, min(nearGap.x, nearGap.y));
    nearSheen = mix(mix(${f(rough[0])}, ${f(rough[1])}, nearHash(floor(nearAt) + 2.2)), ${f(jointRough)}, nearLine);
    nearSheenShare = nearSeen(nearPixel, ${f(Math.min(w, h))});` : facing(face)}
  }`;
}
