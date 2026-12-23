import * as THREE from "three";
import { QUALITY } from "../quality.js";
import { withRoomPane } from "../city/roomGlass.js";
import { CORNER_GLASS, CORNER_GLASS_LOW, CORNER_LOOK } from "./cornerShopConfig.js";
import { CORNER_SIGN, cornerSignMaterial } from "./cornerSigns.js";

// 見 docs/技術規範.md 第 9 節第 225 條「材質」：玻璃裡的房間同第 207 條，流暢畫質只留單色玻璃。
function glass(textures) {
  const { tint, roughness, metalness } = CORNER_GLASS;
  if (QUALITY.id === "low") return new THREE.MeshStandardMaterial({ ...CORNER_GLASS_LOW });
  return withRoomPane(new THREE.MeshStandardMaterial({ color: tint, roughness, metalness }), textures);
}

export function cornerMaterials(makeLook, textures) {
  return [...Object.entries(CORNER_LOOK).map(([key, look]) => [key, makeLook(look)]), ["cornerGlass", glass(textures)], [CORNER_SIGN, cornerSignMaterial()]];
}
