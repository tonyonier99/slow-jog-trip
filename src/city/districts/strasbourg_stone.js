import { CITY } from "../cityConfig.js";
import { frameOf, pushBox } from "../detailBuffers.js";
import { baysOf, windowRect } from "../facadeLayout.js";
import { hash } from "../planMath.js";
import { PALETTE, budgetOf, frontsOf, pickOf, pushPlate, pushQuad, storeyFloor } from "./strasbourg_parts.js";
import { cheekOf, pushDormers } from "./strasbourg_roof.js";
import { pushErker } from "./strasbourg_erker.js";
import { pushHangingSign, pushShopfront } from "./strasbourg_shop.js";
import { pushTerrace } from "./strasbourg_terrace.js";

const STONE = Object.freeze({
  minEdge: 2.6,
  plinth: Object.freeze({ height: 0.55, out: 0.07 }),
  quoin: Object.freeze({ width: 0.55, out: 0.08 }),
  course: Object.freeze({ low: 0.12, high: 0.06, out: 0.12 }),
  cornice: Object.freeze({ height: 0.34, out: 0.38, step: 0.16, stepOut: 0.18 }),
  rustic: Object.freeze({ every: 0.55, height: 0.05, out: 0.05 }),
  arch: Object.freeze({ pier: 0.2, pierOut: 0.24, spring: 1.95, crown: 2.5, top: 3.0, out: 0.18, segments: 4, key: 0.16, keyOut: 0.26 }),
  lintel: Object.freeze({ gap: 0.04, height: 0.22, wing: 0.1, out: 0.09, cap: 0.08, capWing: 0.18, capOut: 0.16 }),
  jamb: Object.freeze({ width: 0.12, out: 0.07 }),
  balcony: Object.freeze({ depth: 0.75, slab: 0.16, rail: 1.0, bar: 0.035, gap: 0.24, band: 0.16, wall: 0.14 }),
  planter: Object.freeze({ depth: 0.24, height: 0.2, bloom: 0.22, from: 0.18, drop: 0.08 }),
  budget: Object.freeze({ structure: 480, total: 790 }),
  cost: Object.freeze({ lines: 50, course: 10, pier: 10, arch: 26, rustic: 40, window: 24, planter: 30, erker: 26, erkerStorey: 12, balcony: 22, bar: 2 }),
});

function pushArches(buffers, edge, frame, tint) {
  const { pier, pierOut, spring, crown, top, out, segments, key, keyOut } = STONE.arch;
  const bays = baysOf(edge.length);
  for (let index = 0; index <= bays.count; index += 1) {
    const at = index * bays.width;
    pushBox(buffers, frame, [Math.max(0, at - pier), Math.min(edge.length, at + pier)], [STONE.plinth.height, top], [0, pierOut], tint);
  }
  for (let index = 0; index < bays.count; index += 1) {
    const [from, to] = [index * bays.width + pier, (index + 1) * bays.width - pier];
    const curve = Array.from({ length: segments + 1 }, (_, step) => {
      const share = step / segments;
      return [from + (to - from) * share, spring + (crown - spring) * (1 - (2 * share - 1) ** 2)];
    });
    curve.slice(1).forEach(([s, y], step) => {
      const [ps, py] = curve[step];
      pushQuad(buffers, frame, [[ps, py, out], [s, y, out], [s, top, out], [ps, top, out]], [0, 0, 1], tint);
      pushQuad(buffers, frame, [[ps, py, 0], [s, y, 0], [s, y, out], [ps, py, out]], [0, -1, 0], tint);
    });
    const middle = (from + to) / 2;
    pushBox(buffers, frame, [middle - key, middle + key], [crown - key, top], [0, keyOut], PALETTE.sandstoneDark);
  }
}

function pushRustication(buffers, edge, frame, tint) {
  const { every, height, out } = STONE.rustic;
  for (let y = STONE.plinth.height + every; y < CITY.levelHeight - every / 2; y += every) pushBox(buffers, frame, [0, edge.length], [y, y + height], [0, out], tint);
}

function pushFrameLines(buffers, building, { edge, frame }, { kit, budget }) {
  const { plinth, quoin, course, cornice } = STONE;
  const top = storeyFloor(building.levels);
  pushBox(buffers, frame, [0, edge.length], [0, plinth.height], [0, plinth.out], PALETTE.sandstoneDark);
  [[0, quoin.width], [edge.length - quoin.width, edge.length]].forEach((span) => pushBox(buffers, frame, span, [plinth.height, top], [0, quoin.out], kit.trim));
  const courses = kit.everyCourse ? building.levels - 1 : 1;
  for (let storey = 1; storey <= courses; storey += 1) pushBox(buffers, frame, [0, edge.length], [storeyFloor(storey) - course.low, storeyFloor(storey) + course.high], [0, course.out], kit.trim);
  pushBox(buffers, frame, [-cornice.out, edge.length + cornice.out], [top - cornice.height, top], [0, cornice.out], kit.trim);
  pushBox(buffers, frame, [0, edge.length], [top - cornice.height - cornice.step, top - cornice.height], [0, cornice.stepOut], kit.trim);
  const bays = baysOf(edge.length).count;
  if (edge.shop && kit.arches && budget.fits((bays + 1) * STONE.cost.pier + bays * STONE.cost.arch)) {
    pushArches(buffers, edge, frame, kit.trim);
    return true;
  }
  if (kit.rustic && budget.fits(STONE.cost.rustic)) pushRustication(buffers, edge, frame, kit.trim);
  return false;
}

