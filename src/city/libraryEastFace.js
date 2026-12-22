// 規則見 docs/技術規範.md 第 9 節第 180 條「東面第三輪」：亮面玻璃帷幕、階梯狀紅磚、內凹玻璃縫、屋頂機房（數字在 libraryEastConfig.js）；門廊與門前在 libraryEastPorch.js。
import { LIB_EAST, LIB_EAST_COLORS } from "./libraryEastConfig.js";
import { libraryPorchModels } from "./libraryEastPorch.js";
import { box, colsFor, flatQuads, pair, quads } from "./libraryEastParts.js";

const E = LIB_EAST;
const C = LIB_EAST_COLORS;
const face = (from, to) => pair(E.face + from, E.face + to);
const pickOf = (tones) => (a, b) => tones[Math.floor(Math.abs(Math.sin(a * 12.9898 + b * 78.233 + E.pane.seed) * 43758.5453) % 1 * tones.length)];
const skyOf = pickOf(C.sky);
const roomOf = pickOf(C.room);
const flat = ([s0, s1], [y0, y1], t, color) => ({ points: [[s0, y0, t], [s1, y0, t], [s1, y1, t], [s0, y1, t]], color });

function paneRow([s0, s1], y, storey) {
  const count = colsFor([s0, s1], E.pane.pitch);
  const step = (s1 - s0) / count;
  const at = (index) => s0 + step * index;
  const t = E.face + E.proud.glass;
  const panes = Array.from({ length: count }, (_, index) => flat([at(index), at(index + 1)], y, t, skyOf(index, storey)));
  const half = E.pane.bar / 2;
  const bars = Array.from({ length: count + 1 }, (_, index) => flat([at(index) - half, at(index) + half], y, E.face + E.proud.mullion, C.mullion));
  return flatQuads([...panes, ...bars]);
}

const brickInner = (wing, storey) => {
  const patch = E.brick.find(({ span, y }) => y[0] === E.ribbons[storey].beige[0] && span[0] >= wing[0] && span[1] <= wing[1]);
  return patch ? patch.span : null;
};

function glassSpan(wing, storey) {
  const brick = storey === 0 ? brickInner(wing, 0) : E.brick.find(({ y, span }) => storey === 1 && y[0] === 11.0 && span[0] >= wing[0] && span[1] <= wing[1])?.span;
  if (!brick) return wing;
  return wing[1] - brick[1] > brick[0] - wing[0] ? pair(brick[1], wing[1]) : pair(wing[0], brick[0]);
}

const wingBody = (wing) => [
  box(wing, pair(0, E.bodyTop), pair(0, E.face), C.base),
  box(wing, pair(E.bodyTop, E.top), pair(E.depth, E.face), C.beige),
  box(wing, pair(0, E.base.top), face(0, E.proud.glass), C.base),
  box(wing, pair(E.base.top - E.base.lip, E.base.top), face(0, E.proud.beige), C.baseShade),
];

const wingRibbons = (wing) => E.ribbons.flatMap(({ glass, beige }, storey) => [
  box(wing, beige, face(0, E.proud.beige), C.beige),
  paneRow(glassSpan(wing, storey), glass, storey),
]);

const wingParapet = (wing) => [
  box(wing, E.parapet.y, face(0, E.proud.beige), C.beige),
  box(wing, pair(E.top, E.top + E.parapet.cap), face(-0.4, E.parapet.reach), C.beigeEdge),
];

function windowPanes([s0, s1], [y0, y1], row) {
  const { transom, bar, back } = E.window;
  const [split, mid, t] = [y0 + (y1 - y0) * transom, (s0 + s1) / 2, E.face + E.proud.glass + back];
  const tone = roomOf(s0, row);
  const line = t + bar;
  return [
    flat([s0, s1], [y0, split], t, tone),
    flat([s0, s1], [split, y1], t, C.transomGlass),
    flat([s0, s1], [split - bar / 2, split + bar / 2], line, C.frame),
    flat([mid - bar / 2, mid + bar / 2], [y0, split], line, C.frame),
    flat([s0, s1], [y0, y0 + bar], line, C.frame),
  ];
}

