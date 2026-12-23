import { metricGrid } from "../city/landmarkParts.js";
import { LIBRARY } from "./xinyiBackConfig.js";
import { LOW, block, faceOn, gapsOf, shaded, shadedFlat, sunkWindow } from "./xinyiBackKit.js";

// 規則見 docs/技術規範.md 第 9 節第 226 條「圖書館背面」。
const { low, slope, main, end, z, windows, reveal, eave, tank } = LIBRARY;
const LEFT = end.x[0];
const RIGHT = low.x[1];
const [Z0, Z1] = z;

const rowsBetween = ([a, b]) => windows.flatMap(({ holes, rows }) => rows.map((y) => ({ y, holes: holes.filter(([from, to]) => from >= a && to <= b) }))).filter(({ holes }) => holes.length > 0);

function wallPieces(x, top) {
  const face = faceOn([LEFT, Z0], [RIGHT, Z0]);
  const local = ([a, b]) => [a - LEFT, b - LEFT];
  const rows = rowsBetween(x).sort((p, q) => p.y[0] - q.y[0]);
  const sashes = rows.flatMap(({ y, holes }) => holes.map(local).flatMap((hole) => sunkWindow(face, hole, y, { deep: reveal, material: "xyGrey", every: 0.95 })));
  if (LOW) return [face.pane("xyGrey", local(x), [0, top]), ...sashes];
  const bands = gapsOf([0, top], rows.map(({ y }) => y)).map((y) => shaded(face.pane("xyGrey", local(x), y), 1, 0.78));
  const between = rows.flatMap(({ y, holes }) => gapsOf(local(x), holes.map(local)).map((part) => shadedFlat(face.pane("xyGrey", part, y), 0.92)));
  return [...bands, ...between, ...sashes];
}

// 每排窗上面一道水平板。
const eaves = () => windows.slice(0, 2).flatMap(({ holes, rows }) => rows.flatMap((y) => {
  const lift = y[1] + eave.lift;
  return block("xySlab", [holes[0][0] - 0.3, holes[holes.length - 1][1] + 0.3], [lift, lift + eave.thick], [Z0 - eave.out, Z0]);
}));

function slopePieces() {
  const [a, b] = slope.x;
  const [high, down] = slope.top;
  const front = metricGrid("xyGrey", [[[a, 0, Z0], [b, 0, Z0]], [[a, high, Z0], [b, down, Z0]]], [0, 0, -1]);
  const lid = metricGrid("xyGreyShade", [[[a, high, Z0], [b, down, Z0]], [[a, high, Z1], [b, down, Z1]]], [0, 1, 0]);
  return [shaded(front, 0.85, 1), lid];
}

const slabs = () => end.slabs.map((y) => block("xySlab", [end.x[0] + end.inset, end.x[1] - end.inset], [y, y + end.thick], [Z0 - end.out, Z0]));

function shell(x, top) {
  const back = faceOn([x[1], Z1], [x[0], Z1]);
  const lid = faceOn([x[0], Z0], [x[1], Z0]).lid("xyGreyShade", [0, x[1] - x[0]], top, [Z0 - Z1, 0], 1);
  return [back.pane("xyGrey", [0, back.length], [0, top]), lid];
}

function sides() {
  const face = (from, to) => faceOn(from, to);
  const west = face([LEFT, Z1], [LEFT, Z0]);
  const step = face([main.x[0], Z1], [main.x[0], Z0]);
  const east = face([main.x[1], Z0], [main.x[1], Z1]);
  return [west.pane("xyGrey", [0, west.length], [0, end.top]), step.pane("xyGrey", [0, step.length], [end.top, main.top]), east.pane("xyGrey", [0, east.length], [low.top, main.top])];
}

export function libraryBackPieces() {
  const { band } = main;
  const parapet = block("xyGrey", main.x, band.y, [Z0 - band.out, Z0]);
  const soffit = faceOn([main.x[0], Z0], [main.x[1], Z0]).lid("xyGreyShade", [0, main.x[1] - main.x[0]], band.y[0] - 0.005, [0, band.out], -1);
  const walls = [[end.x, end.top], [main.x, main.top], [low.x, low.top]].flatMap(([x, top]) => [...wallPieces(x, top), ...shell(x, top)]);
  const base = [...walls, ...slopePieces(), ...sides(), parapet, ...slabs()];
  return LOW ? base : [...base, shadedFlat(soffit, 0.5), ...eaves(), block("xyPipe", tank.x, tank.y, tank.z)];
}
