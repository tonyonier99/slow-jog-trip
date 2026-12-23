// 規則見 docs/技術規範.md 第 9 節第 69 條（一樓真實開口：近處挖空露出細節網格裡的凹進去的門窗，遠處畫簡化版）。
import * as THREE from "three";
import { CITY } from "./cityConfig.js";
import { metalPatch } from "./metalScan.js";
import { METAL_SCANNED } from "./metalScanConfig.js";
import { GROUND as G } from "./houseFrontConfig.js";

const ON = Boolean(CITY.houseKit);
const f = (value) => value.toFixed(3);
const v3 = (hex) => `vec3(${new THREE.Color(hex).toArray().map(f).join(", ")})`;
const K = G.kinds;

export const GROUND_KEY = ON ? "-ground" : "";

export const GROUND_VERTEX_HEAD = ON ? "attribute vec4 aGround;\nvarying vec4 vGround;" : "";
export const GROUND_VERTEX_BODY = ON ? "vGround = aGround;" : "";
export const GROUND_FRAGMENT_HEAD = ON ? "varying vec4 vGround;" : "";
export const GROUND_GATE = ON ? "&& (storeyId > 0.5 || vGround.x < -0.5)" : "";

const FAR_FILL = `
{
  float kind = vGround.x;
  float isShop = step(abs(kind - ${f(K.shop)}), 0.5);
  float isWindow = step(abs(kind - ${f(K.window)}), 0.5);
  float rows = step(0.5, fract((vWall.y - vGround.z) * 1.6));
  vec3 fill = mix(mix(${v3(G.far.door)}, ${v3(G.far.window)}, isWindow), ${v3(G.far.shop)}, isShop);
  float rim = 1.0 - inside(vWall.y, vGround.z + 0.06, vGround.w - 0.06);
  diffuseColor.rgb = mix(fill * (0.9 + 0.1 * rows), ${v3(G.far.frame)}, rim * 0.8);
  facadeGlass = (isShop + isWindow) * (1.0 - rim);
  facadeAwake = step(${f(1 - G.shop.lit)}, fhash(vec2(floor(vWall.x / 3.0) + vSeed, 7.0)));
  facadeLit = isShop * facadeAwake * (1.0 - rim);
}
`;

const SHUTTER = METAL_SCANNED ? metalPatch("diffuseColor.rgb", v3(G.far.shutter), "shutter", "door", "vWall") : `
diffuseColor.rgb = ${v3(G.far.shutter)} * (0.8 + 0.2 * step(0.5, fract(vWall.y * 7.5)));
`;

export const GROUND_PAINT = ON
  ? `
if (vFacade.x > 0.0 && vGround.x > -0.5) {
  float openHere = inside(vWall.y, vGround.z, vGround.w);
  if (openHere > 0.5 && vGround.x > ${f(K.roller + 0.5)}) {
    float nearness = 1.0 - smoothstep(${f(G.near[0])}, ${f(G.near[1])}, length(vViewPosition));
    if (nearness > fhash(floor(gl_FragCoord.xy))) discard;
    ${FAR_FILL}
  } else if (openHere > 0.5 && vGround.x > ${f(K.plain + 0.5)}) {
    ${SHUTTER}
  }
}
`
  : "";
