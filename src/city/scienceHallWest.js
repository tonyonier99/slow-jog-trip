// 見 docs/技術規範.md 第 9 節第 183 條「第二輪：西面」：外凸箱形窗三排、斜底騎樓、肋柱、半地下、花台。
import { SCIENCE_BAND as B, SCIENCE_COLORS as C, SCIENCE_LEVELS as L, SCIENCE_PLANTER as P, SCIENCE_WEST as W } from "./scienceHallConfig.js";
import { block, coolerBox, quad, range } from "./scienceHallFaces.js";

const STEP = (W.ribs[1] - W.ribs[0]) / W.bays;
const ribAt = (index) => W.ribs[0] + STEP * index;

function boxStarts(row, length) {
  const { perBay, open, shift, edge } = W.boxes;
  const pitch = STEP / perBay;
  return range(W.bays * perBay).map((index) => ribAt(0) + pitch * index + (pitch - open) / 2 + shift[row]).filter((s) => s > edge / 2 && s + open < length - edge / 2);
}

function boxWindow(face, s0, y) {
  const { height, open, blade, out, back, lip, under } = W.boxes;
  const s1 = s0 + open;
  const [low, high] = [y, y + height];
  const mid = (s0 + s1) / 2;
  const wedge = [[s0 - blade, low - lip, out], [s1 + blade, low - lip, out], [s1 + blade, low - under, W.upper], [s0 - blade, low - under, W.upper]];
  const cheek = (s, sign) => quad(face, [[s, low, W.upper], [s, low, out], [s, low - lip, out], [s, low - under, W.upper]], [sign, 0, 0], C.concrete);
  return [
    ...block(face, [s0, s1], [low, high], [0, back], C.glassDeep, "f"),
    ...block(face, [mid - B.frame.width / 2, mid + B.frame.width / 2], [low, high], [0, back + B.frame.out], C.unitFan, "f"),
    ...block(face, [s0 - blade, s0], [low, high], [back, out], C.rib, "fl"),
    ...block(face, [s1, s1 + blade], [low, high], [back, out], C.rib, "fr"),
    ...block(face, [s1, s0], [low, high], [back, out], C.reveal, "lr"),
    ...block(face, [s0 - blade, s1 + blade], [low - lip, low], [back, out], C.rib, "fu"),
    quad(face, wedge, [0, -(out - W.upper), under - lip], C.underside),
    cheek(s0 - blade, -1),
    cheek(s1 + blade, 1),
  ];
}

function rowWall(face, row) {
  const { rows, height, open } = W.boxes;
  const [low, high] = [rows[row], rows[row] + height];
  const starts = boxStarts(row, face.length);
  const gaps = [0, ...starts.map((s) => s + open)].map((s, index) => [s, starts[index] ?? face.length]);
  const top = rows[row + 1] ?? L.roof;
  return [
    ...gaps.flatMap((gap) => block(face, gap, [low, high], [0, W.upper], C.white, "f")),
    ...block(face, [0, face.length], [high, top], [0, W.upper], C.white, "fd"),
    ...starts.flatMap((s) => boxWindow(face, s, low)),
  ];
}

function hungUnits(face) {
  const { size: [width, height], out, at } = W.hung;
  const slots = W.boxes.rows.flatMap((y, row) => boxStarts(row, face.length).map((s) => [s, y]));
  const spec = { size: [width, height, out[1] - out[0]], fan: 0.3 };
  return at.filter((index) => slots[index]).flatMap((index) => coolerBox(face, slots[index][0] + 0.12, slots[index][1] + W.boxes.height - height, out[0], spec));
}

const upperWall = (face) => [
  ...W.boxes.rows.flatMap((_, row) => rowWall(face, row)),
  ...block(face, [0, face.length], [W.floor, W.boxes.rows[0]], [0, W.upper], C.white, "fd"),
  ...block(face, [0, face.length], [W.floor, L.roof], [0, W.upper], C.rib, "lr"),
  ...block(face, [0, face.length], [L.roof - L.coping, L.roof + 0.02], [0, W.upper + 0.1], C.coping, "flru"),
];

