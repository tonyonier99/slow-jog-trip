import * as THREE from "three";
import { QUALITY } from "../quality.js";
import { leafCardMesh } from "../venue/leafCards.js";
import { PLANT_KITS } from "./treeConfig.js";

export function buildLeafWalls(runs, plants) {
  const group = new THREE.Group();
  group.name = "leaf-walls";
  const kit = plants?.[PLANT_KITS.hedge];
  if (!runs || !kit || QUALITY.id === "low") return group;
  return group.add(leafCardMesh(runs, kit));
}
