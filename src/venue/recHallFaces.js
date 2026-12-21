import { R, bars, faceBox, spans, steps } from "./recHallKit.js";

// 見 docs/技術規範.md 第 9 節第 177 條「育樂館專屬建模」（北面與西面）。
const SKIN = 0.03;

function band(face, { y, out, joint, jointOut = out + 0.1 }, range) {
  const cuts = steps(range, R.every);
  const panels = spans(cuts).map(([a, b]) => faceBox(face, "recPanel", [a + joint / 2, b - joint / 2], y, [0, out]));
  const joints = cuts.map((s) => faceBox(face, "recWhite", [s - joint / 2, s + joint / 2], [y[0] - 0.05, y[1] + 0.05], [0, jointOut]));
  return [...panels, ...joints];
}

function shop([x0, x1]) {
  const { glass, sign, mullion, bar } = R.north.shop;
  return [
    faceBox("north", "recGlass", [x0, x1], glass, [0, SKIN]),
    ...bars("north", "recFrame", [x0, x1], glass, [SKIN, SKIN + 0.04], mullion, bar),
    faceBox("north", "recFrame", [x0, x1], [glass[1], glass[1] + bar], [0, SKIN + 0.04]),
    faceBox("north", "recRed", [x0, x1], sign, [0, 0.12]),
  ];
}

function grid([x0, x1]) {
  const { y, cols, rows, shutter, bar } = R.north.grid;
  const across = steps([x0, x1], (x1 - x0) / cols);
  const down = steps(y, (y[1] - y[0]) / rows);
  return [
    faceBox("north", "recBeige", [x0 - 0.3, x1 + 0.3], [0, R.north.band.y[0]], [0, 0.02]),
    faceBox("north", "recGlass", [x0, x1], y, [0.02, 0.04]),
    ...across.map((s) => faceBox("north", "recFrame", [s - bar / 2, s + bar / 2], y, [0.04, 0.08])),
    ...down.map((h) => faceBox("north", "recFrame", [x0, x1], [h - bar / 2, h + bar / 2], [0.04, 0.08])),
    faceBox("north", "recOrange", [x0, x1], shutter, [0.02, 0.1]),
  ];
}

function door([x0, x1]) {
  const { y, recess } = R.north.door;
  return [faceBox("north", "recDark", [x0, x1], y, [0, SKIN]), faceBox("north", "recGrille", [x0 + recess, x1 - recess], [y[0], y[1] - 0.15], [SKIN, SKIN + 0.02])];
}

function vent([x0, x1]) {
  const { y, size, gap } = R.north.vent;
  const mid = (x0 + x1) / 2;
  return [-1, 1].map((side) => faceBox("north", "recGrille", [mid + (side * gap) / 2 - size / 2, mid + (side * gap) / 2 + size / 2], y, [0, 0.05]));
}

function stairBlock([x0, x1], rise) {
  const { top, steps: count, out, slab, look } = R.north.stair;
  const [run, lift] = [(x1 - x0) / count, top / count];
  return Array.from({ length: count }, (_, index) => {
    const x = rise > 0 ? x0 + index * run : x1 - (index + 1) * run;
    const tread = (index + 1) * lift;
    return faceBox("north", look, [x, x + run], [Math.max(0, tread - lift - slab), tread], [0, out]);
  });
}

const GROUND_KINDS = Object.freeze({ shop: (item) => shop(item.x), grid: (item) => grid(item.x), door: (item) => door(item.x), vent: (item) => vent(item.x), stair: (item) => stairBlock(item.x, item.rise) });

