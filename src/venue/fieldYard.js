import { beam, box, metricGrid, posed } from "../city/landmarkParts.js";
import { BLEACHER, LIDE } from "./fieldYardConfig.js";
import { paintKey } from "./venueMaterials.js";

// 見 docs/技術規範.md 第 9 節第 198 條「立德中心」「小看台」。
const mid = ([a, b]) => (a + b) / 2;
const lookOf = (name) => {
  const look = LIDE.looks[name];
  return typeof look === "string" ? look : paintKey(look.paint);
};
const slab = (look, [s0, s1], [y0, y1], [v0, v1]) => box(lookOf(look), [s1 - s0, y1 - y0, v1 - v0], [(s0 + s1) / 2, y0, (v0 + v1) / 2]);

function octagon([s0, s1]) {
  const { y: [low, high], cut, proud } = LIDE.brick;
  const row = (inset, y) => [[s0 + inset, y, proud], [s1 - inset, y, proud]];
  return metricGrid(lookOf("brick"), [row(cut, low), row(0, low + cut), row(0, high - cut), row(cut, high)], [0, 0, 1]);
}

function sashes([s0, s1], windows) {
  if (windows === 0) return [];
  const { y, side, proud, bar } = LIDE.sash;
  const [left, right] = [s0 + side, s1 - side];
  const pane = (right - left) / windows;
  const edges = Array.from({ length: windows + 1 }, (_, index) => left + index * pane);
  return [
    slab("glass", [left, right], y, [0, proud]),
    ...edges.map((s) => slab("trim", [s - bar / 2, s + bar / 2], y, [proud, proud + bar / 2])),
    ...[y[0], mid(y) + bar * 3, y[1] - bar].map((level) => slab("trim", [left, right], [level, level + bar], [proud, proud + bar / 2])),
  ];
}

function lidePillars() {
  const { s, v, size: [wide, high], cap: [capWide, capHigh] } = LIDE.pillars;
  return s.flatMap((at) => [box(lookOf("brick"), [wide, high, wide], [at, 0, v]), box("concrete", [capWide, capHigh, capWide], [at, high, v])]);
}

function lideRoof() {
  const { half, eave, hut } = LIDE;
  return [
    slab("trim", [-half - eave.out, half + eave.out], eave.y, [-eave.back, eave.out]),
    slab("wall", hut.s, hut.y, hut.v),
    slab("trim", [hut.s[0] - hut.roof, hut.s[1] + hut.roof], [hut.y[1], hut.y[1] + hut.roof], [hut.v[0] - hut.roof, hut.v[1] + hut.roof]),
  ];
}

export function lidePieces() {
  const steps = LIDE.steps.map(({ s, v, high }) => slab("step", s, [0, high], v));
  const pieces = [...lideRoof(), ...LIDE.frames.flatMap(({ s, windows }) => [octagon(s), ...sashes(s, windows)]), ...steps, ...lidePillars()];
  return pieces.map((item) => posed(item, { yaw: LIDE.yaw, at: [LIDE.at[0], 0, LIDE.at[1]] }));
}

const lidePoint = ([s, v]) => [LIDE.at[0] + s * Math.cos(LIDE.yaw) + v * Math.sin(LIDE.yaw), LIDE.at[1] - s * Math.sin(LIDE.yaw) + v * Math.cos(LIDE.yaw)];
const lideRing = ([s0, s1], [v0, v1]) => [[s0, v0], [s1, v0], [s1, v1], [s0, v1]].map(lidePoint);

export function lideStops() {
  const { s, v, size: [wide] } = LIDE.pillars;
  return [lideRing(LIDE.steps[0].s, [0, LIDE.steps[0].v[1]]), ...s.map((at) => lideRing([at - wide / 2, at + wide / 2], [v - wide / 2, v + wide / 2]))];
}

function bleacherFrames({ length, rows, tread, riser }) {
  const { frame, look } = BLEACHER;
  const count = Math.max(1, Math.round(length / frame.every));
  const back = -(rows - 1) * tread;
  return Array.from({ length: count + 1 }, (_, index) => -length / 2 + frame.size + ((length - 2 * frame.size) * index) / count).flatMap((x) => [
    beam(look, [x, riser * 0.5, 0], [x, rows * riser - 0.06, back], [frame.size, frame.size]),
    beam(look, [x, 0.04, 0.1], [x, 0.04, back - 0.1], [frame.size, frame.size]),
    box(look, [frame.size, rows * riser, frame.size], [x, 0, back]),
    box(look, [frame.size, riser, frame.size], [x, 0, 0]),
  ]);
}

function bleacherBack({ length, rows, tread, riser, railed }) {
  if (!railed) return [];
  const { back, look, frame } = BLEACHER;
  const [level, z] = [rows * riser, -(rows - 1) * tread - 0.2];
  const count = Math.max(1, Math.round(length / frame.every));
  return [
    ...Array.from({ length: back.bars }, (_, index) => box(look, [length, back.size, back.size], [0, level + (back.height * (index + 1)) / back.bars, z])),
    ...Array.from({ length: count + 1 }, (_, index) => box(look, [back.size, back.height, back.size], [-length / 2 + (length * index) / count, level, z])),
  ];
}

// 座位面向 +z，越後面越高。
export function bleacherPieces(item) {
  const { plank, foot, look } = BLEACHER;
  const planks = Array.from({ length: item.rows }, (_, row) => [(row + 1) * item.riser, -row * item.tread]).flatMap(([y, z]) => [
    box(look, [item.length, plank.thick, plank.depth], [0, y - plank.thick, z]),
    ...(y > foot.drop + plank.thick ? [box(look, [item.length, plank.thick, foot.depth], [0, y - foot.drop, z + plank.depth])] : []),
  ]);
  return [...planks, ...bleacherFrames(item), ...bleacherBack(item)];
}

export function bleacherStops({ length, rows, tread }) {
  const { step, radius } = BLEACHER.stop;
  const count = Math.max(1, Math.ceil(length / step));
  const deep = (rows - 1) * tread;
  const across = Math.max(1, Math.ceil(deep / step));
  const lines = Array.from({ length: across + 1 }, (_, index) => (-deep * index) / across);
  return lines.flatMap((z) => Array.from({ length: count + 1 }, (_, index) => [-length / 2 + (length * index) / count, z, radius]));
}
