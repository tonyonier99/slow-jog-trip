// 規則見 docs/技術規範.md 第 9 節第 186 條：四面的開間（橘磚窗下牆、窗、冷氣平台、外凸柱）與頂層外挑量體（數字在 eecsHallConfig.js）。
import { QUALITY } from "../quality.js";
import { EECS, EECS_COLORS } from "./eecsHallConfig.js";
import { block, faceOf, pickOf, quads, rangeOf, shareOf } from "./eecsHallParts.js";

const C = EECS_COLORS;
const S = EECS.storey;
const B = EECS.box;
const W = EECS.window;
const PANES = QUALITY.id === "low" ? 1 : W.panes;
// 東、西入口面離細節格中心太遠，走到門口也不會建，所以跟大樓一起畫（精緻版）。
const ALWAYS = Object.freeze({ fullOnly: true });
const FINE = Object.freeze({ fullOnly: true, fine: true });
const BACK = -EECS.back;
const GLASS = BACK + 0.04;
const lowTone = pickOf(C.low);
const highTone = pickOf(C.high);
const sillOf = (storey) => S.sill + S.rise * storey;

// 從一整排扣掉實牆與入口占的範圍。
const cutRuns = (runs, [g0, g1]) => runs.flatMap(([a, b]) => [[a, Math.min(b, g0)], [Math.max(a, g1), b]].filter(([p, q]) => q - p > 0.05));

// 每扇窗分幾片，相鄰兩片同色併一塊；窗框直條與下框只在精緻版畫。
function paneSet(face, [s0, s1], [y0, y1], tone, seed) {
  if (y1 - y0 < W.least) return [];
  const count = Math.max(1, Math.round(((s1 - s0) * PANES) / EECS.south.bay));
  const step = (s1 - s0) / count;
  return rangeOf(count).map((index) => face.pane([s0 + step * index, s0 + step * (index + 1)], [y0, y1], GLASS, tone(seed + index, y0)));
}

function frameSet(face, [s0, s1], [y0, y1], leaves) {
  if (y1 - y0 < W.least) return [];
  const count = Math.max(1, Math.round(((s1 - s0) * PANES) / EECS.south.bay)) * leaves;
  const step = (s1 - s0) / count;
  const bars = rangeOf(count - 1).map((index) => face.pane([s0 + step * (index + 1) - W.bar / 2, s0 + step * (index + 1) + W.bar / 2], [y0, y1], GLASS + 0.03, C.frame));
  return leaves > 1 ? [...bars, face.pane([s0, s1], [y0, y0 + W.bar], GLASS + 0.03, C.frame)] : bars;
}

function cooler(face, s, storey) {
  const [width, height, deep] = EECS.cooler.size;
  if (shareOf(s, storey + 3) > EECS.cooler.share) return [];
  const y = sillOf(storey) + S.low + S.ledge;
  const from = s + (shareOf(storey, s) - 0.5) * 1.8;
  const span = [from - width / 2, from + width / 2];
  return [...face.fin(span, [y, y + height], [0, deep], C.cooler), ...face.ledge(span, [y, y + height], [0, deep], C.cooler).slice(1), face.pane([from - width * 0.4, from + width * 0.12], [y + 0.07, y + height - 0.07], deep + 0.01, C.grille)];
}

const bayRunsOf = (runs, spec) => rangeOf(spec.bays).flatMap((bay) => cutRuns(cutRuns(runs, [-99, bay * spec.bay]), [(bay + 1) * spec.bay, 999]));

