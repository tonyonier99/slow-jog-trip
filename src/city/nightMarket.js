import * as THREE from "three";
import { QUALITY, thinned } from "../quality.js";
import { CITY } from "./cityConfig.js";
import { createDetailBuffers, detailMesh } from "./detailBuffers.js";
import { FACADE_NIGHT } from "./facadeNight.js";
import { createLabelSheet, labelWriter } from "./labels.js";
import { buildMarketCanopies } from "./nightMarketCanopy.js";
import { createLightPools } from "./nightMarketPools.js";
import { MARKET_LOOK, marketWays } from "./nightMarketPlan.js";
import { createMarketAtlas, labelOf } from "./nightMarketSigns.js";
import { pushShopSigns } from "./nightMarketShopSigns.js";
import { pushStall } from "./nightMarketStalls.js";
import { createSignGlowMaterial } from "./signGlow.js";
import { distanceToSegment, hash } from "./planMath.js";

// 規則見 docs/技術規範.md 第 9 節第 60 條（逢甲夜市街景）。
const OPEN_FROM = 0.5;

function createParts(look, atlas, sheet) {
  const write = labelWriter(sheet, atlas);
  const label = (spot, price) => labelOf(look, spot.salt, price ? "price" : "flat");
  return { body: createDetailBuffers(), glow: createDetailBuffers(), write, label, sheet };
}

function stallGroup(stalls, look, atlas, open, material) {
  const sheet = createLabelSheet();
  const parts = createParts(look, atlas, sheet);
  stalls.forEach((spot) => pushStall(parts, spot, look, open));
  const group = new THREE.Group();
  if (parts.body.position.length > 0) group.add(detailMesh(parts.body, material));
  if (parts.glow.position.length > 0) group.add(detailMesh(parts.glow, createSignGlowMaterial(look.light.glow.bulbsMaterial)));
  if (!sheet.isEmpty()) group.add(sheet.mesh(atlas.material));
  return group;
}

const shownStalls = (stalls, look) => (QUALITY.id === "low" ? thinned(stalls, look.stall.lowShare) : stalls);
const dayStalls = (stalls, look) => stalls.filter((spot) => spot.kind === "cart" && hash(spot.salt, 205) < look.stall.dayShare * 2);

function fixedGroup(prepared, look, atlas, material, merged) {
  const sheet = createLabelSheet();
  const parts = createParts(look, atlas, sheet);
  const group = new THREE.Group();
  const canopy = buildMarketCanopies(prepared.market.sheds, prepared.plan.roads, look, parts);
  if (canopy) group.add(canopy);
  pushShopSigns(parts, prepared.market.fronts, look, CITY.arcade);
  merged.forEach((spot) => pushStall(parts, spot, look, true));
  group.add(detailMesh(parts.body, material), detailMesh(parts.glow, createSignGlowMaterial(look.light.glow.tubesMaterial)), sheet.mesh(atlas.material));
  return group;
}

export function buildNightMarket(prepared, { detailMaterial, locale }) {
  const look = MARKET_LOOK;
  if (!look) return null;
  const atlas = createMarketAtlas(look, locale.font);
  const stalls = shownStalls(prepared.market.stalls, look);
  const split = QUALITY.id === "high";
  const night = stallGroup(split ? stalls : [], look, atlas, true, detailMaterial);
  const day = stallGroup(split ? dayStalls(stalls, look) : [], look, atlas, false, detailMaterial);
  const pools = createLightPools(stalls, prepared.market.fronts, look, CITY.arcade);
  const group = new THREE.Group();
  group.name = "nightMarket";
  group.add(fixedGroup(prepared, look, atlas, detailMaterial, split ? [] : stalls), night, day, pools);
  let open = false;
  const showOpen = (wanted) => {
    open = wanted;
    night.visible = wanted;
    day.visible = !wanted;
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
