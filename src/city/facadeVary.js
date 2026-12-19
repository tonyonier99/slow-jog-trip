import * as THREE from "three";
import { CITY } from "./cityConfig.js";

// 見 docs/技術規範.md 第 9 節第 107 條「立面逐窗變化」：城市設了 facadeLook.vary 才產生下面的片段；沒設全部是空字串，著色器跟原本一字不差。
const V = CITY.facadeLook?.vary;
const f = (value) => value.toFixed(3);
const vec3Of = (hex) => `vec3(${new THREE.Color(hex).toArray().map(f).join(", ")})`;
const roll = (a, b, c) => `fhash(vec2(bayId * ${f(a)} + vSeed * ${f(b)}, storeyId * ${f(c)} + ${f(a + b + c)}))`;
const SUN_LEFT = "step(0.5, fhash(vec2(vSeed, 51.0)))";
const FAR = V ? `smoothstep(${f(V.far[0])}, ${f(V.far[1])}, length(vRoomRay))` : "";

export const VARY_KEY = V ? `-vary${V.keepShade ? "-keep" : ""}` : "";

// 見 docs/技術規範.md 第 9 節第 110 條「遠看立面糊成灰格的原因」：壓亮度（albedoKnee／albedoCap）原本拿「已經畫上陰影的顏色」算，陰影被壓掉；keepShade 改拿畫陰影之前的底色算壓縮比例，整面乘同一個比例，陰影、窗與牆的明暗差留下來。albedo 換掉這個城市的壓縮門檻。沒設照舊。
export const VARY_BASE = V?.keepShade ? "vec3 facadeBase = diffuseColor.rgb;" : "";
export const VARY_LUMA_OF = V?.keepShade ? "facadeBase" : "diffuseColor.rgb";
export const VARY_ALBEDO = V?.albedo ?? null;

export const VARY_PANE = V ? `pane *= inside(gx, left + ${f(V.frame)}, right - ${f(V.frame)}) * inside(gy, low + ${f(V.frameY)}, high - ${f(V.frameY)});` : "";

const curtainOf = (vary) => `
  vec3 varyCurtains[${vary.curtains.length}] = vec3[${vary.curtains.length}](${vary.curtains.map(vec3Of).join(", ")});
  float varyTone = ${roll(2.9, 5.0, 6.1)};
  vec3 varyCurtain = varyCurtains[int(min(varyTone * ${f(vary.curtains.length)}, ${f(vary.curtains.length - 1)}))];
  float varyBlind = homeWindow * step(${f(1 - vary.blindShare)}, ${roll(7.3, 17.0, 3.7)});
  float varyDrop = mix(${f(vary.drop[0])}, ${f(vary.drop[1])}, ${roll(1.7, 23.0, 8.3)});
  float varyBlindArea = varyBlind * step(1.0 - varyDrop, paneAt.y);
  float varySlat = mix(${f(vary.slatDark)}, 1.0, step(0.45, fract(paneAt.y * ${f(vary.slats)})));
  fill = mix(fill, varyCurtain * fold * ${f(vary.curtainShade)}, cover * 0.9);
  fill = mix(fill, varyCurtain * varySlat * ${f(vary.blindShade)}, varyBlindArea);
  cover = max(cover, varyBlindArea);`;

const shadeOf = (vary) => `
  float varyBright = ${roll(4.1, 3.0, 9.7)};
  fill *= mix(1.0, mix(${f(vary.bright[0])}, ${f(vary.bright[1])}, varyBright), homeWindow * (1.0 - cover));
  fill *= 1.0 - ${f(vary.slabDepth)} * homeWindow * smoothstep(high - (high - low) * ${f(vary.slabReach)}, high, gy);
  float varyColumn = mix(right - gx, gx - left, ${SUN_LEFT}) / (right - left);
  fill *= 1.0 - ${f(vary.columnDepth)} * homeWindow * smoothstep(${f(vary.columnReach)}, 0.0, varyColumn);
  fill *= mix(1.0, mix(${f(vary.farDark)}, ${f(vary.farLight)}, step(${f(vary.farSplit)}, varyBright)), homeWindow * ${FAR});`;

export const VARY_FILL = V ? `{${curtainOf(V)}${shadeOf(V)}\n}` : "";

export const VARY_MIRROR = V ? `facadeMirror *= mix(${f(V.mirror[0])}, 1.0, ${roll(6.7, 2.0, 4.3)}) * mix(1.0, mix(${f(V.farMirror)}, 1.0, step(${f(V.farSplit)}, ${roll(4.1, 3.0, 9.7)})), ${FAR});` : "";

export const VARY_FRAME = V ? `
{
  float varyFrame = seenInside * (1.0 - pane);
  float varyTop = step(high - ${f(V.frameY)}, gy);
  float varyBottom = step(gy, low + ${f(V.frameY)});
  float varyLitSide = mix(step(0.5 * (left + right), gx), step(gx, 0.5 * (left + right)), ${SUN_LEFT});
  float varySide = mix(${f(V.frameShade)}, ${f(V.frameLit)}, varyLitSide);
  float varyFace = mix(mix(varySide, ${f(V.frameShade)}, varyTop), ${f(V.frameLit)}, varyBottom);
  diffuseColor.rgb *= mix(1.0, varyFace, varyFrame);
}` : "";

export const VARY_BAND = V?.band ? `
{
  float varyBandRow = inside(ly, low - ${f(V.band.margin)}, high + ${f(V.band.margin)}) * (1.0 - ground);
  diffuseColor.rgb *= 1.0 - ${f(V.band.depth)} * varyBandRow * ${FAR};
  float varySoffit = step(storeyId + 1.5, vFacade.z) * smoothstep(1.0 - ${f(V.band.soffit)}, 1.0, ly);
  diffuseColor.rgb *= 1.0 - ${f(V.band.soffitDepth)} * varySoffit;
}` : "";