function storeyRow(face, runs, storey, top, { plinth = false, always = false, spec }) {
  const y = sillOf(storey);
  const ledge = y + S.low;
  const [low, high] = [[y, Math.min(ledge, top)], [ledge + S.ledge, Math.min(ledge + S.ledge + S.high, top)]];
  const bayRuns = bayRunsOf(runs, spec);
  const solid = runs.flatMap((run) => [
    ...(plinth ? [] : [face.pane(run, [y - S.orange, y], 0, C.orange), ...face.ledge(run, [y - 0.07, y], [BACK, 0.07], C.ledge).slice(0, 2)]),
    ...(storey ? face.ledge(run, [y - S.orange - S.lintel, y - S.orange], [BACK, S.lintelOut], C.ledge) : []),
    ...(ledge < top - 0.3 ? face.ledge(run, [ledge, ledge + S.ledge], [BACK, S.ledgeOut], C.ledge) : []),
  ]);
  const glass = bayRuns.flatMap((run) => [...paneSet(face, run, low, lowTone, run[0] + storey * 7), ...paneSet(face, run, high, highTone, run[0] + storey * 5)]);
  const fine = bayRuns.flatMap((run) => [...frameSet(face, run, low, W.leaves), ...frameSet(face, run, high, 1)]);
  const units = bayRuns.filter(([a, b]) => b - a > 3).flatMap(([a, b]) => cooler(face, (a + b) / 2, storey));
  return [quads([...solid, ...glass]), quads([...fine, ...units], always ? ALWAYS : FINE)];
}

function columns(face, spec, top, { floors = () => 0, hidden = () => false }) {
  const { width, out } = EECS.column;
  return rangeOf(spec.bays + 1)
    .filter((index) => !hidden(index))
    .flatMap((index) => {
      const s = Math.min(spec.bay * spec.bays - width / 2, Math.max(width / 2, spec.bay * index));
      return face.fin([s - width / 2, s + width / 2], [floors(index), top], [BACK, out], C.column);
    });
}

export function bayWall(side, spec, { top, storeys = S.count, gaps = () => [], ...options }) {
  const face = faceOf(side, spec);
  const length = spec.bays * spec.bay;
  const runsAt = (storey) => gaps(storey).reduce(cutRuns, [[0, length]]);
  const rows = rangeOf(storeys)
    .filter((storey) => storey >= (spec.from ?? 0))
    .flatMap((storey) => storeyRow(face, runsAt(storey), storey, top, { spec, always: options.always, plinth: Boolean(options.plinth) && storey === 0 }));
  const foot = spec.from || options.plinth ? [] : runsAt(0).map((run) => face.box(run, [0, S.sill - S.orange], [BACK, 0.12], C.base));
  return [...rows, ...foot, quads(columns(face, spec, top, options))];
}

// 頂層外挑量體的一面：上下實牆、窗縫、白色直鰭。
function boxFace(side, corner, length, [y0, y1]) {
  const face = faceOf(side, corner);
  const [w0, w1] = B.window;
  const count = Math.round((length - 2 * B.end) / B.pitch);
  const step = (length - 2 * B.end) / count;
  const inner = -B.wall;
  const split = w0 + (w1 - w0) * B.split;
  const open = (index) => [B.end + step * (index + 0.5) - B.open / 2, B.end + step * (index + 0.5) + B.open / 2];
  const edges = [0, ...rangeOf(count).flatMap(open), length];
  const fins = rangeOf(count + 1).flatMap((index) => {
    const span = [edges[index * 2], edges[index * 2 + 1]];
    return index && index < count ? face.fin(span, [B.sill, w1], [inner, B.finOut], C.fin) : [face.pane(span, [w0, w1], 0, C.box)];
  });
  const glass = rangeOf(count).flatMap((index) => [
    face.pane(open(index), [w0, split], inner + 0.04, C.slit),
    face.pane(open(index), [split, w1], inner + 0.04, highTone(index, length)),
  ]);
  const rails = rangeOf(count).map((index) => face.pane(open(index), [split, split + B.bar], inner + 0.07, C.frame));
  return [face.box([0, length], [y0, w0], [inner, 0], C.box), face.box([0, length], [w1, y1], [inner, 0], C.box), quads([...fins, ...glass]), quads(rails, FINE)];
}

function beams(side, spec, reach) {
  const face = faceOf(side, spec);
  const { width, height } = B.beam;
  return [quads(rangeOf(spec.bays + 1).flatMap((index) => face.fin([spec.bay * index - width / 2, spec.bay * index + width / 2], [B.y[0] - height, B.y[0]], [0, reach], C.soffit)), { fullOnly: true })];
}