function brickPatch({ span, y, win }, row) {
  const { pitch, pier, sill } = E.window;
  const count = colsFor(span, pitch);
  const step = (span[1] - span[0]) / count;
  const reach = face(0, E.proud.brick);
  const openings = Array.from({ length: count }, (_, index) => pair(span[0] + step * index + pier / 2, span[0] + step * (index + 1) - pier / 2));
  const edges = [span[0], ...openings.flat(), span[1]];
  const piers = Array.from({ length: count + 1 }, (_, index) => box(pair(edges[index * 2], edges[index * 2 + 1]), win, reach, C.brick));
  return [
    box(span, pair(y[0], win[0]), reach, C.brick),
    box(span, pair(win[1], y[1]), reach, C.brick),
    ...piers,
    ...openings.map((opening) => box(opening, pair(win[0], win[0] + sill.height), face(0, E.proud.brick + sill.reach), C.brick)),
    flatQuads(openings.flatMap((opening) => windowPanes(opening, win, row))),
  ];
}

const mixOf = ([a, b], share) => a + (b - a) * share;

function glassNet([p, q], [y0, y1], cols, rows, tone) {
  const { bar } = E.gap;
  const at = (share, y, lift) => [mixOf([p[0], q[0]], share), y, mixOf([p[1], q[1]], share) + lift];
  const strip = (a, b, low, high, color, lift) => ({ points: [at(a, low, lift), at(b, low, lift), at(b, high, lift), at(a, high, lift)], color });
  const thin = bar / Math.hypot(q[0] - p[0], q[1] - p[1]);
  const uprights = Array.from({ length: cols + 1 }, (_, col) => strip(Math.max(0, col / cols - thin / 2), Math.min(1, col / cols + thin / 2), y0, y1, C.mullion, bar));
  const levels = Array.from({ length: rows + 1 }, (_, row) => mixOf([y0, y1], row / rows));
  const beams = levels.map((y) => strip(0, 1, y - bar / 2, y + bar / 2, C.mullion, bar));
  return quads([strip(0, 1, y0, y1, tone, 0), ...uprights, ...beams]);
}

function gap() {
  const { s, back, t, top, cols, sideCols, rows } = E.gap;
  return [
    glassNet([[back[0], t], [back[1], t]], [0, top], cols, rows, C.sky[1]),
    glassNet([[back[1], t], [s[1], E.face]], [0, E.top], sideCols, rows, C.sideGlass),
  ];
}

function roofBox(span) {
  const { t, height, slats, slat, reach } = E.roofBox;
  const step = height / slats;
  const lines = Array.from({ length: slats }, (_, index) => box(span, pair(E.top + step * index, E.top + step * index + slat), pair(t[1], t[1] + reach), C.louver));
  return [box(span, pair(E.top, E.top + height), t, C.louverShade), ...lines, box(span, pair(E.top + height, E.top + height + reach), pair(t[0], t[1] + reach * 2), C.louver)];
}

function shutter() {
  const { s, top, ribs, frame } = E.shutter;
  const t = E.face + E.proud.glass;
  const step = top / ribs;
  const slats = Array.from({ length: ribs }, (_, index) => box(s, pair(step * index, step * (index + 1) - 0.05), pair(t, t + 0.06), C.shutter));
  const jambs = [pair(s[0] - frame, s[0]), pair(s[1], s[1] + frame)].map((span) => box(span, pair(0, top + frame), pair(t, t + 0.12), C.baseShade));
  return [...slats, ...jambs, box(s, pair(top, top + frame), pair(t, t + 0.12), C.baseShade)];
}

export function libraryEastModels() {
  const { stack, sign } = E;
  return [
    ...E.wings.flatMap((wing) => [...wingBody(wing), ...wingRibbons(wing), ...wingParapet(wing)]),
    ...E.brick.flatMap(brickPatch),
    ...gap(),
    ...E.roofBoxes.flatMap(roofBox),
    box(stack.s, pair(E.top, E.top + stack.height), stack.t, C.louverShade),
    ...shutter(),
    box(sign.s, sign.y, face(E.proud.glass, E.proud.beige), C.sign),
    ...libraryPorchModels(),
  ];
}
