// 見 docs/技術規範.md 第 9 節第 172 條。
const at = (x, z) => Object.freeze([x, z]);
const path = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));
const arc = (cx, cz, radius, from, to) => Object.freeze({ arc: at(cx, cz), radius, from, to });
const look = (tint, roughness, extra = {}) => Object.freeze({ tint, roughness, metalness: 0, weather: null, ...extra });

export const WEST_LOOK = Object.freeze({
  westBrick: look(0xb26a55, 0.9, { texture: "brick_4", meters: 1.6, gain: 1.1, flat: true }),
  westTile: look(0xbab6ae, 0.9, { texture: "concrete_pavers", meters: 1.8, gain: 1.35, flat: true }),
  westSett: look(0x9d9b96, 0.9, { texture: "concrete_pavers", meters: 1.4, gain: 1.2, flat: true }),
  westRed: look(0xb8302a, 0.75),
  westGreen: look(0x3d9a74, 0.8),
  westWhite: look(0xeeeee8, 0.8),
  westYellow: look(0xe2b62c, 0.8),
  westAsphalt: look(0x8a8a88, 0.9, { texture: "asphalt_02", meters: 6, gain: 1.0, flat: true }),
  westGateMetal: look(0xc9cbcc, 0.45, { metalness: 0.55 }),
  westBox: look(0x9a9d9b, 0.6, { metalness: 0.3 }),
});

export const WEST_SHADELESS = Object.freeze(["westBrick", "westTile", "westSett", "westRed", "westGreen", "westWhite", "westYellow", "westAsphalt"]);

const ARC_SIDES = 6;
const halfRound = (cx, cz, radius, from) => Array.from({ length: ARC_SIDES + 1 }, (_, index) => {
  const angle = ((from + (180 * index) / ARC_SIDES) * Math.PI) / 180;
  return at(cx + radius * Math.cos(angle), cz + radius * Math.sin(angle));
});
const stadium = ([x0, x1], [z0, z1]) => {
  const radius = (x1 - x0) / 2;
  const cx = (x0 + x1) / 2;
  return Object.freeze([...halfRound(cx, z0 + radius, radius, 180), ...halfRound(cx, z1 - radius, radius, 0)]);
};

export const WEST_GATE = Object.freeze({
  planter: stadium([-273.4, -271.0], [214.5, 226.5]),
  boxes: Object.freeze({ from: at(-271.0, 257.6), along: Object.freeze([0, 1]), count: 5, size: Object.freeze([0.55, 1.15, 0.75]), gap: 0.12, band: 0.18, over: 0.02, look: "westBox", bandLook: "westYellow" }),
  kerb: Object.freeze({ width: 0.16, height: 0.14 }),
  kerbs: Object.freeze([
    path(at(-281.4, 200), at(-281.3, 223.7), arc(-285.3, 223.7, 4, 0, 90), at(-300, 227.7)),
    path(at(-300, 236.7), arc(-284.7, 240.7, 4, 270, 360), at(-280.7, 250.9), at(-277.8, 292.3)),
    path(at(-274.3, 200), at(-274.2, 226.7), arc(-272.2, 226.7, 2, 180, 90), at(-268.5, 228.7)),
    path(at(-268.5, 237.2), at(-271.7, 237.2), arc(-271.7, 239.2, 2, 270, 180), at(-273.8, 250.9), at(-270.8, 292.3)),
  ]),
  asphalt: Object.freeze({
    lift: 0.043,
    rings: Object.freeze([
      path(at(-281.4, 200), at(-274.3, 200), at(-273.7, 251), at(-280.7, 251)),
      path(at(-274.3, 228.7), at(-263.8, 228.7), at(-263.8, 237.2), at(-274.3, 237.2)),
    ]),
  }),
  sidewalks: Object.freeze([
    Object.freeze({ look: "westTile", ring: path(at(-281.4, 200), at(-281.3, 223.7), arc(-285.3, 223.7, 4, 0, 90), at(-300, 227.7), at(-300, 221), at(-283.6, 221), at(-283.8, 200)) }),
    Object.freeze({ look: "westTile", ring: path(at(-300, 236.7), arc(-284.7, 240.7, 4, 270, 360), at(-280.7, 250.9), at(-277.8, 292.3), at(-280.5, 292.3), at(-281.1, 277), at(-281.4, 268.5), at(-282.9, 268.5), at(-284.4, 250), at(-285.2, 242.9), at(-300, 242.9)) }),
    Object.freeze({ look: "westBrick", ring: path(at(-274.3, 200), at(-274.2, 226.7), arc(-272.2, 226.7, 2, 180, 90), at(-268.5, 228.7), at(-268.5, 200)) }),
    Object.freeze({ look: "westBrick", ring: path(at(-268.5, 237.2), at(-271.7, 237.2), arc(-271.7, 239.2, 2, 270, 180), at(-273.8, 250.9), at(-270.8, 292.3), at(-270.5, 300), at(-268.4, 300), at(-268.6, 292), at(-270.6, 251), at(-268.5, 247.2)) }),
  ]),
  paving: Object.freeze({ lift: 0.06 }),
  setts: Object.freeze({ look: "westSett", lift: 0.046, ring: path(at(-296, 227.7), at(-286.5, 227.7), at(-286.5, 236.7), at(-296, 236.7)) }),
  paint: Object.freeze({ y: 0.05, thick: 0.012 }),
  crossings: Object.freeze([Object.freeze({ x: Object.freeze([-286.5, -283.3]), z: Object.freeze([227.9, 236.5]), bars: "x" })]),
  crossing: Object.freeze({ bar: 0.45, gap: 0.45, rim: 0.25 }),
  centreLine: Object.freeze({ x: Object.freeze([-300, -290.2]), z: 232.2, width: 0.12, gap: 0.12 }),
  words: Object.freeze([Object.freeze({ key: "slowRoad", at: at(-284.6, 234.4), size: Object.freeze([2.6, 3.8]), yaw: -Math.PI / 2 })]),
  accordion: Object.freeze({ from: at(-266.6, 237.0), to: at(-266.6, 233.6), height: 1.55, folds: 14, bar: 0.04, rail: 0.06, look: "westGateMetal" }),
});

export const WEST_WALK = Object.freeze([Object.freeze([-306, 222, -291, 242]), Object.freeze([-281, 290, -268.6, 322])]);

export const WEST_ROAD_WIDTHS = Object.freeze([
  Object.freeze({ start: at(-274.3, 292.3), next: at(-277.3, 250.9), laneWidth: 7 }),
  Object.freeze({ start: at(-284.9, 232.2), next: at(-277.1, 232.4), laneWidth: 9 }),
]);

const EAST = Object.freeze([1, 0]);
const keepOut = (x0, z0, x1, z1) => Object.freeze({ rect: Object.freeze([x0, z0, x1, z1]), back: EAST });
export const WEST_STALL_KEEP_OUT = Object.freeze([keepOut(-283, 110, -276, 207), keepOut(-274, 237, -268, 243)]);

export const WEST_OWN_CROSSINGS = Object.freeze([at(-284.9, 232.2)]);

export const WEST_SIGNALS = Object.freeze([Object.freeze({ added: true, posts: Object.freeze([Object.freeze({ at: at(-282.5, 238.6), yaw: Math.PI / 2 })]) })]);

export const WEST_EXTRA_ROADS = Object.freeze([
  Object.freeze({ class: "lane", name: "逢甲路", oneway: false, laneWidth: 9, noStalls: true, line: Object.freeze([at(-300, 232.1), at(-284.9, 232.2)]) }),
]);
