import * as THREE from "three";
import { loadTexture } from "../city/textureLoad.js";
import { QUALITY } from "../quality.js";
import { HEDGE_WALL } from "./leafCardConfig.js";

const shared = new Map();

function wallTexture(file, colorSpace) {
  if (shared.has(file)) return shared.get(file);
  const { texture } = loadTexture(`${HEDGE_WALL.folder}/${file}`, "綠籬表面");
  texture.colorSpace = colorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = HEDGE_WALL.anisotropy;
  shared.set(file, texture);
  return texture;
}

const relief = () => (QUALITY.id === "low" ? {} : { normalMap: wallTexture(HEDGE_WALL.normal, THREE.NoColorSpace) });

export function overMean(tint, mean) {
  const [r, g, b] = mean;
  return new THREE.Color(tint.r / r, tint.g / g, tint.b / b);
}

export function hedgeWallMaterial(tint) {
  return new THREE.MeshStandardMaterial({ map: wallTexture(HEDGE_WALL.color, THREE.SRGBColorSpace), ...relief(), color: overMean(tint, HEDGE_WALL.mean), roughness: HEDGE_WALL.roughness, envMapIntensity: HEDGE_WALL.sky });
}

export function meteredBox(length, height, width, start) {
  const box = new THREE.BoxGeometry(length, height, width);
  const faces = [[width, height], [width, height], [length, width], [length, width], [length, height], [length, height]];
  const uv = box.getAttribute("uv");
  const scaled = Array.from({ length: uv.count }, (_, index) => {
    const [across, up] = faces[Math.floor(index / 4)];
    return [(uv.getX(index) * across + start) / HEDGE_WALL.meters, (uv.getY(index) * up) / HEDGE_WALL.meters];
  });
  box.setAttribute("uv", new THREE.Float32BufferAttribute(scaled.flat(), 2));
  return box;
}
