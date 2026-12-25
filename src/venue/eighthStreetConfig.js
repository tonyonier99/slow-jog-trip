import { QUALITY } from "../quality.js";
import { COAST_NORTH_PALMS } from "./coastNorthConfig.js";
import { LANE_FENCE, LANE_POLES } from "./laneStreetConfig.js";
import { NORTH_GONE } from "./northRoadConfig.js";

const f = Object.freeze;
const list = (...items) => f(items.map((item) => f(item)));
const FULL = QUALITY.id !== "low";
const EAST = f({ at: f([178.74, -350.31]), along: f([0.789, 0.6144]), side: f([-0.6144, 0.789]) });
const WEST = f({ at: f([180, -352]), along: f([0.8008, 0.5989]), side: f([-0.5989, 0.8008]) });
const round = (value) => Math.round(value * 100) / 100;
const pointIn = (frame) => (s, u) => f([0, 1].map((axis) => round(frame.at[axis] + frame.along[axis] * s + frame.side[axis] * u)));
export const eighthPoint = pointIn(EAST);
export const westPoint = pointIn(WEST);
const spots = (...pairs) => f(pairs.map(([s, u]) => eighthPoint(s, u)));
const westSpots = (...pairs) => f(pairs.map(([s, u]) => westPoint(s, u)));

const SECTION = f({ kerb: 5.15, line: 3.9, park: 4.2 });
const NODES = f({ west: f([182.3, -350]), lane: f([244.3, -302.7]), coast: f([313.7, -248.4]) });
export const EIGHTH_WIDTHS = list({ start: NODES.west, next: NODES.lane, width: SECTION.kerb * 2, line: f([NODES.west, eighthPoint(FULL ? -4 : 9, 0), NODES.lane, eighthPoint(157, 0), NODES.coast]) });
const LANE_AT = eighthPoint(81, 0);
export const EIGHTH_MOVES = list({ by: f(LANE_AT.map((value, axis) => round(value - NODES.lane[axis]))), at: NODES.lane });

const WEST_ROAD = f({ from: -31, to: -96, middle: 0.4, width: 11.6 });
export const EIGHTH_WEST_ROAD = f({ width: WEST_ROAD.width, line: westSpots([WEST_ROAD.from, WEST_ROAD.middle], [WEST_ROAD.to, WEST_ROAD.middle]) });
export const EIGHTH_WALK_AREA = f([118, -430, 226, -352]);

const REACH = 3.2;
const skipRow = (point, from, to, u) => Array.from({ length: Math.ceil((to - from) / 6) + 1 }, (_, index) => {
  const [x, z] = point(from + index * 6, u);
  return f([x - REACH, z - REACH, x + REACH, z + REACH]);
});
export const EIGHTH_PAINT_SKIP = f([...[-4.8, 0, 4.8].flatMap((u) => skipRow(eighthPoint, -2, 157, u)), ...[-5, 0.4, 5.8].flatMap((u) => skipRow(westPoint, -94, -32, u))]);
const TONE = f([1.16, 1.22, 1.28]);
export const EIGHTH_ROADS = f([
  f({ ...EAST, reach: f([-6, 160]), across: f([-5.2, 5.2]), fade: 3, tone: TONE }),
  f({ ...WEST, reach: f([-94, -31]), across: f([-5.4, 6.2]), fade: 3, tone: TONE }),
]);

