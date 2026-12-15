// 規則見 docs/技術規範.md 第 9 節第 46 條（七腳川溪第三輪加的東西集中在這裡接進場景）。
import * as THREE from "three";
import { CITY } from "./cityConfig.js";
import { buildFieldDress } from "./fieldDress.js";
import { buildHuilanBridge } from "./huilanBridge.js";
import { buildShoreStones } from "./shoreStones.js";

export function buildSiteExtras(plan, { probe, textures, look }) {
  const group = new THREE.Group();
  if (!CITY.siteExtras) return group;
  group.add(buildHuilanBridge(plan), buildShoreStones(plan, probe, textures), buildFieldDress(plan, look));
  return group;
}