function pushSurround(buffers, frame, rect, { storey, kit, shutters }) {
  const { gap, height, wing, out, cap, capWing, capOut } = STONE.lintel;
  pushBox(buffers, frame, [rect.left - wing, rect.right + wing], [rect.high + gap, rect.high + gap + height], [0, out], kit.trim);
  if (storey === 1 && kit.pediment) pushBox(buffers, frame, [rect.left - capWing, rect.right + capWing], [rect.high + gap + height, rect.high + gap + height + cap], [0, capOut], kit.trim);
  if (shutters) return;
  pushPlate(buffers, frame, [rect.left - STONE.jamb.width, rect.left], [rect.low, rect.high + gap], STONE.jamb.out, kit.trim);
  pushPlate(buffers, frame, [rect.right, rect.right + STONE.jamb.width], [rect.low, rect.high + gap], STONE.jamb.out, kit.trim);
}

function pushPlanter(buffers, frame, rect, roll) {
  const { depth, height, bloom, from, drop } = STONE.planter;
  const base = rect.low - drop - height;
  pushBox(buffers, frame, [rect.left, rect.right], [base, base + height], [from, from + depth], PALETTE.planter);
  pushBox(buffers, frame, [rect.left - 0.06, rect.right + 0.06], [base + height * 0.5, base + height + bloom * 0.4], [from + 0.03, from + depth + 0.08], PALETTE.leaf);
  pushBox(buffers, frame, [rect.left - 0.04, rect.right + 0.04], [base + height, base + height + bloom], [from + 0.02, from + depth + 0.04], pickOf(PALETTE.flowers, roll));
}

function pushWindows(buffers, building, { edge, edgeIndex, frame }, { kit, budget }) {
  const bays = baysOf(edge.length);
  const shutters = hash(building.index, 34) < { ...CITY.detail, ...building.district.detail }.shutter;
  for (let storey = 1; storey < building.levels; storey += 1) {
    for (let bay = 0; bay < bays.count; bay += 1) {
      const rect = windowRect(bay, storey, bays, building.opening);
      if (budget.fits(STONE.cost.window)) pushSurround(buffers, frame, rect, { storey, kit, shutters });
      const roll = hash(building.index * 31 + bay + edgeIndex * 7, storey + 340);
      if (storey <= kit.flowerStoreys && roll < kit.flowers && budget.fits(STONE.cost.planter)) pushPlanter(buffers, frame, rect, roll / kit.flowers);
    }
  }
}

function pushBalcony(buffers, building, { edge, frame }, kit) {
  const { depth, slab, rail, bar, gap, band, wall } = STONE.balcony;
  const bays = baysOf(edge.length);
  if (bays.count < 1) return;
  const inner = bays.count >= 3 ? [bays.width, edge.length - bays.width] : [0.2, edge.length - 0.2];
  const floor = storeyFloor(kit.balconyStorey);
  pushBox(buffers, frame, inner, [floor - slab, floor], [0, depth], kit.trim);
  if (kit.balcony === "stone") {
    pushBox(buffers, frame, inner, [floor, floor + rail], [depth - wall, depth], kit.trim);
    return;
  }
  pushBox(buffers, frame, inner, [floor + rail - bar, floor + rail], [depth - bar * 2, depth], PALETTE.iron);
  pushPlate(buffers, frame, inner, [floor + band, floor + band * 2], depth - bar, PALETTE.iron);
  for (let at = inner[0]; at <= inner[1]; at += gap) pushPlate(buffers, frame, [at, at + bar], [floor, floor + rail], depth - bar, PALETTE.iron);
}

function linesCost(building, kit) {
  return STONE.cost.lines + (kit.everyCourse ? building.levels - 1 : 1) * STONE.cost.course;
}

function pushFeature(buffers, building, main, { kit, budget }) {
  const roll = hash(building.index, 350);
  const { erker, erkerStorey, balcony, bar } = STONE.cost;
  if (roll < kit.erkerShare) {
    if (budget.fits(erker + building.levels * erkerStorey)) pushErker(buffers, building, main, roll);
    return;
  }
  const wantsBalcony = kit.balcony && roll < kit.erkerShare + kit.balconyShare && building.levels > kit.balconyStorey;
  if (wantsBalcony && budget.fits(balcony + (main.edge.length / STONE.balcony.gap) * bar)) pushBalcony(buffers, building, main, kit);
}

export function pushStone(buffers, building, kit) {
  const structure = budgetOf(buffers, STONE.budget.structure);
  const budget = budgetOf(buffers, STONE.budget.total);
  const fronts = frontsOf(building, STONE.minEdge).map((front) => ({ ...front, frame: frameOf(front.edge) }));
  const done = fronts.reduce((list, front) => {
    if (!structure.fits(linesCost(building, kit))) return list;
    return [...list, { ...front, arched: pushFrameLines(buffers, building, front, { kit, budget: structure }) }];
  }, []);
  if (done.length === 0) return;
  done.filter((front) => front.edge.shop).forEach((front) => {
    const seed = building.index * 53 + front.edgeIndex * 7;
    pushShopfront(buffers, front.frame, front.edge, { seed, arched: front.arched, budget });
    if (kit.hangingSigns) pushHangingSign(buffers, front.frame, front.edge, { seed, budget });
    if (building.district.calm) pushTerrace(buffers, front.frame, front.edge, { seed, budget });
  });
  pushFeature(buffers, building, done[0], { kit, budget });
  done.forEach((front) => pushDormers(buffers, building, front, { rows: kit.rows, cheek: cheekOf(building), budget }));
  done.forEach((front) => pushWindows(buffers, building, front, { kit, budget }));
}
