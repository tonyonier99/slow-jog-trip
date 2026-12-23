import * as THREE from "three";
import { QUALITY } from "../quality.js";
import { injectAfter } from "../shaderInject.js";
import { FACADE_NIGHT } from "../city/facadeNight.js";
import { grid } from "../city/landmarkParts.js";
import { maskSurface, paint } from "../city/signs/signSheet.js";
import { CORNER_ARTS, CORNER_GLOW, CORNER_SHEET as S } from "./cornerSignConfig.js";
import { CORNER_LAYS } from "./cornerSignLays.js";

// 見 docs/技術規範.md 第 9 節第 225 條「招牌」：兩個街角共用一張圖集、一個材質；A 的用法同第 201 條的圖集。
export const CORNER_SIGN = "cornerSign";
const CUT = 0.25;
const SEED = 4100;

function sheetTexture() {
  const size = S.size[QUALITY.id] ?? S.size.high;
  const scale = size / S.base;
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [size, size];
  const ctx = canvas.getContext("2d");
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  const mask = maskSurface(scale);
  Object.values(CORNER_ARTS).forEach((art, index) => paint(ctx, mask, { ...art, draw: CORNER_LAYS[art.lay] }, art.box, SEED + index, scale));
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = S.anisotropy;
  return texture;
}

export function cornerSignMaterial() {
  const material = new THREE.MeshStandardMaterial({ map: sheetTexture(), roughness: 0.55, metalness: 0, alphaTest: CUT });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uNight = FACADE_NIGHT;
    const head = injectAfter(shader.fragmentShader, "#include <common>", "uniform float uNight;\nfloat signMask = 0.0;");
    const masked = injectAfter(head, "#include <map_fragment>", "signMask = clamp((diffuseColor.a - 0.5) * 2.0, 0.0, 1.0);");
    shader.fragmentShader = injectAfter(masked, "#include <emissivemap_fragment>", `totalEmissiveRadiance += diffuseColor.rgb * signMask * uNight * ${CORNER_GLOW.toFixed(2)};`);
  };
  material.customProgramCacheKey = () => "corner-sign";
  return material;
}

// crop 是格子裡取哪一塊（左、下、右、上，0～1）。
function uvOf(name, [left, low, right, high] = [0, 0, 1, 1]) {
  const [x, y, w, h] = CORNER_ARTS[name].box;
  const [u0, u1, v0, v1] = [(x + S.bleed) / S.base, (x + w - S.bleed) / S.base, 1 - (y + h - S.bleed) / S.base, 1 - (y + S.bleed) / S.base];
  return (u, v) => [u0 + (u1 - u0) * (left + (right - left) * u), v0 + (v1 - v0) * (low + (high - low) * v)];
}

// rows 由下往上，每列由看的人的左邊往右邊。
export function signGrid(name, rows, facing, crop) {
  const at = uvOf(name, crop);
  const [tall, wide] = [rows.length - 1, rows[0].length - 1];
  return grid(CORNER_SIGN, rows, rows.map((row, line) => row.map((_, column) => at(column / wide, line / tall))), facing);
}
