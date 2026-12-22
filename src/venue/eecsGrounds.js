// 規則見 docs/技術規範.md 第 9 節第 186 條：資電館四周的可走面、擋邊、實體、綠籬（尺寸從 city/eecsHallConfig.js 換算成世界座標）。
import { EECS_GROUNDS } from "../city/eecsGroundsConfig.js";
import { EECS } from "../city/eecsHallConfig.js";
import { worldOf } from "../city/eecsHallParts.js";

const list = (items) => Object.freeze(items.map((item) => Object.freeze(item)));
const HALF_TURN = Math.PI / 2;
const mid = ([a, b]) => (a + b) / 2;
const half = ([a, b]) => Math.abs(b - a) / 2;
const reach = (range) => Object.freeze([-half(range), half(range)]);
const ringAt = (points) => Object.freeze(points.map(worldOf));
const rect = ([x0, x1], [z0, z1]) => ringAt([[x0, z0], [x1, z0], [x1, z1], [x0, z1]]);
const flat = (xs, zs, y) => ({ at: worldOf([mid(xs), mid(zs)]), yaw: EECS.tilt, x: reach(xs), z: reach(zs), low: y, high: y, steps: 0, lowSide: 1 });
const southFlight = (xs, zs, high, steps) => ({ ...flat(xs, zs, high), low: 0, steps });
const sideFlight = (xs, zs, high, steps, lowSide) => ({ at: worldOf([mid(xs), mid(zs)]), yaw: EECS.tilt + HALF_TURN, x: reach(zs), z: reach(xs), low: 0, high, steps, lowSide });

const W = EECS.westEntry;
const westX = (t) => EECS.west.x - t;
function westPads() {
  const spans = ([t0, t1]) => [westX(t1), westX(t0)];
  return [
    flat(spans([-EECS.back, W.landing]), W.z, W.floor),
    ...W.treads.map(({ out, y }) => flat(spans(out), W.stairZ, y)),
    sideFlight(spans(W.rampOut), W.rampZ, W.floor, 0, -1),
  ];
}

const S = EECS.southEntry;
const G = EECS.southGate;
const E = EECS.eastEntry;
const southZ = (t) => EECS.south.z + t;
const eastX = (t) => EECS.east.x + t;
const flightEnd = ({ count, run }) => count * run;

function otherPads() {
  const front = S.out - 0.3;
  return [
    flat([S.x[0] - S.post / 2, S.side[1]], [southZ(-EECS.back), southZ(front)], S.floor),
    southFlight([S.x[0] + S.post, S.x[1] - 0.3], [southZ(front), southZ(front + flightEnd(S.stairs))], S.floor, S.stairs.count),
    flat(G.stairX, [southZ(-EECS.back), southZ(G.landing)], G.floor),
    southFlight(G.stairX, [southZ(G.landing), southZ(G.landing + flightEnd(G.stairs))], G.floor, G.stairs.count),
    flat([eastX(-EECS.back), eastX(E.out)], E.z, E.floor),
    sideFlight([eastX(E.out), eastX(E.out + flightEnd(E.stairs))], E.stairZ, E.floor, E.stairs.count, 1),
  ];
}

function edges() {
  const front = southZ(S.out - 0.3);
  const line = (...points) => ringAt(points);
  return [
    line([westX(0), W.z[0]], [westX(W.landing), W.z[0]]),
    line([westX(W.landing), W.rampZ[1] + 0.35], [westX(W.landing), W.z[1]], [westX(0), W.z[1]]),
    line([westX(W.landing), W.rampZ[1] + 0.35], [westX(W.rampOut[1] - 1.5), W.rampZ[1] + 0.35]),
    line([S.x[0] - S.post / 2, southZ(0)], [S.x[0] - S.post / 2, front], [S.x[0] + S.post / 2, front]),
    line([S.x[1], front], [S.side[1], front], [S.side[1], southZ(0)]),
    line([G.stairX[0] - 0.1, southZ(0)], [G.stairX[0] - 0.1, southZ(G.landing + 1)]),
    line([eastX(E.out), E.stairZ[0] - 0.2], [eastX(E.out + 1.2), E.stairZ[0] - 0.2]),
    line([eastX(E.out), E.stairZ[1] + 0.3], [eastX(E.out + 1.2), E.stairZ[1] + 0.3]),
  ];
}

function solids() {
  const doorSide = eastX(E.out - 0.6);
  const { fence } = EECS;
  return [
    rect([S.side[0], S.side[1]], [southZ(0), southZ(S.sideOut)]),
    rect(G.cheek, [southZ(0), southZ(G.landing + flightEnd(G.stairs) + 0.4)]),
    rect([eastX(0), doorSide], [E.z[0], E.z[0] + E.side]),
    rect([eastX(0), doorSide], [E.z[1] - E.side, E.z[1]]),
    rect(fence.x, [fence.z - 0.4, fence.z + 0.4]),
  ];
}

const hedges = () => Object.values(EECS_GROUNDS.hedge).flatMap(({ box, tint, lines }) => lines.map((line) => ({ line, box, tint, scale: 1, lift: 0 })));

function hedgeSolids() {
  const { low, bush } = EECS_GROUNDS.hedge;
  return [low, bush].flatMap(({ box, lines }) => lines.map(([[x0, z0], [x1, z1]]) => {
    const length = Math.hypot(x1 - x0, z1 - z0);
    const [nx, nz] = [(-(z1 - z0) / length) * (box.width / 2), ((x1 - x0) / length) * (box.width / 2)];
    return [[x0 - nx, z0 - nz], [x1 - nx, z1 - nz], [x1 + nx, z1 + nz], [x0 + nx, z0 + nz]];
  }));
}

export const eecsSign = () => ({ key: "eeName", at: worldOf([westX(W.wall + 0.09), mid(W.sign.z)]), yaw: EECS.tilt - HALF_TURN });

export function eecsGroundSite() {
  return Object.freeze({
    view: EECS_GROUNDS.view,
    stepPads: list([...westPads(), ...otherPads()]),
    edgeStops: Object.freeze(edges()),
    solids: list([...solids(), ...hedgeSolids()]),
    hedges: list(hedges()),
    plates: list([eecsSign()]),
    stops: list([...EECS_GROUNDS.bowls.map(({ at }) => at), EECS_GROUNDS.table.at]),
  });
}
