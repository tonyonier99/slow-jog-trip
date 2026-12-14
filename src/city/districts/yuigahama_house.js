import { hash } from "../planMath.js";
import { pushGableRoof, slateEave } from "./yuigahama_gable.js";
import { pushBalcony, pushBands, pushCooler, pushPorch, pushWindowKit } from "./yuigahama_home.js";
import { SHONAN, blockDeck, frameOf, fronts, pickOf, pushBoard, pushBox, pushPent, pushRail } from "./yuigahama_parts.js";
import { pushBike, pushFrontYard, pushSideHedge, yardLine } from "./yuigahama_yard.js";

const HOUSE = Object.freeze({
  entry: Object.freeze({ top: 2.5, drop: 0.2, reach: 1.1, width: 1.8, fascia: 0.08, fallback: 0.4 }),
  door: Object.freeze({ width: 0.95, height: 2.05, depth: 0.05 }),
  deck: Object.freeze({ height: 0.42, inset: 0.6, minLength: 5, radius: 0.2 }),
  rail: Object.freeze({ base: 0.42, height: 0.85, bar: 0.06, post: 0.07, spacing: 1.2, most: 6 }),
  board: Object.freeze({ width: 0.5, thick: 0.07, base: 0.42, lean: 0.12, gap: 0.62, count: 3, heights: Object.freeze([1.85, 2.2, 2.6]) }),
  shower: Object.freeze({ pole: 0.06, height: 2.1, head: 0.25, at: 0.5 }),
  bikeShare: 0.4,
  bikeKinds: Object.freeze(["avenue", "street", "lane"]),
  deckByKind: Object.freeze({ avenue: 2.1, street: 2.1 }),
  minYard: 4.5,
});
const ROOF = Object.freeze({ house: 1.9, surf: 1.5, hiraya: 1.7 });
const HOUSE_EAVE = slateEave({ reach: 0.7, overhang: 0.5 });
const SURF_EAVE = slateEave({ reach: 0.75, roof: SHONAN.steel, edge: SHONAN.white });
const ENTRY_COLORS = Object.freeze({ roof: SHONAN.slate, edge: SHONAN.fascia });

const longest = (building) => building.edges.reduce((best, edge) => (edge.length > best.length ? edge : best));
const sunnyEdge = (building) => building.edges.filter((edge) => edge.length >= HOUSE.minYard).sort((p, q) => q.normal[1] - p.normal[1])[0];

function pushEntry(buffers, edge, wanted) {
  const { top, drop, reach, width, fascia } = HOUSE.entry;
  if (edge.length < width) return;
  const frame = frameOf(edge);
  const at = Math.min(Math.max(wanted, 0), edge.length - width);
  pushPorch(buffers, frame, at);
  pushPent(buffers, frame, [at, at + width], { top, drop, reach, fascia }, ENTRY_COLORS);
  const { width: doorWidth, height, depth } = HOUSE.door;
  const doorAt = at + (width - doorWidth) / 2;
  pushBox(buffers, frame, [doorAt, doorAt + doorWidth], [0.3, height + 0.3], [0, depth], SHONAN.wood);
}

function pushFacade(buffers, building, main) {
  const [, second] = fronts(building);
  pushBands(buffers, building);
  pushWindowKit(buffers, building, [main, second ?? longest(building)].filter((edge, index, list) => list.indexOf(edge) === index));
  pushCooler(buffers, building);
}

export function pushHouse(buffers, building, { hiraya }) {
  pushGableRoof(buffers, building, hiraya ? ROOF.hiraya : ROOF.house, HOUSE_EAVE);
  const [main] = fronts(building);
  const face = main ?? longest(building);
  pushFacade(buffers, building, face);
  const sunny = sunnyEdge(building);
  if (sunny) pushBalcony(buffers, building, sunny);
  pushSideHedge(buffers, building);
  if (!main) return;
  const yard = main.length >= HOUSE.minYard && yardLine(main) !== null;
  const gateFrom = yard ? pushFrontYard(buffers, building, main) : HOUSE.entry.fallback;
  pushEntry(buffers, main, gateFrom - 0.25);
  if (!yard && HOUSE.bikeKinds.includes(main.kind) && hash(building.index, 761) < HOUSE.bikeShare) pushBike(buffers, frameOf(main), 0.2, 0.3, pickOf(SHONAN.bikes, hash(building.index, 762)));
}

function pushDeck(buffers, building, edge) {
  const frame = frameOf(edge);
  const { height, inset } = HOUSE.deck;
  const depth = HOUSE.deckByKind[edge.kind];
  const span = [inset, edge.length - inset];
  pushBox(buffers, frame, span, [0, height], [0, depth], SHONAN.deck);
  pushRail(buffers, frame, span, { ...HOUSE.rail, t: depth }, SHONAN.deck);
  blockDeck(buffers, frame, span, depth, HOUSE.deck.radius);
  const { gap, count, heights } = HOUSE.board;
  for (let index = 0; index < count; index += 1) {
    const at = inset + 0.3 + index * gap;
    pushBoard(buffers, frame, at, { ...HOUSE.board, height: pickOf(heights, hash(building.index * 5 + index, 721)) }, pickOf(SHONAN.boards, hash(building.index * 3 + index, 722)));
  }
  const { pole, height: showerHeight, head } = HOUSE.shower;
  const showerAt = edge.length - inset - HOUSE.shower.at;
  pushBox(buffers, frame, [showerAt, showerAt + pole], [height, height + showerHeight], [0.1, 0.1 + pole], SHONAN.aluminum);
  pushBox(buffers, frame, [showerAt - head, showerAt + pole], [height + showerHeight - pole, height + showerHeight], [0.1, 0.1 + head], SHONAN.aluminum);
}

export function pushSurfHouse(buffers, building) {
  pushGableRoof(buffers, building, ROOF.surf, SURF_EAVE);
  const [main] = fronts(building);
  const deckEdge = main ?? longest(building);
  pushFacade(buffers, building, deckEdge);
  if (deckEdge.length >= HOUSE.deck.minLength && HOUSE.deckByKind[deckEdge.kind]) pushDeck(buffers, building, deckEdge);
  else pushEntry(buffers, deckEdge, HOUSE.entry.fallback);
  const sunny = sunnyEdge(building);
  if (sunny && sunny !== deckEdge) pushBalcony(buffers, building, sunny);
  pushSideHedge(buffers, building);
}
