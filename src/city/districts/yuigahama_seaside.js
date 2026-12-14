import { CITY } from "../cityConfig.js";
import { hash } from "../planMath.js";
import { pushGableRoof, slateEave } from "./yuigahama_gable.js";
import { SEASIDE_SHOPS } from "./yuigahama_names.js";
import { SHONAN, blockDeck, frameOf, fronts, lotsOf, pickOf, pointOf, pushBoard, pushBox, pushRail, pushSkin, pushSlope, roofTop } from "./yuigahama_parts.js";

const SEA = Object.freeze({
  facing: Object.freeze([0, 1]),
  seaShare: 0.45,
  cafeBoards: 3,
  glass: Object.freeze({ low: 0.15, high: 2.75, out: 0.03, mullion: 0.07, bay: 1.3, most: 8, transom: 2.2 }),
  deck: Object.freeze({ height: 0.35, minLength: 4, radius: 0.2 }),
  deckByKind: Object.freeze({ avenue: 1.4, street: 1.4 }),
  valance: Object.freeze({ width: 1.3, rim: 0.03, proud: 0.012, salt: 951 }),
  wallSign: Object.freeze({ low: 2.86, high: 3.16, width: 1.4, out: 0.05, rim: 0.04, proud: 0.012, salt: 952 }),
  rail: Object.freeze({ base: 0.35, height: 0.9, bar: 0.06, post: 0.07, spacing: 1.5, most: 8 }),
  awning: Object.freeze({ top: 2.95, drop: 0.55, reach: 1.9, stripes: 6, fascia: 0.12 }),
  umbrella: Object.freeze({ pole: 0.06, height: 2.3, radius: 1.1, rise: 0.4, gap: 3.2, most: 2 }),
  board: Object.freeze({ width: 0.52, thick: 0.07, lean: 0.06, gap: 0.62, most: 7, heights: Object.freeze([1.9, 2.25, 2.7]) }),
  flag: Object.freeze({ pole: 0.05, height: 3.4, width: 0.55, cloth: 2.1, t: 0.9 }),
  parapet: Object.freeze({ height: 0.3, thick: 0.22, railHeight: 1.0 }),
  balcony: Object.freeze({ slab: 0.18, depth: 1.25, glass: 0.95, bar: 0.05, inset: 0.3, most: 5 }),
});
const SURF_EAVE = slateEave({ reach: 0.8, roof: SHONAN.steel, edge: SHONAN.white });
const SURF_RISE = 1.4;

const facesSea = (edge) => edge.normal[0] * SEA.facing[0] + edge.normal[1] * SEA.facing[1] > SEA.seaShare;

function frontEdge(building) {
  const [main] = fronts(building);
  return main ?? building.edges.reduce((best, edge) => (edge.length > best.length ? edge : best));
}

function pushGlazing(buffers, edge) {
  const frame = frameOf(edge);
  const { low, high, out, mullion, bay, most, transom } = SEA.glass;
  pushBox(buffers, frame, [0.2, edge.length - 0.2], [low, high], [0, out], SHONAN.glass);
  lotsOf(edge.length, { lot: bay, most }).forEach(([s0]) => pushBox(buffers, frame, [s0, s0 + mullion], [low, high], [0, out * 3], SHONAN.aluminum));
  pushBox(buffers, frame, [0.2, edge.length - 0.2], [transom, transom + mullion], [0, out * 3], SHONAN.aluminum);
  pushBox(buffers, frame, [0.2, edge.length - 0.2], [high, high + mullion], [0, out * 3], SHONAN.aluminum);
}

function pushStripedAwning(buffers, building, frame, length) {
  const { top, drop, reach, stripes, fascia } = SEA.awning;
  const base = pickOf(SHONAN.awnings, hash(building.index, 901));
  lotsOf(length, { lot: length / stripes, most: stripes }).forEach(([s0, s1], index) => {
    const color = index % 2 === 0 ? base : SHONAN.white;
    pushSlope(buffers, frame, [s0, s1], { top, drop, reach }, color);
    pushBox(buffers, frame, [s0, s1], [top - drop - fascia * 2, top - drop], [reach - 0.02, reach], color);
  });
}

const seasideName = (building, salt) => SEASIDE_SHOPS[Math.floor(hash(building.index, salt) * SEASIDE_SHOPS.length) % SEASIDE_SHOPS.length];

function labelValance(buffers, building, frame, length) {
  const { top, drop, reach, fascia } = SEA.awning;
  const { width, rim, proud, salt } = SEA.valance;
  const middle = length / 2;
  const [low, high] = [top - drop - fascia * 2 + rim, top - drop - rim];
  buffers.label?.({ frame, s: [middle - width / 2, middle + width / 2], y: [low, high], t: reach + proud, text: seasideName(building, salt), palette: "white" });
}

function pushWallSign(buffers, building, edge) {
  const { low, high, width, out, rim, proud, salt } = SEA.wallSign;
  if (edge.length < width + rim * 2 || roofTop(building) < high) return;
  const frame = frameOf(edge);
  const middle = edge.length / 2;
  pushBox(buffers, frame, [middle - width / 2, middle + width / 2], [low, high], [0, out], SHONAN.white);
  buffers.label?.({ frame, s: [middle - width / 2 + rim, middle + width / 2 - rim], y: [low + rim, high - rim], t: out + proud, text: seasideName(building, salt), palette: "blue" });
}

