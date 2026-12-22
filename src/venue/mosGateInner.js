import { box } from "../city/landmarkParts.js";
import { HALF, INNER_TOP, L, M, PLAZA_TOP } from "./mosGateKit.js";

// 規則見 docs/技術規範.md 第 9 節第 164 條「摩斯門專屬建模」：通道內台階與平台、捲起的鐵捲門（只剩上緣箱體、兩側軌道與下緣一截）、兩側牆面。鐵捲門後的緩坡廣場與斜梯見第 196 條（mosCampus.js）。
function innerSteps() {
  const { count, rise, run, front, back } = M.inner;
  const steps = Array.from({ length: count }, (_, step) => box(L.step, [M.gap, PLAZA_TOP + rise * (step + 1), run], [0, 0, front - run * (step + 0.5)]));
  const noses = Array.from({ length: count }, (_, step) => box(L.joint, [M.gap, 0.05, 0.02], [0, PLAZA_TOP + rise * (step + 1) - 0.06, front - run * step + 0.005]));
  const inside = front - run * count;
  return [
    ...steps,
    ...noses,
    box(L.step, [M.gap, INNER_TOP, inside - back], [0, 0, (inside + back) / 2]),
  ];
}

function shutter() {
  const { box: [deep, tall], guide, skirt, column } = M.shutter;
  const door = M.walls.door;
  const top = M.bridge.low - tall;
  const z = M.shutter.z - deep / 2;
  return [
    box(L.soffit, [door + guide * 2, tall, deep], [0, top, z]),
    box(L.soffit, [door, skirt, guide], [0, top - skirt, z]),
    ...[-1, 1].map((side) => box(L.white, [guide, top, guide], [side * (door / 2 + guide / 2), 0, M.shutter.z])),
    ...[-1, 1].map((side) => box(L.concrete, [column, M.bridge.low, column], [side * (HALF - column / 2), 0, M.shutter.z])),
  ];
}

function sideFaces() {
  const { wall } = M.sides;
  const deep = Math.abs(M.inner.back);
  return [-1, 1].map((side) => box(L.brick, [wall, M.bridge.low - PLAZA_TOP, deep], [side * (HALF - wall / 2), PLAZA_TOP, -deep / 2]));
}

function slats() {
  const { every, deep, tall, from, to } = M.slats;
  const count = Math.floor((from - to) / every);
  return Array.from({ length: count }, (_, index) => box(L.soffit, [M.gap, tall, deep], [0, M.bridge.low - tall, from - every * (index + 0.5)]));
}

export function innerPieces() {
  return [...innerSteps(), ...shutter(), ...sideFaces(), ...slats()];
}
