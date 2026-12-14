import * as THREE from "three";
import { SURROUND_LOOK } from "./surroundConfig.js";
import { chainLinkMaterial } from "./chainLink.js";

function solid({ color, roughness, metalness, opacity, chain }) {
  if (chain) return chainLinkMaterial(color);
  if (opacity === undefined) return new THREE.MeshStandardMaterial({ color, roughness, metalness });
  return new THREE.MeshStandardMaterial({ color, roughness, metalness, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false });
}

export const surroundMaterials = () => Object.fromEntries(Object.entries(SURROUND_LOOK).map(([key, look]) => [key, solid(look)]));

export function withoutSeeThroughShadows(group) {
  group.children.filter((mesh) => mesh.material.transparent).forEach((mesh) => {
    mesh.castShadow = false;
  });
  return group;
}
