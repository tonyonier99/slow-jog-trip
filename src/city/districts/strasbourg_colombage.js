import * as THREE from "three";
import { CITY } from "../cityConfig.js";
import { frameOf, pushBox } from "../detailBuffers.js";
import { hash } from "../planMath.js";
import { PALETTE, bayList, budgetOf, frontsOf, pickOf, pushBrace, pushPlate, pushPost, pushRail, storeyFloor } from "./strasbourg_parts.js";
import { pushGableFace, pushOwnGable } from "./strasbourg_gable.js";
import { DORMER_COST, DORMER_ROWS, cheekOf, pushDormers, pushEave, slopeOf } from "./strasbourg_roof.js";
import { pushHangingSign, pushShopfront } from "./strasbourg_shop.js";
import { pushTerrace } from "./strasbourg_terrace.js";

const TIMBER = Object.freeze({
  minEdge: 2.4,
  bays: Object.freeze({ bay: 2.5, most: 7 }),
  jetty: 0.2,
  jettyMost: 0.6,
  member: 0.17,
  proud: 0.07,
  sill: 0.2,
  head: 0.15,
  window: Object.freeze({ wide: 0.46, maxWide: 1.05, low: 0.95, high: 2.3, frame: 0.12, stile: 0.1 }),
  brace: 0.14,
  braceMinRoom: 0.35,
  shutterShare: 0.7,
  flowerShare: 0.6,
  flowerStoreys: 1,
  planter: Object.freeze({ depth: 0.26, height: 0.22, bloom: 0.24, overhang: 0.05 }),
  quoin: Object.freeze({ width: 0.5, proud: 0.08 }),
  eave: Object.freeze({ reach: 0.5, drop: 0.32, clearance: 0.03 }),
  panelMatch: 0.92,
  apexMargin: 0.5,
  budget: Object.freeze({ structure: 520, total: 790 }),
  cost: Object.freeze({ ground: 20, storey: 30, bay: 16, brace: 2, shutters: 4, flowers: 20, gableFace: 70 }),
});

const proudOf = (storey) => Math.min(TIMBER.jettyMost, TIMBER.jetty * storey);

function windowOf([from, to]) {
  const { wide, maxWide, low, high } = TIMBER.window;
  const width = Math.min(maxWide, (to - from) * wide);
  const middle = (from + to) / 2;
  return { left: middle - width / 2, right: middle + width / 2, low, high };
}

function pushBayFrame(buffers, frame, bay, { floor, face, timber }) {
  const { frame: board, stile } = TIMBER.window;
  const win = windowOf(bay);
  const [low, high] = [floor + win.low, floor + win.high];
  const front = face + TIMBER.proud;
  pushPost(buffers, frame, [bay[0], bay[0] + TIMBER.member], [floor + TIMBER.sill, floor + CITY.levelHeight - TIMBER.head], [face, front], timber);
  pushPlate(buffers, frame, [win.left, win.right], [low, high], face + 0.005, PALETTE.glass);
  pushPlate(buffers, frame, [win.left - stile, win.right + stile], [high, high + board], front, timber);
  pushPlate(buffers, frame, [win.left - stile, win.right + stile], [low - board, low], front, timber);
  pushPlate(buffers, frame, [win.left - stile, win.left], [low, high], front, timber);
  pushPlate(buffers, frame, [win.right, win.right + stile], [low, high], front, timber);
}

function pushStorey(buffers, edge, frame, storey, style) {
  const floor = storeyFloor(storey);
  const face = proudOf(storey);
  const top = floor + CITY.levelHeight;
  const ends = [-face, edge.length + face];
  pushBox(buffers, frame, ends, [floor, top], [0, face], style.panel);
  pushBox(buffers, frame, ends, [floor, floor + TIMBER.sill], [0, face + TIMBER.proud], style.timber);
  pushRail(buffers, frame, [0, edge.length], [top - TIMBER.head, top], [face, face + TIMBER.proud], style.timber);
  const bays = bayList(edge.length, TIMBER.bays);
  bays.forEach((bay) => pushBayFrame(buffers, frame, bay, { floor, face, timber: style.timber }));
  pushPost(buffers, frame, [edge.length - TIMBER.member, edge.length], [floor + TIMBER.sill, top - TIMBER.head], [face, face + TIMBER.proud], style.timber);
}

