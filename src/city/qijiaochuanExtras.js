import * as THREE from "three";
import { CITY } from "./cityConfig.js";
import { buildBridgeShade } from "./bridgeShade.js";
import { buildFieldDress } from "./fieldDress.js";
import { buildFieldLines } from "./fieldLines.js";
import { buildHuilanBridge } from "./huilanBridge.js";
import { siteGlows } from "./huilanGlows.js";
import { buildHuilanPlaza } from "./huilanPlaza.js";
import { buildRiverBlades } from "./riverBlades.js";
import { buildShoreStones } from "./shoreStones.js";
import { createSiteNight } from "./siteNight.js";

const NO_NIGHT = Object.freeze({ set: () => undefined });

export function buildSiteExtras(plan, { probe, textures, look }) {
  const group = new THREE.Group();
  if (!CITY.siteExtras) return { group, night: NO_NIGHT };
  const night = createSiteNight();
  group.add(buildHuilanBridge(plan, night), buildHuilanPlaza(plan, night), buildShoreStones(plan, probe, textures), buildFieldDress(plan, look), buildFieldLines(probe), buildBridgeShade(plan), buildRiverBlades(plan, textures));
  return { group, night };
}

export const extraGlows = (plan) => (CITY.siteExtras ? siteGlows(plan) : []);
