import * as THREE from "three";
import { QUALITY } from "../quality.js";
import { withRoomPane } from "../city/roomGlass.js";
import { CORNER_GLASS, CORNER_GLASS_LOW, CORNER_LOOK } from "./cornerShopConfig.js";
import { CORNER_SIGN, ROW_SIGN, signMaterial } from "./cornerSigns.js";
import { ROW_LOOK } from "./rowLookConfig.js";

function glass(textures) {
  const { tint, roughness, metalness } = CORNER_GLASS;
  if (QUALITY.id === "low") return new THREE.MeshStandardMaterial({ ...CORNER_GLASS_LOW });
  return withRoomPane(new THREE.MeshStandardMaterial({ color: tint, roughness, metalness }), textures);
}

export function cornerMaterials(makeLook, textures) {
  return [...Object.entries({ ...CORNER_LOOK, ...ROW_LOOK }).map(([key, look]) => [key, makeLook(look)]), ["cornerGlass", glass(textures)], ...[CORNER_SIGN, ROW_SIGN].map((key) => [key, signMaterial(key)])];
}