function mainBay(face, s0, s1) {
  const { head, sill, lip, window, back } = W.main;
  const front = W.rib.out - 0.1;
  const turn = s0 + (s1 - s0) * window;
  return [
    ...block(face, [s0, turn], [sill, head], [0, back], C.glassDeep, "f"),
    ...block(face, [(s0 + turn) / 2 - 0.04, (s0 + turn) / 2 + 0.04], [sill, head], [0, back + B.frame.out], C.unitFan, "f"),
    quad(face, [[turn, sill, back], [s1, sill, front], [s1, head, front], [turn, head, back]], [-(front - back), 0, s1 - turn], C.cream),
    quad(face, [[s0, sill, back], [turn, sill, back], [s1, lip, front], [s0, lip, front]], [0, front - back, sill - lip], C.cream),
    quad(face, [[turn, sill, back], [s1, sill, front], [s1, lip, front]].concat([[s1, lip, front]]), [-(front - back), 0.4, s1 - turn], C.creamShade),
    ...block(face, [s0, s1], [head, W.floor], [0, front], C.creamShade, "fd"),
  ];
}

function groundBay(face, s0, s1) {
  const { maroon, beam, out } = W.strip;
  const turn = s0 + (s1 - s0) * W.main.window;
  return [
    ...block(face, [s0, s1], [maroon[1], W.main.lip], [0, W.rib.out - 0.1], C.cream, "fd"),
    ...block(face, [s0, s1], maroon, [0, out - 0.25], C.maroon, "f"),
    ...block(face, [s0, s1], beam, [0, out], C.creamShade, "fud"),
    ...block(face, [s0, turn], [0, beam[0]], [0, W.main.back], C.glassDeep, "f"),
    quad(face, [[turn, 0, W.main.back], [s1, 0, out], [s1, beam[0], out], [turn, beam[0], W.main.back]], [-(out - W.main.back), 0, s1 - turn], C.creamShade),
  ];
}

function lowerWall(face) {
  const half = W.rib.width / 2;
  const bays = range(W.bays).map((index) => [ribAt(index) + half, ribAt(index + 1) - half]);
  return [
    ...range(W.bays + 1).flatMap((index) => block(face, [ribAt(index) - half, ribAt(index) + half], [0, W.floor], [0, W.rib.out], C.concrete, "flr")),
    ...block(face, [0, face.length], [0, W.floor], [0, W.upper], C.white, "lr"),
    ...bays.flatMap(([s0, s1]) => [...mainBay(face, s0, s1), ...groundBay(face, s0, s1)]),
  ];
}

function groundUnits(face) {
  const { size: [width, height], out, y, at } = W.ground;
  return at.flatMap((s) => coolerBox(face, s, y, out[0], { size: [width, height, out[1] - out[0]], fan: 0.5 }));
}

const tallPipes = (face) => W.pipes.at.flatMap((s) => block(face, [s, s + W.pipes.size], [0, L.roof + 0.6], W.pipes.out, C.pipe, "flr"));

function planter(face) {
  const { out: [t0, t1], span: [s0, s1], height, back } = P;
  return [
    ...block(face, [s0, s1], [0, height], [t0, t1], C.planter, "flr"),
    ...block(face, [s0, s1], [0, height], [t1 - back, t1], C.planter, "u"),
    ...block(face, [s0 + back, s1 - back], [0, height - 0.06], [t0, t1 - back], C.shrub, "u"),
    quad(face, [[s0, 0, t0], [s1, 0, t0], [s1, height, t0], [s0, height, t0]], [0, 0, -1], C.planter),
  ];
}

export const westQuads = (face) => [...upperWall(face), ...hungUnits(face), ...lowerWall(face), ...groundUnits(face), ...tallPipes(face), ...planter(face)];
