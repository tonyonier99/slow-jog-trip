import * as THREE from "three";
import { cloneWithHooks } from "../shaderInject.js";
import { CITY } from "./cityConfig.js";
import { withGroundNoise } from "./groundNoise.js";

export function createPaving(textures) {
  const { texture, tile, tint } = CITY.paving;
  const material = withGroundNoise(new THREE.MeshStandardMaterial({ ...textures.set(texture), color: tint }));
  material.userData.tile = tile;
  return material;
}

export function tintedCopy(material, tint) {
  const copy = cloneWithHooks(material);
  copy.color.setHex(tint);
  return copy;
}
