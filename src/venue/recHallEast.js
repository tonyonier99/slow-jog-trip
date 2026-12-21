import { beam, box } from "../city/landmarkParts.js";
import { R, bars, faceBox, spans, steps } from "./recHallKit.js";

// 見 docs/技術規範.md 第 9 節第 177 條「育樂館專屬建模」（東面、東側樓梯、南段、高窗）。
const [WIDE, DEEP] = R.size;
const SKIN = 0.03;

function eastBay([a, b]) {
  const { recess, ground, windows } = R.east;
  const wall = -recess;
  const mid = (a + b) / 2;
  const half = (b - a) / 2 - R.east.column / 2 - 0.2;
  return [
    faceBox("east", "recGlass", [mid - half, mid + half], [0.3, 3.0], [wall, wall + SKIN]),
    ...bars("east", "recGreen", [mid - half, mid + half], [0.3, 3.0], [wall + SKIN, wall + SKIN + 0.05], ground.door, 0.09),
    faceBox("east", "recGreen", [mid - half, mid + half], [3.0, 3.12], [wall, wall + 0.08]),
    ...steps([a + 1.2, b - 1.2], 1.8).map((s) => faceBox("east", "recDark", [s - windows.wide / 2, s + windows.wide / 2], windows.y, [wall, wall + SKIN])),
    faceBox("east", "recGreen", [a + R.east.column / 2, b - R.east.column / 2], R.east.rail.y, [-0.1, -0.04]),
    ...bars("east", "recGreen", [a + R.east.column / 2, b - R.east.column / 2], R.east.rail.y, [-0.12, -0.02], 1.2, R.east.rail.post),
  ];
}

export function eastPieces() {
  const { recess, slab, fascia, column } = R.east;
  const cuts = steps(R.east.z, R.every);
  return [
    ...spans(cuts).flatMap(eastBay),
    faceBox("east", R.east.white, R.east.z, slab.y, [-recess, 0]),
    faceBox("east", "recPanel", R.east.z, fascia.y, [-recess, fascia.out]),
    ...cuts.map((s) => faceBox("east", R.east.white, [s - column / 2, s + column / 2], [0, fascia.y[0]], [-column, 0])),
  ];
}

function flight({ x: [x0, x1], z: [z0, z1], top, steps: count, stringer, rail }) {
  const run = (z1 - z0) / count;
  const treads = Array.from({ length: count }, (_, index) => box("recConcrete", [x1 - x0, 0.07, run + 0.04], [(x0 + x1) / 2, ((index + 1) * top) / count - 0.07, z0 + (index + 0.5) * run]));
  const side = (x, look, lift, size) => beam(look, [x, lift, z0], [x, top + lift, z1], size);
  return [...treads, ...[x0, x1].map((x) => side(x, "recConcrete", -stringer / 2, [0.2, stringer])), ...[x0, x1].map((x) => side(x, "recWhite", rail, [0.06, 0.06]))];
}

export function stairPieces() {
  const { x: [, x1], top, landing, rail } = R.stair;
  return [
    ...flight(R.stair),
    ...flight(R.westStair),
    box("recConcrete", [x1 - WIDE, 0.25, landing[1] - landing[0]], [(WIDE + x1) / 2, top - 0.25, (landing[0] + landing[1]) / 2]),
    box("recWhite", [0.06, rail, landing[1] - landing[0]], [x1, top, (landing[0] + landing[1]) / 2]),
    box("recConcrete", [0.4, top - 0.25, 0.4], [x1 - 0.3, 0, landing[1] - 0.3]),
  ];
}

function southWestLevel(level) {
  const { z, parapet, out, slab, rail } = R.southWest;
  const top = level + parapet;
  const t = [out - rail.thick, out];
  return [
    faceBox("west", "recWhite", z, [level - slab, level], [0, out]),
    faceBox("west", "recWhite", z, [top - rail.top, top], t),
    ...bars("west", "recGrille", z, [level, top], t, rail.every, rail.post),
  ];
}

function southWestBay([a, b], level) {
  const { door: [d0, d1], doorTop, window: { inset, y, every, bar } } = R.southWest;
  const [w0, w1] = [a + inset[0], b - inset[1]];
  const sill = [level + y[0], level + y[1]];
  return [
    faceBox("west", "recDark", [a + d0, a + d1], [level, level + doorTop], [SKIN, SKIN * 2]),
    faceBox("west", "recGlass", [w0, w1], sill, [SKIN, SKIN * 2]),
    ...bars("west", "recFrame", [w0, w1], sill, [SKIN * 2, SKIN * 2 + 0.04], every, bar),
  ];
}

export function southWestPieces() {
  const { z, levels, out } = R.southWest;
  const floors = [0, ...levels];
  const cuts = steps(z, R.every);
  const top = R.masses[1].top;
  return [
    faceBox("west", "recPanel", z, [0, top], [0, SKIN]),
    ...levels.flatMap(southWestLevel),
    ...floors.flatMap((level) => spans(cuts).flatMap((bay) => southWestBay(bay, level))),
    ...cuts.map((s) => faceBox("west", "recWhite", [s - 0.2, s + 0.2], [0, top], [out - 0.45, out - 0.05])),
  ];
}

function plainFace(face, range) {
  const { levels, window, every, wide } = R.plain;
  const centres = steps([range[0] + every / 2, range[1] - every / 2], every);
  return levels.flatMap((level) => centres.map((s) => faceBox(face, "recDark", [s - wide / 2, s + wide / 2], [level + window[0], level + window[1]], [0, SKIN])));
}

export function plainPieces() {
  return [...plainFace("south", [0, WIDE]), ...plainFace("east", [R.southWest.z[0] + 2.0, DEEP])];
}

function clerestory(face, wall, from) {
  const { y, every, mullion } = R.clerestory;
  const range = R.hallRoof.z;
  return [
    faceBox(face, "recSky", range, y, [wall, wall + SKIN]),
    ...bars(face, "recWhite", range, y, [wall + SKIN, wall + SKIN + 0.05], every, mullion),
    faceBox(face, "recWhite", range, [y[0] - 0.12, y[0]], [wall, wall + 0.1]),
    faceBox(face, "recStucco", range, [from, y[0] - 0.12], [wall, wall + 0.02]),
  ];
}

export function clerestoryPieces() {
  const [x0, x1] = R.hallRoof.x;
  return [...clerestory("west", -x0, R.west.eave.top), ...clerestory("east", x1 - WIDE, R.masses[4].top)];
}
