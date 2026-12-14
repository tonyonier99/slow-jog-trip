import * as THREE from "three";
import { LANDMARK_LOOK, LANDMARK_SIGNS as SIGNS, LANDMARK_TEXT as TEXT } from "./landmarkConfig.js";
import { GOTHIC_LOOK } from "./landmarkGothicConfig.js";
import { MINNAN_LOOK } from "./landmarkMinnanConfig.js";
import { SIGN_PREFIX } from "./landmarkParts.js";
import { lanternMap, plaqueMap } from "./landmarkText.js";

const LOOK = Object.freeze({ ...LANDMARK_LOOK, ...GOTHIC_LOOK, ...MINNAN_LOOK });

function plain({ tint, roughness, metalness = 0, glow = 0 }) {
  return new THREE.MeshStandardMaterial({ color: tint, roughness, metalness, emissive: glow > 0 ? tint : 0x000000, emissiveIntensity: glow });
}

function textured(textures, { texture, tint, meters }) {
  const material = new THREE.MeshStandardMaterial({ ...textures.set(texture), color: tint });
  material.userData.meters = meters;
  return material;
}

function signMaterial(key) {
  const sign = JSON.parse(key.slice(SIGN_PREFIX.length));
  const paint = { ...sign, ...SIGNS[sign.tone] };
  const lit = sign.kind === "lantern";
  const map = lit ? lanternMap(paint) : plaqueMap(paint);
  return new THREE.MeshStandardMaterial({ map, roughness: TEXT.roughness, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: lit ? TEXT.glow : 0 });
}

export function createLandmarkMaterials(textures, pieces) {
  const shared = Object.entries(LOOK).map(([key, look]) => [key, look.texture ? textured(textures, look) : plain(look)]);
  const signs = [...new Set(pieces.map((item) => item.material).filter((key) => key.startsWith(SIGN_PREFIX)))].map((key) => [key, signMaterial(key)]);
  return Object.fromEntries([...shared, ...signs]);
}