const LINE = f({ thin: 0.12, edge: 0.15, stop: 0.4, gap: 0.3 });
const markIn = (point) => (kind, from, to, width, pitch = 0, extra = {}) => f({ kind, from: point(...from), to: point(...to), width, pitch, tone: null, filled: null, park: null, ...extra });
const spot = markIn(eighthPoint);
const westSpot = markIn(westPoint);
const RED = f({ tone: "red" });
const YELLOW = f({ tone: "yellow" });
const doubled = (mark, from, to, u) => [-1, 1].map((sign) => mark("line", [from, u + (sign * LINE.gap) / 2], [to, u + (sign * LINE.gap) / 2], LINE.thin, 0, YELLOW));
export const EIGHTH_CROSSING = spot("zebra", [-8.7, 2.6], [-8.7, -4.2], 2.8);
export const EIGHTH_LINES = f([
  spot("line", [-4.8, SECTION.line], [153, SECTION.line], LINE.edge),
  ...[[-4.8, 11.6], [21.6, 69.5], [90.5, 153]].map(([from, to]) => spot("line", [from, -SECTION.line], [to, -SECTION.line], LINE.edge)),
  ...doubled(spot, -4.4, 8, 0),
  spot("line", [-4.6, 0], [-4.6, -SECTION.line], LINE.stop),
  spot("line", [-9, 4.8], [-1.5, 4.8], LINE.edge, 0, RED), spot("line", [-6, -4.6], [11.2, -4.6], LINE.thin, 0, RED), spot("line", [64, -4.4], [68.2, -4.4], LINE.thin, 0, RED), spot("line", [68.2, -4.4], [69.5, -5], LINE.thin, 0, RED), spot("line", [149, 4.7], [155, 5], LINE.thin, 0, RED),
  spot("box", [11.7, -5.3], [21.5, -5.3], 3, 0.13, YELLOW), spot("box", [14, -9.6], [20.4, -9.6], 5.4, 0.13, YELLOW),
  spot("box", [106.5, -4.4], [113.5, -4.4], 1.4, 0.12, YELLOW),
  ...[-3.1, 4.55].map((u) => westSpot("line", [-94, u], [-38.7, u], LINE.edge)),
  ...doubled(westSpot, -94, -38.7, 0.7),
  westSpot("line", [-38.7, 0.8], [-38.7, 4.3], LINE.stop),
  westSpot("zebra", [-35.6, -2.6], [-35.6, 4.6], 2),
  westSpot("line", [-46, 6], [-36, 6], LINE.thin, 0, RED), westSpot("line", [-40.6, -4], [-34.4, -4.4], LINE.thin, 0, RED),
]);

const HALF = 2.45;
const carIn = (mark) => ([s, u, park, sign = 1]) => mark("loose", [s - HALF * sign, u], [s + HALF * sign, u], 2, HALF * 2 - 0.1, { filled: f([0]), park });
const row = (from, to, u, skip = [], pitch = 0.78) => {
  const count = Math.max(1, Math.floor(Math.abs(to - from) / pitch));
  return spot("loose", [from, u], [to, u], 1.9, pitch, { filled: f(Array.from({ length: count }, (_, index) => index).filter((index) => !skip.includes(index))), park: "eighthRow" });
};
const SCHOOL_CARS = [[15.4, 4.1, "minwuNavy"], [63.3, 4.15, "minwuRed"], [68.7, 4.15, "eastWhite"], [81, 4.15, "roadSuv"], [103.4, 4.15, "paleSedan"], [108.6, 4.15, "minwuBlue"], [114.2, 4.1, "eastWhite"], [121.4, 4.1, "roadSuv"], [127.4, 4.1, "eastWhite"], [133.4, 4.15, "eastWhite"], [138.8, 4.15, "minwuNavy"]];
const FAR_CARS = [[55, -4.15, "roadSedan"], [94, -4.15, "darkSedan"], [121.2, -4.1, "roadSuv"], [126.7, -4.1, "roadSuv"], [134, -4.15, "eastWhite"], [140.6, -4.15, "eastWhite"]];
const ARCADE_SCOOTERS = [[-50.4, -10.1], [-49.5, -10.2], [-53.8, -10.6], [-39.6, -10.2], [-37.9, -10.3]].map(([s, u]) => westSpot("loose", [s - 0.5, u], [s + 0.5, u], 1.9, 0.95, { filled: f([0]), park: "eighthRow" }));
const WEST_CARS = [[-41.6, -4.5, "roadSedan", -1], [-47.3, -4.2, "minwuRed", -1], [-53, -4.6, "roadSuv", -1], [-59.4, -4.6, "darkSedan"], [-48.3, 5.9, "minwuBlue"], [-56, 6.6, "paleSedan"], [-75, 5.8, "eastWhite"], [-81, 5.8, "paleSedan"]];
export const EIGHTH_CARS = f([
  ...[...SCHOOL_CARS, ...FAR_CARS].map(carIn(spot)), ...WEST_CARS.map(carIn(westSpot)),
  row(60.4, 45.4, SECTION.park, [6, 13]), row(78, 71.6, SECTION.park), row(100.4, 85, SECTION.park, [9, 10]), row(149, 141.6, SECTION.park),
  row(23, 34, -SECTION.park, [8]), row(35.4, 51.8, -SECTION.park, [5, 13]), row(58, 63.6, -SECTION.park), row(97.4, 105.8, -SECTION.park, [4]), row(114.6, 117.8, -SECTION.park), row(129.6, 131.4, -SECTION.park),
  row(23, 45, -11.1, [6, 15, 21]),
  ...(FULL ? ARCADE_SCOOTERS : []),
]);

