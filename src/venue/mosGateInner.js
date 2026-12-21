import { beam, box } from "../city/landmarkParts.js";
import { HALF, INNER_TOP, L, M, PLAZA_TOP, rod } from "./mosGateKit.js";

// 規則見 docs/技術規範.md 第 9 節第 164 條「摩斯門專屬建模」：通道內 2 階＋平台＋緩坡、捲起的鐵捲門（只剩上緣箱體、兩側軌道與下緣一截）、兩側牆面、門後往上的大樓梯（白色欄杆）。
function innerSteps() {
  const { count, rise, run, door, landing, ramp, rampX } = M.inner;
  const width = M.walls.door;
  const steps = Array.from({ length: count }, (_, step) => box(L.step, [width, PLAZA_TOP + rise * (step + 1), run], [0, 0, door + run * (count - 1 - step) + run / 2]));
  const thick = 0.3;
  const [rampFrom, rampTo] = [door - landing, door - landing - ramp];
  const rampMid = (rampX[0] + rampX[1]) / 2;
  return [
    ...steps,
    box(L.step, [width, INNER_TOP, landing], [0, 0, door - landing / 2]),
    beam(L.step, [rampMid, INNER_TOP - thick / 2, rampFrom], [rampMid, -thick / 2, rampTo], [rampX[1] - rampX[0], thick]),
  ];
}

function doorWalls() {
  const { door, thick } = M.walls;
  const reach = HALF - door / 2;
  return [-1, 1].map((side) => box(L.concrete, [reach, M.bridge.low, thick], [side * (door / 2 + reach / 2), 0, M.inner.door + thick / 2]));
}

function shutter() {
  const { box: [deep, tall], guide, skirt } = M.shutter;
  const door = M.walls.door;
  const top = M.bridge.low - tall;
  const z = M.inner.door - deep / 2;
  return [
    box(L.white, [door + guide * 2, tall, deep], [0, top, z]),
    box(L.white, [door, skirt, guide], [0, top - skirt, z]),
    ...[-1, 1].map((side) => box(L.white, [guide, top, guide], [side * (door / 2 + guide / 2), 0, M.inner.door])),
  ];
}

function northFace() {
  const { wall, north } = M.sides;
  const x = -HALF + wall / 2;
  const length = M.depth;
  return [
    box(L.glass, [wall, north.glass[1] - north.glass[0], length - north.inset * 2], [x, north.glass[0], -M.depth / 2]),
    box(L.concrete, [wall, north.glass[0] - PLAZA_TOP, length], [x, PLAZA_TOP, -M.depth / 2]),
    box(L.concrete, [wall, M.bridge.low - north.band[0], length], [x, north.band[0], -M.depth / 2]),
  ];
}

function southFace() {
  const { wall, south } = M.sides;
  const x = HALF - wall / 2;
  const [low, high] = south.glass;
  const count = Math.round(M.depth / south.mullion);
  const bars = Array.from({ length: count + 1 }, (_, index) => -(M.depth * index) / count).map((z) => box(L.white, [wall * 1.6, high - low, south.bar], [x, low, Math.min(-south.end, Math.max(z, -M.depth + south.end))]));
  return [
    box(L.concrete, [wall, low - PLAZA_TOP, M.depth], [x, PLAZA_TOP, -M.depth / 2]),
    box(L.glass, [wall * 0.5, high - low, M.depth], [x + wall * 0.25, low, -M.depth / 2]),
    box(L.white, [wall * 1.8, south.sill, M.depth], [x, low - south.sill, -M.depth / 2]),
    box(L.concrete, [wall, M.bridge.low - high, M.depth], [x, high, -M.depth / 2]),
    ...bars,
  ];
}

function stairRail({ x: [x0, x1], top, rail, post, bar }, z) {
  const count = Math.max(1, Math.round(Math.abs(x1 - x0) / post));
  const point = (share) => [x0 + (x1 - x0) * share, INNER_TOP + top * share];
  const posts = Array.from({ length: count + 1 }, (_, index) => point(index / count)).map(([x, y]) => rod(L.white, [x, y, z], [x, y + rail, z], bar, 6));
  return [rod(L.white, [x0, INNER_TOP + rail, z], [x1, INNER_TOP + top + rail, z], bar, 6), rod(L.white, [x0, INNER_TOP + rail / 2, z], [x1, INNER_TOP + top + rail / 2, z], bar * 0.6, 6), ...posts];
}

function stair() {
  const spec = M.stair;
  const { x: [x0, x1], z: [z0, z1], top } = spec;
  const count = Math.round(top / M.inner.rise);
  const run = (x1 - x0) / count;
  const steps = Array.from({ length: count }, (_, index) => box(L.step, [Math.abs(run), INNER_TOP + (top * (index + 1)) / count, Math.abs(z1 - z0)], [x0 + run * (index + 0.5), 0, (z0 + z1) / 2]));
  return [...steps, ...stairRail(spec, z0), ...stairRail(spec, z1)];
}

export function innerPieces() {
  return [...innerSteps(), ...doorWalls(), ...shutter(), ...northFace(), ...southFace(), ...stair()];
}
