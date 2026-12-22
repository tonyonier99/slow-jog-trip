import { MOS_CAMPUS as C } from "./mosCampusConfig.js";
import { INNER_TOP, worldOf } from "./mosGateKit.js";

// 規則見 docs/技術規範.md 第 9 節第 196 條「可走」：校內緩坡廣場、斜梯與二樓平台的高度，矮牆、花台、坡道口與梯邊的擋人範圍。
const QUARTER = Math.PI / 2;
const NUDGE = 0.22;
const sorted = ([a, b]) => Object.freeze([Math.min(a, b), Math.max(a, b)]);
const mid = ([a, b]) => (a + b) / 2;
const reach = ([a, b]) => Object.freeze([-Math.abs(b - a) / 2, Math.abs(b - a) / 2]);
const rect = ([x0, x1], [z0, z1]) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

export function campusPads(spot) {
  const { stair, north: { landing }, slope } = C;
  const flat = (x, z, low, high) => ({ at: spot.at, yaw: spot.yaw, x: sorted(x), z: sorted(z), low, high, steps: 0, lowSide: -1 });
  const flight = { at: worldOf(spot)([mid(stair.x), mid(stair.z)]), yaw: spot.yaw + QUARTER, x: reach(stair.z), z: reach(stair.x), low: stair.base, high: stair.top, steps: stair.steps, lowSide: 1 };
  return [flight, flat(landing.x, landing.z, stair.top, stair.top), flat(slope.x, slope.z, 0, INNER_TOP)];
}

export function campusSolids() {
  const { slope, planter, piers, south } = C;
  const { ramp, planter: base, flight } = south;
  return [
    rect(slope.wall.x, slope.wall.z),
    rect(planter.x, planter.z),
    rect(planter.back.x, planter.back.z),
    ...piers.map(({ x, z }) => rect(x, z)),
    rect([ramp.hood.x[0], ramp.x[1]], ramp.hood.z),
    rect(base.x, base.z),
    rect(flight.x, sorted([flight.from, flight.to])),
  ];
}

export const campusStops = () => [
  ...C.deck.posts.map((x) => ({ at: [x, C.deck.post.z], radius: C.deck.post.radius })),
  { at: C.south.arch.foot, radius: C.south.arch.width / 2 },
];

export function campusEdgeLines() {
  const { stair: { x: [foot, top], z: [east, west], end }, north: { landing, store } } = C;
  return [
    [[foot, east - NUDGE], [end, east - NUDGE]],
    [[foot, west + NUDGE], [top, west + NUDGE]],
    [[store.x[1] + NUDGE, west + NUDGE], [store.x[1] + NUDGE, store.z[1]]],
    [[top, landing.z[1] + NUDGE], [end, landing.z[1] + NUDGE]],
    [[end - NUDGE, east], [end - NUDGE, landing.z[1]]],
  ];
}

export function campusHedges(spot) {
  const world = worldOf(spot);
  return C.hedges.map(({ from, to, scale, lift }) => ({ line: [world(from), world(to)], scale, lift, tint: C.hedgeTint }));
}