const EVERYWHERE = f([80, 340, -440, -200]);
const paving = (texture, tint, tile) => f({ texture, tint, tile });
const PEBBLE = paving("large_grey_tiles", 0xf2f6fa, 1.4);
const DARK = paving("large_grey_tiles", 0x8e9296, 1.4);
const SLABS = paving("granite_tile_04", 0xccd2d0, 1.2);
const PAVERS = paving("granite_tile_04", 0xe2d8c4, 0.8);
const TAR = paving("asphalt_02", 0xaeb0b0, 2.6);
const CEMENT = paving("concrete_pavement", 0xc6ccd0, 2.4);
const SHOULDER = paving("asphalt_02", 0xdadad6, 2.6);
const LITTER = paving("scattered_leaves_009", 0x8a8272, 1.6);
const walkIn = (line) => (from, to, near, far, floor, extra = {}) => ({ path: line([from, 0], [to, 0]), from: near, to: far, clip: EVERYWHERE, paving: floor, kerb: false, ...extra });
const walk = walkIn(spots);
const westWalk = walkIn(westSpots);
const EDGE = f({ kerb: true, lift: 0.085 });
export const EIGHTH_SIDES = f({
  school: f(walk(59.6, 156, SECTION.kerb, 8.7, SLABS, { ...EDGE, grates: 11 })),
  far: f(walk(90, 156, -SECTION.kerb, -9, PAVERS, EDGE)),
  near: f(walk(21.4, 69.8, -SECTION.kerb, -12.9, PEBBLE, EDGE)),
});
const DARK_ROWS = [-6.4, -8.6, -10.8].map((u) => walk(-7, 11.8, u, u - 0.5, DARK, { lift: 0.09, fullOnly: true }));
const DARK_SQUARES = [-4.6, -1, 2.6, 6.2, 9.8].map((s) => walk(s, s + 0.9, -SECTION.kerb - 0.3, -13, DARK, { lift: 0.092, fullOnly: true }));
export const EIGHTH_WALKS = list(
  walk(-7, 11.8, -SECTION.kerb, -13.4, PEBBLE, EDGE), ...DARK_ROWS, ...DARK_SQUARES,
  walk(11.8, 21.4, -SECTION.kerb + 0.1, -16, TAR, { lift: 0.05 }),
  walk(59.6, 156, 8.7, 12.4, LITTER, { lift: 0.07 }),
  { ...westWalk(-95, -33, -5.3, -8.7, CEMENT), lift: 0.06, fullOnly: true },
  { ...westWalk(-95, -33, 6.1, 9.6, SHOULDER), lift: 0.06, fullOnly: true },
);

export const EIGHTH_WALLS = list(
  { line: spots([-6, -13.8], [3, -13.8], [10.4, -13], [12.6, -17]), kind: "yard", fullOnly: true },
);
export const EIGHTH_FENCE = f({ line: f([...spots([49.5, -8.1], [70.8, -8]), LANE_FENCE[0]]), height: 2.35 });
export const EIGHTH_BARS = spots([78.4, 10.3], [150.5, 10.2]);
export const EIGHTH_GREEN = spots([-6, -14], [3, -14], [10.2, -13.2], [12.4, -17], [12.4, -27], [-6, -27]);
export const EIGHTH_TOWN_GONE = list([200, -368], [213.7, -368], ...NORTH_GONE);

