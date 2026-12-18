// 規則見 docs/技術規範.md 第 9 節第 48 條（房屋：鐵皮浪板接縫、鏽斑、補丁；透天厝雨漬、補漆、牆腳濺污）。
import * as THREE from "three";
import { CITY } from "./cityConfig.js";
import { HOUSE_WEAR } from "./qijiaochuanLook.js";

// CITY.houseWearLook 見 docs/技術規範.md 第 9 節第 84 條（只有設定的地點會蓋掉同名欄位）。
const W = Object.freeze({ ...HOUSE_WEAR, ...(CITY.houseWearLook ?? {}) });

const f = (value) => value.toFixed(4);
const v3 = (hex) => `vec3(${new THREE.Color(hex).toArray().map(f).join(", ")})`;
const LEVEL = f(CITY.levelHeight);
const WALL_ONLY = "vFacade.x > 0.0 && vFacade.y >= 0.0 && facadeGlass < 0.5";

const TIN = `
if (${WALL_ONLY}) {
  float sheetId = floor(vWall.x / ${f(W.tin.sheet)});
  float sx = fract(vWall.x / ${f(W.tin.sheet)}) * ${f(W.tin.sheet)};
  diffuseColor.rgb *= mix(${f(W.tin.sheetTone[0])}, ${f(W.tin.sheetTone[1])}, fhash(vec2(sheetId, vSeed * 13.0)));
  diffuseColor.rgb *= 1.0 - ${f(W.tin.seamDepth)} * (1.0 - smoothstep(0.0, ${f(W.tin.seamWidth)}, min(sx, ${f(W.tin.sheet)} - sx)));
  float lapY = mod(vWall.y, ${f(W.tin.lap)});
  float lapped = step(${f(W.tin.lap * 0.5)}, vWall.y);
  diffuseColor.rgb *= 1.0 - ${f(W.tin.seamDepth)} * lapped * (1.0 - smoothstep(0.0, ${f(W.tin.seamWidth)}, ${f(W.tin.lap)} - lapY));
  float fromTop = max(vFacade.z * ${LEVEL} - vWall.y, 0.0);
  float drip = max(exp(-(${f(W.tin.lap)} - lapY) / ${f(W.tin.rust.reach)}) * lapped, exp(-fromTop / ${f(W.tin.rust.reach)}));
  float runs = smoothstep(${f(W.tin.rust.from)}, ${f(W.tin.rust.to)}, vnoise(vec2(vWall.x * ${f(W.tin.rust.columns)} + vSeed * 9.0, vWall.y * ${f(W.tin.rust.stretch)})));
  float splash = (1.0 - smoothstep(0.0, ${f(W.tin.rust.base)}, vWall.y)) * smoothstep(0.3, 0.7, vnoise(vWall.xy * 2.2 + vSeed * 3.0));
  float blot = smoothstep(${f(W.tin.rust.blot)}, 1.0, vnoise(vWall.xy * ${f(W.tin.rust.blotScale)} + vSeed * 5.0));
  float age = mix(${f(W.tin.rust.young)}, 1.0, fhash(vec2(vSeed, 31.0)));
  float rust = clamp(runs * drip + splash + blot, 0.0, 1.0) * age;
  vec3 rustTone = ${v3(W.tin.rust.color)} * (0.7 + 0.6 * vnoise(vWall.xy * 7.0 + vSeed));
  diffuseColor.rgb = mix(diffuseColor.rgb, rustTone, rust * ${f(W.tin.rust.strength)});
  float pick = fhash(vec2(vSeed, 41.0));
  float p0 = floor(fhash(vec2(vSeed, 43.0)) * ${f(W.tin.patch.slots)}) * ${f(W.tin.sheet)} + ${f(W.tin.sheet)};
  float patchArea = step(pick, ${f(W.tin.patch.share)}) * inside(vWall.x, p0, p0 + ${f(W.tin.sheet * W.tin.patch.sheets)}) * inside(vWall.y, ${f(W.tin.patch.low)}, ${f(W.tin.patch.high)});
  vec3 patchTone = mix(${v3(W.tin.patch.colors[0])}, ${v3(W.tin.patch.colors[1])}, step(0.5, fhash(vec2(vSeed, 47.0))));
  diffuseColor.rgb = mix(diffuseColor.rgb, patchTone * (0.85 + 0.3 * fhash(vec2(sheetId, 49.0))), patchArea * ${f(W.tin.patch.strength)});
}
`;

const HOME = `
if (${WALL_ONLY}) {
  float fromTop = max(vFacade.z * ${LEVEL} - vWall.y, 0.0);
  float runs = smoothstep(${f(W.home.streak.from)}, ${f(W.home.streak.to)}, vnoise(vec2(vWall.x * ${f(W.home.streak.columns)} + vSeed * 5.0, vWall.y * ${f(W.home.streak.stretch)})));
  diffuseColor.rgb *= 1.0 - ${f(W.home.streak.depth)} * runs * exp(-fromTop / ${f(W.home.streak.reach)});
  float splash = (1.0 - smoothstep(0.0, ${f(W.home.splash.height)}, vWall.y + (vnoise(vec2(vWall.x * 3.0, vSeed)) - 0.5) * ${f(W.home.splash.rag)}));
  diffuseColor.rgb *= 1.0 - ${f(W.home.splash.depth)} * splash;
  float pick = fhash(vec2(vSeed, 61.0));
  float x0 = fhash(vec2(vSeed, 63.0)) * ${f(W.home.repaint.reach)};
  float repaint = step(pick, ${f(W.home.repaint.share)}) * inside(vWall.x, x0, x0 + ${f(W.home.repaint.width)}) * inside(vWall.y, 0.0, ${f(W.home.repaint.height)});
  diffuseColor.rgb *= mix(1.0, mix(${f(W.home.repaint.tone[0])}, ${f(W.home.repaint.tone[1])}, fhash(vec2(vSeed, 67.0))), repaint);
}
`;

export function houseWearOf(name) {
  if (!CITY.houseWear) return { glsl: "", key: "" };
  if (W.tinWalls.includes(name)) return { glsl: TIN, key: "-wear-tin" };
  if (W.homeWalls.includes(name)) return { glsl: HOME, key: "-wear-home" };
  return { glsl: "", key: "" };
}
