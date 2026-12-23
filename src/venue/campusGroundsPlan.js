import { BOARD, ENTRANCE, NAME_WALL, PAVILION, PLANTER, PORCH, SCREEN, STONE_POST } from "./campusGroundsConfig.js";
import { boundHedges, boundStops } from "./campusBounds.js";
import { mosGateEdgeStops, mosGateHedges, mosGatePads, mosGateSolids, mosGateStops } from "./mosGate.js";
import { frameStops, kioskStops, mirrorStops } from "./gateBits.js";
import { outerWallGreens, outerWallStops } from "./outerWall.js";
import { plazaGlows, plazaObstacles } from "./campusPlaza.js";
import { recHallHedges, recHallSolids, recHallStops } from "./recHall.js";
import { eastGateSolids } from "./eastGate.js";
import { laneStops } from "./renyanLane.js";
import { southLaneHedges, southLaneSolids, southLaneStops } from "./southLane.js";

// 規則見 docs/技術規範.md 第 9 節第 37 條。
const STOP_PAD = 0.1;

export function localToWorld({ at, yaw }, [x, z]) {
  const [cos, sin] = [Math.cos(yaw), Math.sin(yaw)];
  return [at[0] + x * cos + z * sin, at[1] - x * sin + z * cos];
}

const rect = (spot, [x0, x1], [z0, z1]) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map((point) => localToWorld(spot, point));

const circle = ([x, z], radius) => ({ x, z, radius });

export function entranceSpan() {
  const { podium, steps, ramp, wing, rampSide } = ENTRANCE;
  const front = podium.depth + steps.count * steps.tread;
  return { rampEnd: rampSide * (podium.width / 2 + ramp.length), wingEnd: -rampSide * (podium.width / 2 + wing.thick), front };
}

function entranceRing(spot) {
  const { rampEnd, wingEnd, front } = entranceSpan();
  return rect(spot, [Math.min(rampEnd, wingEnd), Math.max(rampEnd, wingEnd)], [0, front]);
}

const nameWallRing = (spot) => rect(spot, [-NAME_WALL.plinth[0] / 2, NAME_WALL.plinth[0] / 2], [-NAME_WALL.plinth[2] / 2, NAME_WALL.plinth[2] / 2]);

const pavilionRing = (spot) => rect(spot, [-PAVILION.size[0] / 2 - PAVILION.deck.out, PAVILION.size[0] / 2 + PAVILION.deck.out], [-PAVILION.size[1] / 2 - PAVILION.deck.out, PAVILION.size[1] / 2 + PAVILION.deck.out]);

const boardRing = (spot) => rect(spot, [-BOARD.bed[0] / 2, BOARD.bed[0] / 2], [-BOARD.bed[2] / 2, BOARD.bed[2] / 2]);

export function screenFrame({ from, to }) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const yaw = Math.atan2(-(to[1] - from[1]), to[0] - from[0]);
  return { at: [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2], yaw, length };
}

function screenRing(screen) {
  const frame = screenFrame(screen);
  const half = SCREEN.pier / 2;
  return rect(frame, [-frame.length / 2 - half, frame.length / 2 + half], [-half, half]);
}

export function porchPosts(spot) {
  const x = PORCH.width / 2 - PORCH.post / 2;
  return [-1, 1].map((side) => localToWorld(spot, [side * x, PORCH.depth - PORCH.post / 2]));
}

export const groundPads = (gates) => [...gates.mosGates.flatMap(mosGatePads), ...gates.stepPads];

export function groundSolids(gates) {
  return [...gates.entrances.filter(({ walk }) => !walk).map(entranceRing), ...gates.nameWalls.map(nameWallRing), ...gates.boards.map(boardRing), ...gates.screens.map(screenRing), ...gates.planters.map(({ ring }) => ring), ...gates.ponds.map(({ ring }) => ring), ...gates.pavilions.map(pavilionRing), ...gates.mosGates.flatMap(mosGateSolids), ...gates.eastGates.flatMap(eastGateSolids), ...gates.solids, ...gates.recHalls.flatMap(recHallSolids), ...gates.southLanes.flatMap(southLaneSolids)];
}

