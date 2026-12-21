import { beam, box, piece, posed, post } from "../city/landmarkParts.js";
import { pointsAlong } from "../city/planMath.js";
import { metricPlane } from "./chainLink.js";
import { MOS_GATE } from "./campusBoundsConfig.js";
import { QUALITY } from "../quality.js";

// 規則見 docs/技術規範.md 第 9 節第 80 條（摩斯門：從文華創意中心底下穿過的通道；台階與平台可走，高度由 mosGatePads 給）。
const M = MOS_GATE;
const L = M.looks;
const HALF = M.gap / 2;
const ROOF_LOOK = QUALITY.id === "low" ? L.glass : L.roof;
const PLAZA_TOP = M.steps.rise * M.steps.count;
const STREET_SPAN = Object.freeze([M.street, M.pots[M.pots.length - 1].at[0] + 1.3]);

function worldOf({ at, yaw }) {
  const [cos, sin] = [Math.cos(yaw), Math.sin(yaw)];
  return ([x, z]) => [at[0] + x * cos + z * sin, at[1] - x * sin + z * cos];
}

const span = ([x0, x1]) => ({ width: x1 - x0, mid: (x0 + x1) / 2 });

function streetSteps() {
  const { count, rise, run, from, nose } = M.steps;
  const { width, mid } = span(STREET_SPAN);
  return Array.from({ length: count }, (_, step) => {
    const z0 = from + run * (count - 1 - step);
    const top = rise * (step + 1);
    return [box(L.step, [width, top, run], [mid, 0, z0 + run / 2]), box(L.inlay, [width, BAND_THICK, nose], [mid, top, z0 + run - nose / 2])];
  }).flat();
}

function plazaSlabs() {
  const front = span(STREET_SPAN);
  const back = M.inner.door + M.walls.thick;
  return [
    ...skinnedSlab([front.width, M.steps.from], [front.mid, M.steps.from / 2]),
    ...skinnedSlab([M.gap, -back], [0, back / 2]),
  ];
}

function skinnedSlab([width, depth], [x, z]) {
  const { skin } = M.plaza;
  return [box(L.step, [width, PLAZA_TOP - skin, depth], [x, 0, z]), box(L.tile, [width, skin, depth], [x, PLAZA_TOP - skin, z])];
}

const BAND_THICK = 0.004;

function bandGrid([x0, x1], [z0, z1]) {
  const { cell, band, diagonal } = M.plaza;
  const [cols, rows] = [Math.floor((x1 - x0) / cell), Math.floor((z1 - z0) / cell)];
  const y = PLAZA_TOP + BAND_THICK / 2;
  const along = Array.from({ length: cols + 1 }, (_, col) => x0 + col * cell).map((x) => beam(L.inlay, [x, y, z0], [x, y, z1], [band, BAND_THICK]));
  const across = Array.from({ length: rows + 1 }, (_, row) => z1 - row * cell).map((z) => beam(L.inlay, [x0, y, z], [x1, y, z], [band, BAND_THICK]));
  const slant = Array.from({ length: cols * rows }, (_, index) => [index % cols, Math.floor(index / cols)])
    .filter(([col, row]) => (col + row) % 2 === 0)
    .map(([col, row]) => beam(L.inlay, [x0 + col * cell, y, z1 - row * cell], [x0 + (col + 1) * cell, y, z1 - (row + 1) * cell], [diagonal, BAND_THICK]));
  return [...along, ...across, ...slant];
}

const plazaInlays = () => [...bandGrid(STREET_SPAN, [0, M.steps.from]), ...bandGrid([-HALF, HALF], [M.inner.door + M.walls.thick, 0])];

function innerSteps() {
  const { count, rise, run, door, landing, ramp } = M.inner;
  const width = M.walls.door;
  const top = PLAZA_TOP + rise * count;
  const steps = Array.from({ length: count }, (_, step) => box(L.step, [width, PLAZA_TOP + rise * (step + 1), run], [0, 0, door + run * (count - 1 - step) + run / 2]));
  const thick = 0.3;
  const [rampFrom, rampTo] = [door - landing, door - landing - ramp];
  return [...steps, box(L.tile, [width, top, landing], [0, 0, door - landing / 2]), beam(L.tile, [0, top - thick / 2, rampFrom], [0, -thick / 2, rampTo], [width, thick])];
}

