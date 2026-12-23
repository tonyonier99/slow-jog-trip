// 規則見 docs/技術規範.md 第 9 節第 215 條「鐵捲門」「屋瓦與鐵皮」。
import * as THREE from "three";
import { METAL as M, METAL_SCANNED } from "./metalScanConfig.js";

const f = (value) => Number(value).toFixed(4);
const v3 = (hex) => `vec3(${new THREE.Color(hex).toArray().map(f).join(", ")})`;

// metalBump：xy 是凹凸斜率、z 是粗糙度、w 大於零代表這一點換成了掃描的鐵件（2 是整塊、1 是牆面）。
export const METAL_HEAD = METAL_SCANNED ? `
precision highp sampler2DArray;
uniform sampler2DArray uMetal;
uniform sampler2DArray uMetalRelief;
vec4 metalBump = vec4(0.0);
float metalHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float metalNoise(vec2 p) {
  vec2 c = floor(p);
  vec2 b = smoothstep(0.0, 1.0, fract(p));
  return mix(mix(metalHash(c), metalHash(c + vec2(1.0, 0.0)), b.x), mix(metalHash(c + vec2(0.0, 1.0)), metalHash(c + vec2(1.0, 1.0)), b.x), b.y);
}
vec3 metalSheet(vec2 at, float layer, float meters, float gain, float depth) {
  vec2 dx = dFdx(at) / meters;
  vec2 dy = dFdy(at) / meters;
  vec4 bump = textureGrad(uMetalRelief, vec3(at / meters, layer), dx, dy);
  metalBump = vec4((bump.xy * 2.0 - 1.0) * depth, bump.z, 1.0);
  return textureGrad(uMetal, vec3(at / meters, layer), dx, dy).rgb * gain;
}
vec4 metalRust(vec2 at) {
  vec4 seen = texture(uMetal, vec3(at / ${f(M.sheets.rust.meters)}, ${f(M.sheets.rust.layer)}));
  return vec4(seen.rgb * ${f(M.sheets.rust.gain)}, seen.a);
}
vec3 metalDoor(vec3 tone, vec2 at, float high) {
  float broad = metalNoise(at * vec2(0.7, 1.6)) * 0.6 + metalNoise(at * vec2(3.0, 5.0) + 7.0) * 0.4;
  tone *= 1.0 + ${f(M.door.broad)} * (broad - 0.5);
  vec2 cell = vec2(${M.sticker.cell.map(f).join(", ")});
  vec2 id = floor(at / cell);
  vec2 size = mix(vec2(${f(M.sticker.size[0])}), vec2(${f(M.sticker.size[1])}), vec2(metalHash(id + 1.7), metalHash(id + 5.3)));
  vec2 edge = size * 0.5 - abs((fract(at / cell) - 0.5) * cell + (vec2(metalHash(id + 9.1), metalHash(id + 4.4)) - 0.5) * 0.2);
  float torn = min(edge.x, edge.y) + (metalNoise(at * 28.0) - 0.62) * 0.09;
  float stuck = smoothstep(0.0, 0.008, torn) * step(metalHash(id + 21.0), ${f(M.sticker.share)}) * step(${f(M.sticker.low)}, high) * step(high, ${f(M.sticker.high)});
  tone = mix(tone, ${v3(M.sticker.color)} * (0.6 + 0.5 * metalNoise(at * 17.0)), stuck * ${f(M.sticker.amount)});
  vec4 rust = metalRust(at);
  float foot = 1.0 - smoothstep(0.0, ${f(M.door.foot)}, high - (metalNoise(vec2(at.x * 2.3, 3.0)) - 0.35) * 0.5);
  float speck = smoothstep(0.62, 0.85, metalNoise(at * vec2(1.1, 2.7) + 31.0)) * ${f(M.door.speck)};
  tone *= 1.0 - ${f(M.door.grime)} * foot;
  tone = mix(tone, rust.rgb, rust.a * clamp(foot * 1.15 + speck, 0.0, 1.0) * ${f(M.door.rust)});
  return tone * mix(1.0, ${f(M.door.barTone)}, step(high, ${f(M.door.bar)}));
}
vec3 metalTin(vec3 tone, vec2 at, vec3 wear) {
  float broad = metalNoise(at * 0.55 + 2.0) * 0.6 + metalNoise(at * vec2(2.4, 0.5) + 11.0) * 0.4;
  float run = smoothstep(0.45, 0.8, metalNoise(vec2(at.x * 5.2, at.y * 0.35) + 5.0)) * metalNoise(at * 0.7 + 17.0);
  vec4 rust = metalRust(at.yx * 1.3);
  tone *= 1.0 + wear.x * (broad - 0.5) - wear.z * run * 0.5;
  float lap = fract(at.y / ${f(M.lap.every)}) * ${f(M.lap.every)};
  tone *= 1.0 - ${f(M.lap.depth)} * step(lap, ${f(M.lap.wide)}) * step(1.0, at.y);
  float spot = smoothstep(0.52, 0.8, metalNoise(at * vec2(1.3, 0.6) + 41.0) * 0.7 + run * 0.5);
  return mix(tone, rust.rgb, clamp(spot * wear.y * (0.35 + 0.65 * rust.a), 0.0, 0.9));
}
vec3 metalTile(vec3 tone, vec2 at) {
  float broad = metalNoise(at * 0.4 + 3.0) * 0.5 + metalNoise(at * vec2(3.3, 0.7) + 9.0) * 0.5;
  tone = mix(tone, vec3(dot(tone, vec3(0.3333))), ${f(M.tile.fade)} * broad * 1.6) * ${f(M.tile.level)};
  tone *= 1.0 + ${f(M.tile.broad)} * (broad - 0.5) + 0.22 * (metalHash(floor(at * ${f(13 / M.sheets.tile.meters)})) - 0.5);
  return mix(tone, ${v3(M.tile.mossColor)}, ${f(M.tile.moss)} * smoothstep(0.55, 0.85, metalNoise(at * vec2(1.4, 0.5) + 23.0)));
}` : "";

