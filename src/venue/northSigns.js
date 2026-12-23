import * as THREE from "three";
import { QUALITY } from "../quality.js";
import { injectAfter } from "../shaderInject.js";
import { FACADE_NIGHT } from "../city/facadeNight.js";
import { grid } from "../city/landmarkParts.js";
import { maskSurface, paint } from "../city/signs/signSheet.js";
import { NORTH_ARTS, NORTH_GLOW, NORTH_SHEET as S } from "./northSignConfig.js";
import { NORTH_LAYS } from "./northSignLays.js";

export const NORTH_SIGN = "northSign";
const CUT = 0.25;
const SEED = 7300;

function sheetTexture() {
  const scale = S.scale[QUALITY.id] ?? S.scale.high;
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = S.base.map((side) => side * scale);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  const mask = maskSurface(scale);
  Object.values(NORTH_ARTS).forEach((art, index) => paint(ctx, mask, { ...art, draw: NORTH_LAYS[art.lay] }, art.box, SEED + index, scale));
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = S.anisotropy;
  return texture;
}

export function northSignMaterial() {
  const material = new THREE.MeshStandardMaterial({ map: sheetTexture(), roughness: 0.55, metalness: 0, alphaTest: CUT });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uNight = FACADE_NIGHT;
    const head = injectAfter(shader.fragmentShader, "#include <common>", "uniform float uNight;\nfloat signMask = 0.0;");
    const masked = injectAfter(head, "#include <map_fragment>", "signMask = clamp((diffuseColor.a - 0.5) * 2.0, 0.0, 1.0);");
    shader.fragmentShader = injectAfter(masked, "#include <emissivemap_fragment>", `totalEmissiveRadiance += diffuseColor.rgb * signMask * uNight * ${NORTH_GLOW.toFixed(2)};`);
  };
  material.customProgramCacheKey = () => "north-sign";
  return material;
}

function uvOf(name, [left, low, right, high]) {
  const [x, y, w, h] = NORTH_ARTS[name].box;
  const [wide, tall] = S.base;
  const [u0, u1, v0, v1] = [(x + S.bleed) / wide, (x + w - S.bleed) / wide, 1 - (y + h - S.bleed) / tall, 1 - (y + S.bleed) / tall];
  return (u, v) => [u0 + (u1 - u0) * (left + (right - left) * u), v0 + (v1 - v0) * (low + (high - low) * v)];
}

export function northSignGrid(name, rows, facing, { crop = [0, 0, 1, 1], shares = null } = {}) {
  const at = uvOf(name, crop);
  const [tall, wide] = [rows.length - 1, rows[0].length - 1];
  return grid(NORTH_SIGN, rows, rows.map((row, line) => row.map((_, column) => at(shares ? shares[column] : column / wide, line / tall))), facing);
}

export const northSign = (name, [a, b], [low, high], t, { crop, lean = 0 } = {}) => northSignGrid(name, [[[a, low, t], [b, low, t]], [[a, high, t + lean], [b, high, t + lean]]], [0, 0, 1], { crop });