function northUpper() {
  const { seams, seam, grilles, pipes, pipe } = R.north.upper;
  const [x0, x1] = R.hallRoof.x;
  const wall = -R.hallRoof.z[0];
  const top = R.hallRoof.eave;
  const low = R.north.band.y[1];
  return [
    ...bars("north", "recPanel", [x0, x1], [low, top], [wall, wall + 0.04], seams, seam),
    ...grilles.flatMap(({ x, y }) => [faceBox("north", "recGrille", x, y, [wall, wall + 0.12]), ...steps(y, 0.18).map((h) => faceBox("north", "recDark", x, [h - 0.025, h + 0.025], [wall + 0.12, wall + 0.14]))]),
    ...pipes.map((x) => faceBox("north", "recPanel", [x - pipe / 2, x + pipe / 2], [low, top], [wall + 0.04, wall + 0.04 + pipe])),
  ];
}

export function northPieces() {
  return [...band("north", R.north.band, R.north.band.x), ...R.north.ground.flatMap((item) => GROUND_KINDS[item.kind](item)), ...northUpper()];
}

function westBay([a, b], index) {
  const { dado, glass, sign, doors } = R.west;
  const [s0, s1] = [a + 0.3, b - 0.3];
  const mid = (a + b) / 2;
  const doorway = doors.includes(index) ? [faceBox("west", "recDark", [mid - 0.9, mid + 0.9], [0, 2.6], [SKIN, SKIN + 0.03])] : [];
  return [
    faceBox("west", "recBrick", [s0, s1], [0, dado], [0, 0.05]),
    faceBox("west", "recGlass", [s0, s1], glass, [0, SKIN]),
    ...bars("west", "recFrame", [s0, s1], glass, [SKIN, SKIN + 0.04], R.west.upper.mullion, R.west.upper.bar),
    faceBox("west", "recWhite", [mid - sign.wide / 2, mid + sign.wide / 2], sign.y, [SKIN + 0.04, sign.out + 0.04]),
    ...doorway,
  ];
}

function westEave() {
  const { y, out } = R.west.eave;
  const range = R.west.z;
  const cuts = steps(range, R.every);
  const { radius } = R.west.columns;
  return [
    faceBox("west", "recPanel", range, [y[0], y[0] + 0.1], [0, out]),
    faceBox("west", "recWhite", range, y, [out - 0.18, out]),
    ...cuts.map((s) => faceBox("west", "recWhite", [s - radius, s + radius], [0, y[0]], [R.west.columns.out - radius, R.west.columns.out + radius])),
  ];
}

function westUpperBay([a, b]) {
  const { y, door: [d0, d1], window: { inset, y: wy, every, bar } } = R.west.upper;
  const [w0, w1] = [a + inset[0], b - inset[1]];
  return [
    faceBox("west", "recDark", [a + d0, a + d1], [y[0], y[1] - 0.25], [SKIN, SKIN * 2]),
    faceBox("west", "recGlass", [w0, w1], wy, [SKIN, SKIN * 2]),
    ...bars("west", "recFrame", [w0, w1], wy, [SKIN * 2, SKIN * 2 + 0.04], every, bar),
  ];
}

function westRail() {
  const { rail } = R.west.upper;
  const range = R.west.z;
  return [
    faceBox("west", "recGrille", range, [rail.y[1] - rail.top, rail.y[1]], rail.t),
    ...bars("west", "recGrille", range, rail.y, rail.t, rail.every, rail.post),
  ];
}

export function westPieces() {
  const cuts = steps(R.west.z, R.every);
  const { upper } = R.west;
  return [
    ...spans(cuts).flatMap(westBay),
    ...cuts.map((s) => faceBox("west", "recWhite", [s - 0.25, s + 0.25], [0, R.west.band.y[0]], [0, 0.12])),
    ...band("west", R.west.band, R.west.z),
    faceBox("west", "recPanel", R.west.z, upper.y, [0, SKIN]),
    ...spans(cuts).flatMap(westUpperBay),
    ...bars("west", "recWhite", R.west.z, upper.y, [SKIN, SKIN * 2 + 0.05], R.every, upper.bar),
    ...westRail(),
    ...westEave(),
  ];
}