function braceLines([from, to], pattern, { lowY, sillY }) {
  const m = TIMBER.member;
  const win = windowOf([from, to]);
  if (pattern === 0) return [[[from + m, lowY], [to, sillY]], [[from + m, sillY], [to, lowY]]];
  if (pattern === 1) {
    const [middle, mid, half] = [(from + to) / 2, (lowY + sillY) / 2, (to - from) / 2 - m];
    return [[[middle - half, mid], [middle, sillY]], [[middle, sillY], [middle + half, mid]], [[middle + half, mid], [middle, lowY]], [[middle, lowY], [middle - half, mid]]];
  }
  if (win.left - from - m < TIMBER.braceMinRoom) return [];
  return [[[from + m, lowY], [win.left - TIMBER.window.stile, sillY]], [[to, lowY], [win.right + TIMBER.window.stile, sillY]]];
}

function pushBraces(buffers, edge, frame, storey, style) {
  const floor = storeyFloor(storey);
  const face = proudOf(storey);
  const levels = { lowY: floor + TIMBER.sill, sillY: floor + TIMBER.window.low - TIMBER.window.frame };
  const shape = { width: TIMBER.brace, t: face + TIMBER.proud * 0.85 };
  bayList(edge.length, TIMBER.bays).forEach((bay, index) => {
    const pattern = Math.floor(hash(style.seed + index, storey + 310) * 3);
    const lines = braceLines(bay, pattern, levels);
    if (style.budget.fits(lines.length * TIMBER.cost.brace)) lines.forEach(([a, b]) => pushBrace(buffers, frame, a, b, shape, style.timber));
  });
}

function pushDress(buffers, edge, frame, storey, style) {
  const floor = storeyFloor(storey);
  const front = proudOf(storey) + TIMBER.proud;
  const { depth, height, bloom, overhang } = TIMBER.planter;
  bayList(edge.length, TIMBER.bays).forEach((bay, index) => {
    const win = windowOf(bay);
    const half = (win.right - win.left) / 2;
    if (style.shutter && style.budget.fits(TIMBER.cost.shutters)) {
      pushPlate(buffers, frame, [win.left - TIMBER.window.stile - half, win.left - TIMBER.window.stile], [floor + win.low, floor + win.high], front + 0.01, style.shutter);
      pushPlate(buffers, frame, [win.right + TIMBER.window.stile, win.right + TIMBER.window.stile + half], [floor + win.low, floor + win.high], front + 0.01, style.shutter);
    }
    if (storey > TIMBER.flowerStoreys || hash(style.seed + index, storey + 320) > TIMBER.flowerShare || !style.budget.fits(TIMBER.cost.flowers)) return;
    const base = floor + win.low - TIMBER.window.frame - height;
    pushBox(buffers, frame, [win.left - overhang, win.right + overhang], [base, base + height], [front, front + depth], PALETTE.planter);
    const flower = pickOf(PALETTE.flowers, hash(style.seed + index, storey + 330));
    pushBox(buffers, frame, [win.left - overhang * 2, win.right + overhang * 2], [base + height, base + height + bloom], [front + 0.02, front + depth + overhang], flower);
  });
}

function pushGround(buffers, edge, frame) {
  const { width, proud } = TIMBER.quoin;
  const top = CITY.levelHeight;
  pushBox(buffers, frame, [0, width], [0, top], [0, proud], PALETTE.sandstone);
  pushBox(buffers, frame, [edge.length - width, edge.length], [0, top], [0, proud], PALETTE.sandstone);
}

