import { box, metricGrid } from "../city/landmarkParts.js";
import { STAND_BACK, STAND_ROOF } from "./standBackConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 197 條：整片懸臂屋頂，靠路那端厚、靠跑道那端薄，底面往場內微微上揚。
const SIDES = Object.freeze([-1, 1]);
const { half, back, front, top, under, rib, cross } = STAND_ROOF;
const share = (z) => (back.z - z) / (back.z - front.z);
const between = (from, to, at) => from + (to - from) * at;

export const roofUnder = (z) => between(back.low, front.low, share(z));

function shell() {
  const level = (y0, y1) => [[[-half, y0, back.z], [half, y0, back.z]], [[-half, y1, front.z], [half, y1, front.z]]];
  const edge = (end, side) => metricGrid(top, [[[-half, end.low, end.z], [half, end.low, end.z]], [[-half, end.high, end.z], [half, end.high, end.z]]], [0, 0, side]);
  return [
    metricGrid(top, level(back.high, front.high), [0, 1, 0]),
    metricGrid(under, level(back.low, front.low), [0, -1, 0]),
    edge(back, 1),
    edge(front, -1),
    ...SIDES.map((side) => metricGrid(top, [[[side * half, back.low, back.z], [side * half, front.low, front.z]], [[side * half, back.high, back.z], [side * half, front.high, front.z]]], [side, 0, 0])),
  ];
}

function ribAt(x) {
  const [left, right] = [x - rib.width / 2, x + rib.width / 2];
  const low = (at) => [[at, back.low - rib.back, back.z - 0.1], [at, front.low - rib.front, front.z + 0.1]];
  const high = (at) => [[at, back.low, back.z - 0.1], [at, front.low, front.z + 0.1]];
  return [
    metricGrid(under, [low(left), low(right)], [0, -1, 0]),
    metricGrid(under, [low(left), high(left)], [-1, 0, 0]),
    metricGrid(under, [low(right), high(right)], [1, 0, 0]),
  ];
}

export function countyRoof() {
  const { count } = STAND_BACK.columns;
  const xs = Array.from({ length: count }, (_, index) => (index - (count - 1) / 2) * STAND_BACK.bay);
  const crossing = cross.shares.map((at) => between(back.z, front.z, at)).map((z) => box(under, [half * 2 - 0.2, cross.size[1], cross.size[0]], [0, roofUnder(z) - cross.size[1], z]));
  return [...shell(), ...xs.flatMap(ribAt), ...crossing];
}