function doorWalls() {
  const { door, thick } = M.walls;
  const reach = HALF - door / 2;
  return [-1, 1].map((side) => box(L.concrete, [reach, M.bridge.low, thick], [side * (door / 2 + reach / 2), 0, M.inner.door + thick / 2]));
}

function shutter() {
  const { low, box: [deep, tall], guide } = M.shutter;
  const door = M.walls.door;
  const top = M.bridge.low - tall;
  const curtain = metricPlane(door, top - low).translate(0, (low + top) / 2, M.inner.door);
  return [
    piece(L.shutter, curtain),
    box(L.metal, [door + guide * 2, tall, deep], [0, top, M.inner.door - deep / 2]),
    ...[-1, 1].map((side) => box(L.metal, [guide, top, guide], [side * (door / 2 + guide / 2), 0, M.inner.door])),
  ];
}

function bridge() {
  const { low, glass, roof, inset, mullion, bar } = M.bridge;
  const width = M.gap + 0.6;
  const count = Math.round(M.gap / mullion);
  const mullions = [-inset, -M.depth + inset].flatMap((z) => Array.from({ length: count + 1 }, (_, index) => box(L.metal, [bar, glass[1] - glass[0], bar], [-HALF + (M.gap * index) / count, glass[0], z])));
  return [
    box(L.concrete, [width, glass[0] - low, M.depth], [0, low, -M.depth / 2]),
    box(L.glass, [width, glass[1] - glass[0], M.depth - inset * 2], [0, glass[0], -M.depth / 2]),
    box(L.concrete, [width, roof - glass[1], M.depth], [0, glass[1], -M.depth / 2]),
    ...mullions,
  ];
}

function supports() {
  const { at: [cx, cz], size, height, sides } = M.column;
  const tops = M.canopy.low;
  return [post(L.concrete, size / 2, height, [cx, 0, cz], sides), ...M.struts.map(({ from, to, radius }) => beam(L.concrete, [from[0], 0, from[1]], [to[0], tops, to[1]], [radius * 2, radius * 2]))];
}

function canopy() {
  const { x: [x0, x1], z: [z0, z1], low, high, frame, slat, cross } = M.canopy;
  const yAt = (z) => low + ((high - low) * (z1 - z)) / (z1 - z0);
  const width = x1 - x0;
  const rim = (fx, fz, tx, tz) => beam(L.metal, [fx, yAt(fz), fz], [tx, yAt(tz), tz], frame);
  const count = Math.round(width / slat.every);
  const slats = Array.from({ length: count + 1 }, (_, index) => x0 + (width * index) / count).map((x) => beam(L.metal, [x, yAt(z1) - frame[1], z1], [x, yAt(z0) - frame[1], z0], [slat.width, slat.depth]));
  const rows = Math.round((z1 - z0) / cross.every);
  const crossing = Array.from({ length: rows - 1 }, (_, index) => z0 + ((z1 - z0) * (index + 1)) / rows).map((z) => beam(L.metal, [x0, yAt(z) - frame[1], z], [x1, yAt(z) - frame[1], z], [cross.width, cross.depth]));
  return [beam(ROOF_LOOK, [(x0 + x1) / 2, yAt(z1) + 0.02, z1], [(x0 + x1) / 2, yAt(z0) + 0.02, z0], [width, 0.02]), rim(x0, z1, x0, z0), rim(x1, z1, x1, z0), rim(x0, z1, x1, z1), rim(x0, z0, x1, z0), ...slats, ...crossing];
}

function shopFront({ face, glass, band, inset, mullion }) {
  const x = face * HALF;
  const normal = -face;
  const count = Math.round((M.depth - inset * 2) / mullion);
  const bars = Array.from({ length: count + 1 }, (_, index) => -inset - ((M.depth - inset * 2) * index) / count).map((z) => box(L.metal, [0.08, glass[1] - glass[0], 0.08], [x + normal * 0.07, glass[0], z]));
  return [box(L.glass, [0.06, glass[1] - glass[0], M.depth - inset * 2], [x + normal * 0.03, glass[0], -M.depth / 2]), box(L.metal, [0.1, band[1] - band[0], M.depth], [x + normal * 0.05, band[0], -M.depth / 2]), ...bars];
}

function planterWalls() {
  const { x: [x0, x1], z: [z0, z1], wall, height } = M.planter;
  const corners = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  return corners.map((point, index) => {
    const next = corners[(index + 1) % corners.length];
    return beam(L.concrete, [point[0], height / 2, point[1]], [next[0], height / 2, next[1]], [wall, height]);
  });
}