function pushUmbrella(buffers, building, [frame, depth], at, salt) {
  const { pole, height, radius, rise } = SEA.umbrella;
  const t = depth / 2;
  const base = SEA.deck.height;
  pushBox(buffers, frame, [at - pole, at + pole], [base, base + height], [t - pole, t + pole], SHONAN.white);
  const color = pickOf(SHONAN.awnings, hash(building.index, salt));
  const apex = pointOf(frame, at, base + height + rise, t);
  const rim = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([ds, dt]) => pointOf(frame, at + ds * radius, base + height, t + dt * radius));
  rim.forEach((corner, index) => pushSkin(buffers, [corner, rim[(index + 1) % 4], apex, apex], color, 0.7));
}

function pushBoards(buffers, building, frame, from, room) {
  const { gap, most, heights } = SEA.board;
  const count = Math.min(most, Math.floor(room / gap));
  for (let index = 0; index < count; index += 1) {
    const height = pickOf(heights, hash(building.index * 7 + index, 911));
    pushBoard(buffers, frame, from + index * gap, { ...SEA.board, base: SEA.deck.height, height }, pickOf(SHONAN.boards, hash(building.index * 5 + index, 912)));
  }
}

function pushFlag(buffers, building, frame, at) {
  const { pole, height, width, cloth, t } = SEA.flag;
  pushBox(buffers, frame, [at, at + pole], [0, height], [t, t + pole], SHONAN.white);
  pushBox(buffers, frame, [at + pole, at + pole + width], [height - cloth, height - 0.1], [t, t + 0.02], pickOf(SHONAN.awnings, hash(building.index, 921)));
}

function pushTerrace(buffers, frame, length, depth) {
  pushBox(buffers, frame, [0, length], [0, SEA.deck.height], [0, depth], SHONAN.deck);
  pushRail(buffers, frame, [0, length], { ...SEA.rail, t: depth }, SHONAN.deck);
  blockDeck(buffers, frame, [0, length], depth, SEA.deck.radius);
}

function pushRoofDeck(buffers, building) {
  const top = roofTop(building);
  const { height, thick, railHeight } = SEA.parapet;
  building.edges.forEach((edge) => {
    const frame = frameOf(edge);
    pushBox(buffers, frame, [0, edge.length], [top, top + height], [-thick, 0.02], SHONAN.white);
    if (facesSea(edge)) pushRail(buffers, frame, [0, edge.length], { ...SEA.rail, base: top + height, height: railHeight - height, t: 0.02 }, SHONAN.aluminum);
  });
}

export function pushBeachCafe(buffers, building) {
  const edge = frontEdge(building);
  pushGlazing(buffers, edge);
  pushRoofDeck(buffers, building);
  if (edge.length < SEA.deck.minLength) return;
  const frame = frameOf(edge);
  pushStripedAwning(buffers, building, frame, edge.length);
  labelValance(buffers, building, frame, edge.length);
  const depth = SEA.deckByKind[edge.kind];
  if (!depth) return;
  pushTerrace(buffers, frame, edge.length, depth);
  const umbrellas = Math.min(SEA.umbrella.most, Math.floor(edge.length / SEA.umbrella.gap) - 1);
  for (let index = 0; index < umbrellas; index += 1) pushUmbrella(buffers, building, [frame, depth], SEA.umbrella.gap * (index + 1), 931 + index);
  pushBoards(buffers, building, frame, edge.length - SEA.cafeBoards * SEA.board.gap - 0.2, SEA.cafeBoards * SEA.board.gap);
}

export function pushSurfShop(buffers, building) {
  pushGableRoof(buffers, building, SURF_RISE, SURF_EAVE);
  const edge = frontEdge(building);
  pushGlazing(buffers, edge);
  pushWallSign(buffers, building, edge);
  const depth = SEA.deckByKind[edge.kind];
  if (edge.length < SEA.deck.minLength || !depth) return;
  const frame = frameOf(edge);
  pushTerrace(buffers, frame, edge.length, depth);
  pushBoards(buffers, building, frame, 0.3, edge.length * 0.55);
  if (edge.length >= SEA.umbrella.gap * 2) pushUmbrella(buffers, building, [frame, depth], edge.length * 0.75, 941);
  if (depth > SEA.flag.t + SEA.flag.pole) pushFlag(buffers, building, frame, edge.length - 0.6);
}

function pushBalconies(buffers, building, edge) {
  const frame = frameOf(edge);
  const { slab, depth, glass, bar, inset, most } = SEA.balcony;
  const span = [inset, edge.length - inset];
  const floors = Math.min(most, building.levels - 1);
  for (let level = 1; level <= floors; level += 1) {
    const floor = level * CITY.levelHeight;
    pushBox(buffers, frame, span, [floor - slab, floor], [0, depth], SHONAN.white);
    pushBox(buffers, frame, span, [floor, floor + glass], [depth - bar, depth - bar / 2], SHONAN.glass);
    pushBox(buffers, frame, span, [floor + glass, floor + glass + bar], [depth - bar, depth], SHONAN.aluminum);
  }
}

export function pushSeaview(buffers, building) {
  building.edges.filter((edge) => facesSea(edge) && edge.length >= SEA.deck.minLength).slice(0, 2).forEach((edge) => pushBalconies(buffers, building, edge));
}
