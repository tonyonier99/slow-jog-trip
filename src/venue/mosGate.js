import { posed } from "../city/landmarkParts.js";
import { pointsAlong } from "../city/planMath.js";
import { framePieces } from "./mosGateFrame.js";
import { groundPieces } from "./mosGateGround.js";
import { innerPieces } from "./mosGateInner.js";
import { northPads, northPieces, northSolids, northStops } from "./mosNorth.js";
import { southHedges, southPieces, southSolids, southStops } from "./mosSouth.js";
import { MOS_SOUTH as S } from "./mosSouthConfig.js";
import { HALF, INNER_TOP, M, PLAZA_TOP, STEPS_END, STREET_SPAN, worldOf } from "./mosGateKit.js";

// 規則見 docs/技術規範.md 第 9 節第 80 條（摩斯門：從文華創意中心底下穿過的通道；台階與平台可走，高度由 mosGatePads 給）；外觀見第 164 條「摩斯門專屬建模」。
export function mosGatePieces(spot) {
  const local = [...groundPieces(), ...framePieces(), ...innerPieces(), ...southPieces(), ...northPieces()];
  return local.map((item) => posed(item, { yaw: spot.yaw, at: [spot.at[0], 0, spot.at[1]] }));
}

const rect = ([x0, x1], [z0, z1]) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

export function mosGateSolids(spot) {
  const world = worldOf(spot);
  const { door, thick } = M.walls;
  const wall = (side) => rect([side * door / 2, side * HALF], [M.inner.door, M.inner.door + thick]);
  const { at: [px, pz], size: [sx, sz] } = M.pier;
  const pier = rect([px - sx / 2, px + sx / 2], [pz - sz / 2, pz + sz / 2]);
  return [rect(M.planter.x, M.planter.z), wall(-1), wall(1), rect(M.stair.x, M.stair.z), pier, ...southSolids()].map((ring) => ring.map(world)).concat(northSolids(spot));
}

export function mosGateStops(spot) {
  const world = worldOf(spot);
  const circle = ([x, z], radius) => ({ x, z, radius });
  const { pole } = M.road;
  return [
    ...M.columns.map(({ at }) => circle(world(at), M.column.radius + M.stop)),
    ...southStops().map(({ at, radius }) => circle(world(at), radius + M.stop)),
    ...northStops(spot),
    ...[-1, 1].map((side) => circle(world([side * (HALF - M.shutter.column / 2), M.shutter.z]), M.shutter.column / 2)),
    circle(world(pole.at), pole.radius * 3 + M.stop),
    circle(world(pole.guy), M.stop * 2),
  ];
}

export function mosGateHedges(spot) {
  const world = worldOf(spot);
  const { x: [x0, x1], z: [z0, z1], wall, hedge } = M.planter;
  const zMid = (z0 + z1) / 2;
  const shrub = M.pot.shrub;
  return [
    ...southHedges().map(({ from, to, scale, lift, tint }) => ({ line: [world(from), world(to)], scale, lift, tint })),
    { line: [world([x0 + wall + hedge.scale * 0.6, zMid]), world([x1 - wall - hedge.scale * 0.6, zMid])], scale: hedge.scale, lift: hedge.lift, tint: hedge.tint },
    ...M.pots.map(({ at: [x, z] }) => ({ line: [world([x - shrub.length / 2, z]), world([x + shrub.length / 2, z])], scale: shrub.scale, lift: shrub.lift + PLAZA_TOP })),
  ];
}

function padsLocal() {
  const { count, run, front, door, landing, ramp } = M.inner;
  const { from } = M.steps;
  const half = M.walls.door / 2;
  const pad = (x, z, low, high, steps, lowSide) => ({ x, z, low, high, steps, lowSide });
  return [
    pad([-HALF, HALF], [front - count * run, front], PLAZA_TOP, INNER_TOP, count, 1),
    pad([-HALF, HALF], [door, front - count * run], INNER_TOP, INNER_TOP, 0, 1),
    pad(STREET_SPAN, [from, STEPS_END], 0, PLAZA_TOP, M.steps.count, 1),
    pad(STREET_SPAN, [0, from], PLAZA_TOP, PLAZA_TOP, 0, 1),
    pad([-HALF, HALF], [front, 0], PLAZA_TOP, PLAZA_TOP, 0, 1),
    pad([-half, half], [door - landing, door], INNER_TOP, INNER_TOP, 0, 1),
    pad(S.hall.x, [S.back, 0], PLAZA_TOP, PLAZA_TOP, 0, 1),
    pad(S.deck.x, S.deck.z, PLAZA_TOP, PLAZA_TOP, 0, 1),
    pad(M.inner.rampX, [door - landing - ramp, door - landing], 0, INNER_TOP, 0, -1),
  ];
}

export function mosGatePads(spot) {
  if (!M.walkable) return [];
  return [...northPads(spot), ...padsLocal().map((pad) => ({ ...pad, at: spot.at, yaw: spot.yaw }))].map(Object.freeze);
}

function edgeLines() {
  const { door, landing, ramp, rampX } = M.inner;
  const r = M.edgeStop.radius;
  const side = M.walls.door / 2 + r;
  const [back, end] = [door - landing, door - landing - ramp];
  return [
    ...[-1, 1].map((sign) => [[sign * side, door], [sign * side, back]]),
    [[-side, back - r], [rampX[0] - r, back - r]],
    [[rampX[0] - r, back], [rampX[0] - r, end]],
    [[rampX[1] + r, back], [rampX[1] + r, end]],
  ];
}

export function mosGateEdgeStops(spot) {
  if (!M.walkable) return [];
  const world = worldOf(spot);
  return edgeLines().flatMap((line) => pointsAlong(line.map(world), M.edgeStop.every)).map(([x, z]) => ({ x, z, radius: M.edgeStop.radius }));
}