const pots = () => M.pots.map(({ at: [x, z] }) => post(L.pot, M.pot.radius, M.pot.height, [x, PLAZA_TOP, z], M.pot.sides));

export function mosGatePieces(spot) {
  const local = [...streetSteps(), ...plazaSlabs(), ...plazaInlays(), ...innerSteps(), ...doorWalls(), ...shutter(), ...bridge(), ...supports(), ...canopy(), ...M.shops.flatMap(shopFront), ...planterWalls(), ...pots()];
  return local.map((item) => posed(item, { yaw: spot.yaw, at: [spot.at[0], 0, spot.at[1]] }));
}

export function mosGateSolids(spot) {
  const world = worldOf(spot);
  const { x: [x0, x1], z: [z0, z1] } = M.planter;
  const { door, thick } = M.walls;
  const wall = (side) => [[side * door / 2, M.inner.door], [side * HALF, M.inner.door], [side * HALF, M.inner.door + thick], [side * door / 2, M.inner.door + thick]].map(world);
  return [[[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(world), wall(-1), wall(1)];
}

export function mosGateStops(spot) {
  const world = worldOf(spot);
  const circle = ([x, z], radius) => ({ x, z, radius });
  const { at: column, size } = M.column;
  return [circle(world(column), size / 2 + M.stop), ...M.struts.map(({ from, radius }) => circle(world(from), radius + M.stop)), ...M.pots.map(({ at }) => circle(world(at), M.pot.radius + M.stop))];
}

export function mosGateHedges(spot) {
  const world = worldOf(spot);
  const { x: [x0, x1], z: [z0, z1], wall, hedge } = M.planter;
  const zMid = (z0 + z1) / 2;
  const shrub = M.pot.shrub;
  return [
    { line: [world([x0 + wall + hedge.scale * 0.6, zMid]), world([x1 - wall - hedge.scale * 0.6, zMid])], scale: hedge.scale, lift: hedge.lift },
    ...M.pots.map(({ at: [x, z] }) => ({ line: [world([x - shrub.length / 2, z]), world([x + shrub.length / 2, z])], scale: shrub.scale, lift: shrub.lift + PLAZA_TOP })),
  ];
}

function padsLocal() {
  const { count, rise, run, door, landing, ramp } = M.inner;
  const { from } = M.steps;
  const half = M.walls.door / 2;
  const top = PLAZA_TOP + rise * count;
  const pad = (x, z, low, high, steps, lowSide) => ({ x, z, low, high, steps, lowSide });
  return [
    pad([-half, half], [door, door + count * run], PLAZA_TOP, top, count, 1),
    pad(STREET_SPAN, [from, from + M.steps.count * M.steps.run], 0, PLAZA_TOP, M.steps.count, 1),
    pad(STREET_SPAN, [0, from], PLAZA_TOP, PLAZA_TOP, 0, 1),
    pad([-HALF, HALF], [door + M.walls.thick, 0], PLAZA_TOP, PLAZA_TOP, 0, 1),
    pad([-half, half], [door - landing, door], top, top, 0, 1),
    pad([-half, half], [door - landing - ramp, door - landing], 0, top, 0, -1),
  ];
}

export function mosGatePads(spot) {
  if (!M.walkable) return [];
  return padsLocal().map((pad) => Object.freeze({ ...pad, at: spot.at, yaw: spot.yaw }));
}

function edgeLines() {
  const { door, landing, ramp } = M.inner;
  const side = M.walls.door / 2 + M.edgeStop.radius;
  const stepsEnd = M.steps.from + M.steps.count * M.steps.run;
  return [
    [[STREET_SPAN[0], 0], [STREET_SPAN[0], M.planter.z[0]]],
    [[STREET_SPAN[1], 0], [STREET_SPAN[1], stepsEnd]],
    ...[-1, 1].map((sign) => [[sign * side, door], [sign * side, door - landing - ramp]]),
  ];
}

export function mosGateEdgeStops(spot) {
  if (!M.walkable) return [];
  const world = worldOf(spot);
  return edgeLines().flatMap((line) => pointsAlong(line.map(world), M.edgeStop.every)).map(([x, z]) => ({ x, z, radius: M.edgeStop.radius }));
}