export function topBox() {
  const [x0, x1] = B.x;
  const [z0, z1] = B.z;
  const { south, east, west } = EECS;
  const slab = [B.y[0], B.y[0] + 0.12];
  const lid = [EECS.top - 0.2, EECS.top + B.roof];
  const rows = [
    [[x0, x1], [south.z, z1]],
    [[east.x, x1], [z0, south.z]],
    [[x0, west.x], [B.west, south.z]],
  ];
  return [
    ...rows.flatMap(([xs, zs]) => [block(xs, slab, zs, C.soffit), block(xs, lid, zs, C.roof)]),
    ...boxFace("south", { x: x0, z: z1 }, x1 - x0, B.y),
    ...boxFace("east", { x: x1, z: z0 }, z1 - z0, B.y),
    ...boxFace("west", { x: x0, z: B.west }, z1 - B.west, B.y),
    block([east.x - 0.4, x1], B.y, [z0, z0 + B.wall], C.box),
    block([x0, west.x + 0.4], B.y, [B.west, B.west + B.wall], C.box),
    ...beams("south", south, z1 - south.z - B.wall),
    ...beams("east", east, x1 - east.x - B.wall),
    ...beams("west", west, west.x - x0 - B.wall),
  ];
}

const parapetOf = (side, spec, [y0, y1]) => faceOf(side, spec).box([0, spec.bays * spec.bay], [y0, y1], [BACK, EECS.court.lip], C.concrete);

export function courtWalls() {
  const K = EECS.court;
  const full = { top: K.top, storeys: S.count + 1 };
  const cap = [K.top, EECS.top + B.roof];
  const wing = { top: K.wingTop, storeys: 2 };
  const wingCap = [K.wingTop, K.wingRoof];
  const { x } = EECS.backEntry;
  const entry = (storey) => [...(storey === 0 ? [[x[0] - K.back.x - 0.1, x[1] - K.back.x]] : []), ...K.hidden.filter((cut) => cut.storey === storey).map(({ x: cut }) => cut.map((at) => at - K.back.x))];
  return [
    ...bayWall("west", K.northEast, full), parapetOf("west", K.northEast, cap),
    ...bayWall("north", K.back, { ...full, gaps: entry, floors: (index) => (index <= 2 ? EECS.backEntry.fascia[1] : 0) }), parapetOf("north", K.back, cap),
    ...bayWall("north", K.upper, full), parapetOf("north", K.upper, cap),
    ...bayWall("east", K.northWest, full), parapetOf("east", K.northWest, cap),
    ...bayWall("north", K.northEnd, full), parapetOf("north", K.northEnd, cap),
    ...bayWall("north", K.wingNorth, wing), parapetOf("north", K.wingNorth, wingCap),
    ...bayWall("east", K.wingEast, wing), parapetOf("east", K.wingEast, wingCap),
  ];
}

export function streetWalls() {
  const { south, east, west, southEntry, southGate, eastEntry, westEntry } = EECS;
  const top = B.y[0];
  const inBay = (index, [from, to]) => index >= from && index <= to;
  const shaft = south.shaft;
  const southGaps = (storey) => [shaft, ...(storey === 0 ? [southEntry.x.map((x) => x - south.x), southGate.x.map((x) => x - south.x)] : [])];
  const zGap = (spec, z) => (storey) => (storey === 0 ? [[z[0] - spec.z, z[1] - spec.z]] : []);
  const shaftBay = Math.round((shaft[0] + shaft[1]) / 2 / south.bay);
  const face = faceOf("south", south);
  const { base } = south;
  const baseRuns = southGaps(0).reduce(cutRuns, [[0, south.bays * south.bay]]);
  return [
    ...bayWall("south", south, { top, plinth: true, gaps: southGaps, hidden: (index) => index === shaftBay, floors: (index) => (inBay(index, south.entry) ? southEntry.canopy[1] : 0) }),
    ...baseRuns.map((run) => face.box(run, base.y, [BACK, base.out], C.base)),
    face.box(shaft, [0, top], [BACK, south.shaftOut], C.concrete),
    ...bayWall("east", east, { top, always: true, gaps: zGap(east, eastEntry.z), floors: (index) => (inBay(index * east.bay + east.z, eastEntry.z) ? eastEntry.canopy[1] : 0) }),
    ...bayWall("west", west, { top, always: true, gaps: zGap(west, westEntry.doors), floors: (index) => (inBay(index * west.bay + west.z, westEntry.doors) ? westEntry.canopy[1] : 0) }),
  ];
}