function styleOf(building) {
  const seed = building.index * 53;
  return {
    seed,
    panel: new THREE.Color(building.tone).multiplyScalar(TIMBER.panelMatch),
    timber: pickOf(PALETTE.timbers, hash(building.index, 301)),
    shutter: hash(building.index, 302) < TIMBER.shutterShare ? pickOf(PALETTE.shutters, hash(building.index, 303)) : null,
  };
}

function forUppers(building, action) {
  for (let storey = 1; storey < building.levels; storey += 1) action(storey);
}

function structureCost(building, edge) {
  const { ground, storey, bay } = TIMBER.cost;
  return ground + (building.levels - 1) * (storey + bayList(edge.length, TIMBER.bays).length * bay);
}

function apexOf(building, edge) {
  const along = ((building.center[0] - edge.a[0]) * (edge.b[0] - edge.a[0]) + (building.center[1] - edge.a[1]) * (edge.b[1] - edge.a[1])) / edge.length;
  return Math.min(edge.length - TIMBER.apexMargin, Math.max(TIMBER.apexMargin, along));
}

function pushRoofEnds(buffers, building, done, style) {
  const eave = { reach: style.topFace + TIMBER.eave.reach, drop: TIMBER.eave.drop };
  const lifted = { ...eave, lift: (eave.drop * style.topFace) / eave.reach + TIMBER.eave.clearance };
  if (building.district.ownGable) {
    pushOwnGable(buffers, building, done[0], { ...style, jetty: TIMBER.jetty, cheek: cheekOf(building), dormerCost: DORMER_COST });
    return;
  }
  done.forEach((front) => {
    if (slopeOf(building, front.edge)) pushEave(buffers, building, front, lifted);
    else if (style.budget.fits(TIMBER.cost.gableFace)) {
      const shape = { from: 0, to: front.edge.length, apex: apexOf(building, front.edge), base: storeyFloor(building.levels), rise: building.district.pitchedRoof.rise, face: style.topFace };
      pushGableFace(buffers, front.frame, shape, front.style);
    }
  });
}

export function pushColombage(buffers, building) {
  const structure = budgetOf(buffers, TIMBER.budget.structure);
  const style = { ...styleOf(building), budget: budgetOf(buffers, TIMBER.budget.total), topFace: proudOf(building.levels - 1) + TIMBER.proud };
  const fronts = frontsOf(building, TIMBER.minEdge).map(({ edge, edgeIndex }) => ({ edge, frame: frameOf(edge), style: { ...style, seed: style.seed + edgeIndex * 7 } }));
  const done = fronts.filter((front) => {
    if (!structure.fits(structureCost(building, front.edge))) return false;
    pushGround(buffers, front.edge, front.frame);
    forUppers(building, (storey) => pushStorey(buffers, front.edge, front.frame, storey, front.style));
    return true;
  });
  if (done.length === 0) return;
  pushRoofEnds(buffers, building, done, style);
  done.filter((front) => front.edge.shop).forEach((front) => {
    pushShopfront(buffers, front.frame, front.edge, { seed: front.style.seed, arched: false, budget: style.budget });
    pushHangingSign(buffers, front.frame, front.edge, { seed: front.style.seed, budget: style.budget });
    if (building.district.calm) pushTerrace(buffers, front.frame, front.edge, { seed: front.style.seed, budget: style.budget });
  });
  done.forEach((front) => forUppers(building, (storey) => pushBraces(buffers, front.edge, front.frame, storey, front.style)));
  done.forEach((front) => forUppers(building, (storey) => pushDress(buffers, front.edge, front.frame, storey, front.style)));
  if (!building.district.ownGable) done.forEach((front) => pushDormers(buffers, building, front, { rows: DORMER_ROWS.colombage, cheek: cheekOf(building), budget: style.budget }));
}