const treeIn = (point) => ([s, u, kit, scale, squash = 1, dim = 0.62]) => f({ at: point(s, u), kit, scale, squash, dim, free: true });
const HOSPITAL_TREES = [[-3.4, -7, "round", 0.95], [2, -7, "round", 1.05], [8.3, -6.9, "round", 1.2, 0.9], [28.8, -6.7, "round", 1.15], [36.4, -6.7, "round", 1.25], [44, -6.7, "round", 1.3], [51.8, -6.7, "round", 1.3], [59.6, -6.7, "round", 1.45], [66.4, -6.6, "round", 1.4], [92.2, -6.7, "round", 1.05], [98.2, -6.6, "round", 1.15], [104.4, -6.6, "round", 1.2], [116.4, -7.4, "round", 0.95, 0.9, 1.3], [126.4, -6.7, "spread", 1.15], [137, -6.7, "spread", 1.2]];
const PLAZA_TREES = [[-2, -18.4, "round", 1.3], [5, -17.4, "canopy", 1.2], [9.6, -21.5, "round", 1.35], [1.4, -24, "round", 1.5]];
const SCHOOL_TREES = [[82, 10.6, "round", 1.5], [87.4, 10.2, "canopy", 1.35], [92.4, 11, "round", 1.6], [98, 10.3, "round", 1.45], [103.6, 11, "round", 1.55], [109, 10.6, "canopy", 1.35], [115, 10.4, "round", 1.25, 0.9], [131.6, 9.8, "round", 1.15, 0.9], [138.4, 10.4, "round", 1.3], [149.4, 9.4, "round", 0.7, 0.9]];
const WEST_TREES = [[-38.6, 11.8, "round", 1.55, 1.05], [-43.6, 12.6, "round", 1.75, 1.05], [-49.4, 13.4, "round", 1.5], [-56, 12.4, "round", 1.45], [-61.2, 9.9, "banyan", 1.7], [-70.4, 9.6, "round", 1.35], [-79, 10, "round", 1.4], [-32, -5.6, "round", 0.95, 1.05]];
export const EIGHTH_CORNER_TREES = f([[56, -10.2, "round", 0.85], [62.8, -10.2, "round", 0.95], [69, -10.4, "round", 0.85]].map(([s, u, kit, scale]) => f([...eighthPoint(s, u), kit, scale])));
export const EIGHTH_TREES = f([...[...HOSPITAL_TREES, ...PLAZA_TREES, ...SCHOOL_TREES].map(treeIn(eighthPoint)), ...(FULL ? WEST_TREES.map(treeIn(westPoint)) : [])]);
const BUSH = f({ shift: 0.35, scale: f([0.7, 1.3]) });
const shrubs = (from, to, every, scale) => ({ from: eighthPoint(...from), to: eighthPoint(...to), every, scale, fullOnly: true, scatter: BUSH });
export const EIGHTH_SHRUBS = list(shrubs([84, 11], [113, 10.8], 3.4, 1.15), shrubs([116, 10.6], [124, 10.6], 1.3, 2.2), shrubs([140.6, 9.8], [150, 9.6], 1.6, 1.4), shrubs([-4.6, -14.6], [9.6, -14.2], 1.2, 1.1));
export const EIGHTH_PALMS = f(FULL ? [[-40.4, 8.3], [-53, 8.2]].map(([s, u]) => f({ from: westPoint(s, u), to: westPoint(s + 0.1, u), count: 1, scale: 1.15, fullOnly: true })).concat(COAST_NORTH_PALMS) : COAST_NORTH_PALMS);

const POLES = f({ east: f([[28, -5.6], [57.6, -5.7], [84.8, -5.4], [109, -6.2], [132, -6.4], [157, -6.6]]), west: f([[-95, -6.6], [-64, -6.6], [-34.7, -6.4]]) });
const SLOTS = f([[-0.8, 9.6], [0, 9.6], [0.8, 9.6], [0, 7.6], [0.2, 6.7]].map((slot) => f(slot)));
export const EIGHTH_POLES = list({ road: "民權八街", points: spots(...POLES.east), slots: SLOTS, transformers: f([1, 2]) }, { road: "民權八街", points: westSpots(...POLES.west), slots: SLOTS, transformers: f([2]) });
export const EIGHTH_LAMPS = f([eighthPoint(111, 6.7)]);
const SCHOOL_POLES = [[43.4, 6.7], [78, 6.7]];
export const EIGHTH_KIT = f({
  bands: f([...LANE_POLES, ...POLES.east.map(([s, u]) => eighthPoint(s, u)), ...POLES.west.map(([s, u]) => westPoint(s, u))]),
  posts: f(SCHOOL_POLES.map(([s, u]) => eighthPoint(s, u))),
  frame: f({ ...EAST }),
  gate: f({ s: f([15, 20.6]), u: -13.4, rails: f([2.05, 2.45]), post: 0.16, dash: 0.34, sign: f([17, 18.8]) }),
  portal: f({ s: f([14.4, 21.2]), u: -16.6, open: 2, top: 3.1, deep: 0.5 }),
  benches: f([f([3.6, -6.2]), f([-1.8, -8])]),
});

export const EIGHTH_TOWER_AT = f({ at: eighthPoint(72.5, -12.9), toward: eighthPoint(18, -12.9) });
export const EIGHTH_SCHOOL_AT = f({ at: eighthPoint(98, 17), toward: eighthPoint(133, 16.6) });
export const EIGHTH_FLATS_AT = f({ at: westPoint(-34.8, -8.6), toward: westPoint(-66, -8.6) });
