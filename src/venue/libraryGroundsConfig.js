// 規則見 docs/技術規範.md 第 9 節第 180 條：圖書館西面入口與東面坡道的可走面、擋邊、實體與花台綠籬，尺寸全部從 city/libraryHallConfig.js 換算成世界座標。
import { LIB_EAST } from "../city/libraryEastConfig.js";
import { LIBRARY_HALL } from "../city/libraryHallConfig.js";

const at = (x, z) => Object.freeze([x, z]);
const span = (a, b) => Object.freeze([Math.min(a, b), Math.max(a, b)]);
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));
const ACROSS_X = Math.PI / 2;
const HEDGE = Object.freeze({ scale: 0.6, inset: 0.5 });

const pad = (centre, yaw, xs, zs, low, high, steps, lowSide) => ({ at: centre, yaw, x: Object.freeze(xs), z: Object.freeze(zs), low, high, steps, lowSide });
const rect = ([x0, x1], [z0, z1]) => Object.freeze([at(x0, z0), at(x1, z0), at(x1, z1), at(x0, z1)]);

const W = LIBRARY_HALL.west;
const westX = (t) => W.wallX - t;
const westZ = (s) => W.near[1] + s;
const westXs = ([t0, t1]) => span(westX(t0), westX(t1));
const westZs = ([s0, s1]) => span(westZ(s0), westZ(s1));
const mid = ([a, b]) => (a + b) / 2;
const half = ([a, b]) => Math.abs(b - a) / 2;

function westPads() {
  const { landing, stair } = W;
  const steps = [landing.out[1], landing.out[1] + stair.run * stair.count];
  const lane = (out) => at(mid(westXs(out)), W.near[1]);
  return [
    pad(lane(landing.out), ACROSS_X, [-landing.half, landing.half], [-half(landing.out), half(landing.out)], landing.top, landing.top, 0, 1),
    pad(lane(steps), ACROSS_X, [-stair.half, stair.half], [-half(steps), half(steps)], 0, landing.top, stair.count, -1),
  ];
}

function westSolids() {
  const cheekOut = [W.cheeks[0].out[0], W.cheeks[W.cheeks.length - 1].out[1]];
  const cheeks = [[W.stair.half, W.landing.half], [-W.landing.half, -W.stair.half]];
  return [
    ...W.planters.map(({ span: s, out }) => rect(westXs([0, out[1]]), westZs(s))),
    ...cheeks.map((s) => rect(westXs(cheekOut), westZs(s))),
  ];
}

function westEdges() {
  const t = mid(W.well.out);
  const [z0, z1] = westZs(W.well.span);
  return [Object.freeze([at(westX(0), z0), at(westX(t), z0), at(westX(t), z1), at(westX(0), z1)])];
}

const westHedges = () =>
  W.planters.map(({ span: s, out, top }) => {
    const [z0, z1] = westZs(s);
    const x = westX(mid(out));
    return { line: Object.freeze([at(x, z0 + HEDGE.inset), at(x, z1 - HEDGE.inset)]), scale: HEDGE.scale, lift: top };
  });

const E = LIB_EAST;
const P = E.porch;
const eastX = (t) => E.wallX + t;
const eastZ = (s) => E.near[1] - s;
const eastXs = ([t0, t1]) => span(eastX(t0), eastX(t1));
const eastZs = ([s0, s1]) => span(eastZ(s0), eastZ(s1));
const eastRect = (s, t) => rect(eastXs(t), eastZs(s));
const centred = (s, t) => at(mid(eastXs(t)), mid(eastZs(s)));
const reachOf = (range) => [-half(range), half(range)];
const stairLength = E.stair.run * E.stair.count;
const stairOut = [E.stair.from, E.stair.from + stairLength];
const stairFoot = [E.stair.left[0], E.stair.right[0] + E.stair.right[1]];
const bend = ([from, spread], share) => from + spread * share * share;

function eastPads() {
  const flat = (s, t) => pad(centred(s, t), 0, reachOf(t), reachOf(s), P.floor, P.floor, 0, 1);
  const { ramp, landing, stair } = E;
  return [
    flat(P.s, [E.gap.t, P.t[1]]),
    flat(landing.s, landing.t),
    pad(centred(ramp.s, ramp.t), 0, reachOf(ramp.t), reachOf(ramp.s), 0, P.floor, 0, 1),
    pad(centred(stairFoot, stairOut), ACROSS_X, reachOf(stairFoot), reachOf(stairOut), 0, P.floor, stair.count, 1),
  ];
}

function cheekSolids() {
  const { right, from } = E.stair;
  const { parts, width } = E.cheek;
  const point = (index) => ({ s: bend(right, index / parts), t: from + (stairLength * index) / parts });
  return Array.from({ length: parts }, (_, index) => {
    const [a, b] = [point(index), point(index + 1)];
    return eastRect([a.s, Math.max(b.s, a.s + width)], [a.t, b.t]);
  });
}

function eastSolids() {
  const reach = E.face + E.proud.brick;
  const wall = E.wall.profile;
  return [
    ...E.wings.map((s) => eastRect(s, [0, reach])),
    eastRect([wall[0][0], wall[wall.length - 1][0]], E.wall.t),
    ...cheekSolids(),
  ];
}

function eastEdges() {
  const fence = (s, t) => Object.freeze([at(eastX(t[0]), eastZ(s[0])), at(eastX(t[0]), eastZ(s[1])), at(eastX(t[1]), eastZ(s[1])), at(eastX(t[1]), eastZ(s[0]))]);
  return E.planters.map(({ s, t }) => fence(s, t));
}

const eastHedges = () =>
  E.planters.flatMap(({ s, t }) =>
    [t[0] + E.hedge.inset, t[1] - E.hedge.inset].map((out) => ({ line: Object.freeze([at(eastX(out), eastZ(s[0] + E.hedge.end)), at(eastX(out), eastZ(s[1] - E.hedge.end))]), scale: E.hedge.scale, lift: E.planter.height })),
  );

export const LIBRARY_TREES = Object.freeze(E.trees.map(({ s, t, ...tree }) => Object.freeze({ at: at(eastX(t), eastZ(s)), ...tree })));

export function libraryGroundSite() {
  return {
    view: 120,
    stepPads: list(...westPads(), ...eastPads()),
    edgeStops: Object.freeze([...westEdges(), ...eastEdges()]),
    solids: Object.freeze([...westSolids(), ...eastSolids()]),
    hedges: list(...westHedges(), ...eastHedges()),
  };
}
