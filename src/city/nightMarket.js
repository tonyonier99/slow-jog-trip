import * as THREE from "three";
import { CITY } from "./cityConfig.js";
import { createDetailBuffers, detailMesh } from "./detailBuffers.js";
import { FACADE_NIGHT } from "./facadeNight.js";
import { buildMarketCanopies } from "./nightMarketCanopy.js";
import { createLightPools } from "./nightMarketPools.js";
import { MARKET_LOOK, marketWays, stallObstacles } from "./nightMarketPlan.js";
import { createMarketSigns, createSignParts } from "./nightMarketSigns.js";
import { pushRoadSigns } from "./nightMarketRoadSigns.js";
import { pushShopSigns } from "./nightMarketShopSigns.js";
import { pushStall } from "./nightMarketStalls.js";
import { createSignGlowMaterial } from "./signGlow.js";
import { distanceToSegment } from "./planMath.js";

// 規則見 docs/技術規範.md 第 9 節第 60、201 條（逢甲夜市街景）。
const OPEN_FROM = 0.5;

const createParts = (signs) => ({ body: createDetailBuffers(), glow: createDetailBuffers(), ...createSignParts(signs) });

function stallGroup(stalls, look, signs, material) {
  const parts = createParts(signs);
  stalls.forEach((spot) => pushStall(parts, spot, look, true));
  const group = new THREE.Group();
  if (parts.body.position.length > 0) group.add(detailMesh(parts.body, material));
  if (parts.glow.position.length > 0) group.add(detailMesh(parts.glow, createSignGlowMaterial(look.light.glow.bulbsMaterial)));
  if (!parts.panels.isEmpty()) group.add(parts.panels.mesh(signs.material));
  return group;
}

function fixedGroup(prepared, look, signs, material) {
  const parts = createParts(signs);
  const group = new THREE.Group();
  const canopy = buildMarketCanopies(prepared.market.sheds, prepared.plan.roads, look, parts);
  if (canopy) group.add(canopy);
  pushShopSigns(parts, prepared.market, look, CITY.arcade);
  pushRoadSigns(parts, look.roadSigns);
  group.add(detailMesh(parts.body, material), detailMesh(parts.glow, createSignGlowMaterial(look.light.glow.tubesMaterial)), parts.panels.mesh(signs.material));
  return group;
}

export function buildNightMarket(prepared, { detailMaterial }) {
  const look = MARKET_LOOK;
  if (!look) return null;
  const signs = createMarketSigns(look.signs);
  const { stalls } = prepared.market;
  const night = stallGroup(stalls, look, signs, detailMaterial);
  const pools = createLightPools(stalls, prepared.market.fronts, look, CITY.arcade);
  const group = new THREE.Group();
  group.name = "nightMarket";
  group.add(fixedGroup(prepared, look, signs, detailMaterial), night, pools);
  let open = false;
  const showOpen = (wanted) => {
    open = wanted;
    night.visible = wanted;
    prepared.live.set("marketStalls", wanted ? stallObstacles(stalls, look) : []);
    pools.visible = wanted;
  };
  showOpen(FACADE_NIGHT.value >= OPEN_FROM);
  const ways = marketWays(prepared.plan.roads, look);
  return {
    group,
    ways,
    look,
    stalls,
    isOpen: () => open,
    setTime: (level) => showOpen(level >= OPEN_FROM),
    follow(player) {
      group.visible = ways.some(({ a, b }) => distanceToSegment(player.x, player.z, a, b) <= look.view);
    },
  };
}