export const sheetGlsl = (name, at) => {
  const { layer, meters, gain, depth } = M.sheets[name];
  return `metalSheet(${at}, ${f(layer)}, ${f(meters)}, ${f(gain)}, ${f(depth)})`;
};

const wearOf = ({ broad, rust, run }) => `vec3(${[broad, rust, run].map(f).join(", ")})`;
const AGED = Object.freeze({
  door: (tone, at) => `metalDoor(${tone}, ${at}, ${at}.y)`,
  tin: (tone, at) => `metalTin(${tone}, ${at}, ${wearOf(M.tin)})`,
  tinRust: (tone, at) => `metalTin(${tone}, ${at}, ${wearOf(M.tinRust)})`,
  tile: (tone, at) => `metalTile(${tone}, ${at})`,
});
export const agedGlsl = (age, tone, at) => AGED[age](tone, at);

// 排在 nearUv 已經是公尺、顆粒計算之前：凹凸與粗糙度改用掃描的。
export const METAL_NEAR = METAL_SCANNED ? `
if (metalBump.w > 0.5) {
  nearShare = metalBump.w > 1.5 ? 1.0 : nearShare;
  nearGrit = vec2(0.0);
  nearSlope = metalBump.xy;
  nearSheen = metalBump.z;
  nearSheenShare = 1.0;
}` : "";

// 牆面材質用：對著公尺座標 at 換掉一塊；whole 為真是整塊（鐵捲門、屋面），假是牆（門窗玻璃照舊）。
export const metalPatch = (target, tone, sheet, age, at, whole = true) => `
  ${target} = ${agedGlsl(age, `${tone} * ${sheetGlsl(sheet, at)}`, at)};${whole ? "\n  metalBump.w = 2.0;" : ""}`;

export function metalKit(isTile, tiles) {
  if (!METAL_SCANNED) return "";
  return Object.entries(M.kit).map(([name, { sheet, base, age }]) => `
  if (${isTile(name)}) {
    nearUv = vMapUv * ${f(tiles[name].meters)};
    diffuseColor.rgb = ${agedGlsl(age, `${v3(base)} * vColor.rgb * ${sheetGlsl(sheet, "nearUv")}`, "nearUv")};
    metalBump.w = 2.0;
    ${METAL_NEAR}
  }`).join("");
}

export function metalUniforms(shader, textures) {
  if (!METAL_SCANNED) return;
  const { size, layers, color, mask, relief } = M.art;
  Object.assign(shader.uniforms, {
    uMetal: { value: textures.stack({ color, mask, size, layers }) },
    uMetalRelief: { value: textures.stack({ color: relief, mask: null, size, layers, colorSpace: THREE.NoColorSpace }) },
  });
}
