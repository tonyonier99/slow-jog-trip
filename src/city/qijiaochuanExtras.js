// 規則見 docs/技術規範.md 第 9 節第 46 條（七腳川溪第三輪加的東西集中在這裡接進場景）與第 48 條（第四輪）。
import * as THREE from "three";
import { CITY } from "./cityConfig.js";
import { buildBridgeShade } from "./bridgeShade.js";
import { buildFieldDress } from "./fieldDress.js";
import { buildFieldLines } from "./fieldLines.js";
import { buildHuilanBridge } from "./huilanBridge.js";
import { siteGlows } from "./huilanGlows.js";
import { buildHuilanPlaza } from "./huilanPlaza.js";
import { buildShoreStones } from "./shoreStones.js";
import { createSiteNight } from "./siteNight.js";

const NO_NIGHT = Object.freeze({ set: () => undefined });

export function buildSiteExtras(plan, { probe, textures, look }) {
  const group = new THREE.Group();
  if (!CITY.siteExtras) return { group, night: NO_NIGHT };
  const night = createSiteNight();
  group.add(buildHuilanBridge(plan, night), buildHuilanPlaza(plan, night), buildShoreStones(plan, probe, textures), buildFieldDress(plan, look), buildFieldLines(probe), buildBridgeShade(plan));
  return { group, night };
}

export const extraGlows = (plan) => (CITY.siteExtras ? siteGlows(plan) : []);
