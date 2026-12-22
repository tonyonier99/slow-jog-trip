// 規則見 docs/技術規範.md 第 9 節第 174 條「第四輪」：停車場林緣與車道綠籬的葉叢卡片（一個網格，只在精緻版）。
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