export function groundObstacles(gates) {
  return [
    ...gates.porches.flatMap(porchPosts).map((point) => circle(point, PORCH.post / 2 + STOP_PAD)),
    ...gates.stones.map((point) => circle(point, (STONE_POST.size / 2) * Math.SQRT2 + STOP_PAD)),
    ...gates.bounds.flatMap(boundStops),
    ...gates.mosGates.flatMap(mosGateStops),
    ...gates.mosGates.flatMap(mosGateEdgeStops),
    ...gates.kiosks.flatMap(kioskStops),
    ...gates.walls.flatMap(outerWallStops),
    ...gates.frames.flatMap(frameStops),
    ...gates.mirrors.flatMap(mirrorStops),
    ...gates.recHalls.flatMap(recHallStops),
    ...plazaObstacles(gates),
    ...gates.renyanLanes.flatMap(laneStops),
    ...gates.southLanes.flatMap(southLaneStops),
  ];
}

export function groundGlows(gates) {
  return [...gates.lights.map(({ at, y }) => ({ x: at[0], y, z: at[1], share: 1 })), ...plazaGlows(gates)];
}

function entranceHedge(spot) {
  const { rampEnd } = entranceSpan();
  const { length, out, scale, lift, gap } = ENTRANCE.hedge;
  const side = ENTRANCE.rampSide;
  return { line: [localToWorld(spot, [rampEnd + side * gap, out]), localToWorld(spot, [rampEnd + side * (gap + length), out])], scale, lift };
}

export function nameWallBed() {
  const { stone, plinth } = NAME_WALL;
  const depth = plinth[2] - stone[2] - 0.3;
  return { depth, centre: plinth[2] / 2 - 0.15 - depth / 2 };
}

function bedHedge(spot) {
  const z = nameWallBed().centre;
  const half = NAME_WALL.stone[0] / 2;
  return { line: [localToWorld(spot, [-half, z]), localToWorld(spot, [half, z])], scale: NAME_WALL.bed.scale, lift: NAME_WALL.bed.lift };
}

function boardHedge(spot) {
  const half = BOARD.bed[0] / 2 - BOARD.hedge.scale;
  return { line: [localToWorld(spot, [-half, 0]), localToWorld(spot, [half, 0])], scale: BOARD.hedge.scale, lift: BOARD.hedge.lift };
}

// 見 docs/技術規範.md 第 9 節第 148 條「信義樓前花台」。
function planterHedge({ ring, boxHedge }) {
  const [a, b, c, d] = ring;
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const inset = PLANTER.wall + PLANTER.hedge.scale;
  const [start, end] = [mid(a, b), mid(c, d)];
  const length = Math.hypot(end[0] - start[0], end[1] - start[1]);
  const step = [(end[0] - start[0]) / length, (end[1] - start[1]) / length];
  const line = [[start[0] + step[0] * inset, start[1] + step[1] * inset], [end[0] - step[0] * inset, end[1] - step[1] * inset]];
  return { line, scale: PLANTER.hedge.scale, lift: PLANTER.hedge.lift, ...(boxHedge ?? {}) };
}

export function hedgeRuns(gates) {
  return [...gates.entrances.map(entranceHedge), ...gates.nameWalls.map(bedHedge), ...gates.boards.map(boardHedge), ...gates.planters.map(planterHedge), ...gates.hedges, ...gates.bounds.flatMap(boundHedges), ...gates.mosGates.flatMap(mosGateHedges), ...gates.walls.flatMap(outerWallGreens), ...gates.recHalls.flatMap(recHallHedges), ...gates.southLanes.flatMap(southLaneHedges)];
}
