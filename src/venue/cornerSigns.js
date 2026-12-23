import * as THREE from "three";
import { QUALITY } from "../quality.js";
import { injectAfter } from "../shaderInject.js";
import { FACADE_NIGHT } from "../city/facadeNight.js";
import { grid } from "../city/landmarkParts.js";
import { maskSurface, paint } from "../city/signs/signSheet.js";
import { CORNER_ARTS, CORNER_GLOW, CORNER_SHEET as S } from "./cornerSignConfig.js";
import { CORNER_LAYS } from "./cornerSignLays.js";
import { ROW_ARTS, ROW_GLOW } from "./rowSignConfig.js";
import { ROW_LAYS } from "./rowSignLays.js";

export const CORNER_SIGN = "cornerSign";
export const ROW_SIGN = "rowSign";
const CUT = 0.25;
const SHEETS = Object.freeze({
  [CORNER_SIGN]: Object.freeze({ arts: CORNER_ARTS, lays: CORNER_LAYS, seed: 4100, glow: CORNER_GLOW, day: 0 }),
  [ROW_SIGN]: Object.freeze({ arts: ROW_ARTS, lays: ROW_LAYS, seed: 5200, ...ROW_GLOW }),
});
const sheetOf = (name) => Object.keys(SHEETS).find((key) => Object.hasOwn(SHEETS[key].arts, name));

function sheetTexture({ arts, lays, seed }) {
  const size = S.size[QUALITY.id] ?? S.size.high;
  const scale = size / S.base;
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [size, size];
  const ctx = canvas.getContext("2d");
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  const mask = maskSurface(scale);
  Object.values(arts).forEach((art, index) => paint(ctx, mask, { ...art, draw: lays[art.lay] }, art.box, seed + index, scale));
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = S.anisotropy;
  return texture;
}

export function signMaterial(key) {
  const sheet = SHEETS[key];
  const material = new THREE.MeshStandardMaterial({ map: sheetTexture(sheet), roughness: 0.55, metalness: 0, alphaTest: CUT });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uNight = FACADE_NIGHT;
    const head = injectAfter(shader.fragmentShader, "#include <common>", "uniform float uNight;\nfloat signMask = 0.0;");
    const masked = injectAfter(head, "#include <map_fragment>", "signMask = clamp((diffuseColor.a - 0.5) * 2.0, 0.0, 1.0);");
    shader.fragmentShader = injectAfter(masked, "#include <emissivemap_fragment>", `totalEmissiveRadiance += diffuseColor.rgb * signMask * mix(${sheet.day.toFixed(2)}, ${sheet.glow.toFixed(2)}, uNight);`);
  };
  material.customProgramCacheKey = () => `corner-sign-${key}`;
  return material;
}

function uvOf(name, [left, low, right, high] = [0, 0, 1, 1]) {
  const [x, y, w, h] = SHEETS[sheetOf(name)].arts[name].box;
  const [u0, u1, v0, v1] = [(x + S.bleed) / S.base, (x + w - S.bleed) / S.base, 1 - (y + h - S.bleed) / S.base, 1 - (y + S.bleed) / S.base];
  return (u, v) => [u0 + (u1 - u0) * (left + (right - left) * u), v0 + (v1 - v0) * (low + (high - low) * v)];
}

export function signGrid(name, rows, facing, crop) {
  const at = uvOf(name, crop);
  const [tall, wide] = [rows.length - 1, rows[0].length - 1];
  return grid(sheetOf(name), rows, rows.map((row, line) => row.map((_, column) => at(column / wide, line / tall))), facing);
}
