import { QUALITY } from "../quality.js";
import { YAW_ALONG, slab, spot } from "../city/minquanFrame.js";

const f = Object.freeze;
const FULL = QUALITY.id !== "low";
const list = (...items) => f(items.map((item) => f(item)));

export const NORTH = f({ nose: 399, end: 604, reach: 610, middle: 0.975, half: 3.025, east: f({ centre: 8.65, yellow: 4.4, divider: 7.3, edge: 10.2, kerb: 13.2, bay: 11.35 }), west: f({ centre: -7.05, yellow: -2.78, divider: -6.35, edge: -8.65, kerb: -11.6, bay: -9.8 }) });

export const NORTH_LINES = f({ west: spot(NORTH.reach, NORTH.west.centre), east: spot(NORTH.reach, NORTH.east.centre) });
export const NORTH_ISLAND = f({ from: NORTH.nose, to: NORTH.end, head: 3, tail: 3, middle: NORTH.middle, half: NORTH.half, ground: "medianLitter" });
const inner = f([NORTH.middle - NORTH.half + 0.1, NORTH.middle + NORTH.half - 0.1]);
export const NORTH_LEAVES = list(slab(400.4, 500, ...inner));
export const NORTH_BARE = list({ ring: slab(400, 615, -16, 24) });

const BROAD = f(["broadfork", "broadbend"]);
const TREE_ROW = [[402, 1.4, 0.85, 0], [402.7, 2.3, 0.8, 140], [417.4, 1.6, 1.05, 20], [427.1, 2.3, 0.95, 200], [430.4, 1.7, 0.85, 90], [439.4, 1, 1, 0], [442.6, 1.1, 0.85, 200], [448.1, 1.4, 0.95, 90], [451, 1.7, 0.85, 250]];
const FAR_ROW = Array.from({ length: 22 }, (_, index) => [458.5 + index * 6.4, 0.6 + (index % 3) * 0.6, 1 + (index % 4) * 0.08, index * 70]);
const TURN = Math.PI / 180;
const broad = ([a, o, scale, turn], index) => ({ at: spot(a, o), kit: BROAD[index % 2], scale, yaw: Math.PI / 2 - YAW_ALONG + turn * TURN, dim: 0.74, free: true });
const planted = ([a, o, kit, scale, squash = 1, dim = 0.6]) => ({ at: spot(a, o), kit, scale, squash, dim, free: true, boxed: true });
const COURT = [[436.5, 24.5, "round", 1.15, 1, 0.95], [442.5, 23.6, "round", 1.25, 1, 0.95], [449, 24.4, "round", 1.15, 1, 0.95], [440, 38, "round", 1.3, 1, 0.9], [447.5, 41, "round", 1.15, 1, 0.9], [436.5, 50, "round", 1.2, 1, 0.8], [401.5, 16.6, "round", 0.9], [408, 17.4, "round", 1], [414, 16.8, "broadfork", 0.62]];
const WEST = [[444, -22.5, "round", 2.35, 0.95], [440.4, -12.9, "round", 1.15, 0.9], [451, -25, "round", 2.05], [462, -15.2, "round", 1.35], [470, -15.6, "round", 1.55], [480, -15.4, "round", 1.4], [391, -13.4, "round", 0.8, 0.5]];
const BESIDE = Array.from({ length: 12 }, (_, index) => [490 + index * 10, index % 2 ? 16 : 16.8, "round", 1.25 + (index % 3) * 0.15]);
const BESIDE_WEST = Array.from({ length: 12 }, (_, index) => [490 + index * 10, index % 2 ? -14.6 : -15.4, "round", 1.3 + (index % 3) * 0.15]);
const CLOSE = Array.from({ length: 9 }, (_, index) => [613 + (index % 2) * 5, -15 + index * 4.2, "round", 1.9 + (index % 3) * 0.15, 1.1]);
export const NORTH_TREES = f((FULL ? [...[...TREE_ROW, ...FAR_ROW].map(broad), ...[...COURT, ...WEST, ...BESIDE, ...BESIDE_WEST, ...CLOSE].map(planted)] : CLOSE.filter((_, index) => index % 2 === 0).map(planted)).map((item) => f(item)));
export const NORTH_SPOTS = f(TREE_ROW.map(([a, o]) => spot(a, o)));
export const NORTH_LAMPS = list(spot(453.2, 1.9), spot(490, 1.4), spot(527, 1.4), spot(564, 1.4));

const mark = (kind, from, to, width, extra = {}) => ({ kind, from: spot(...from), to: spot(...to), width, pitch: 0, tone: null, filled: null, park: null, ...extra });
const YELLOW = f({ tone: "yellow" });
const laneLines = ({ yellow, edge }, to = NORTH.end) => [mark("line", [402, yellow], [to, yellow], 0.13, YELLOW), mark("line", [402, edge], [to, edge], 0.17)];
const SPLIT = f({ width: 0.2, on: 4, every: 10 });
const dashes = (from, to, o) => Array.from({ length: Math.floor((to - from) / SPLIT.every) + 1 }, (_, index) => from + index * SPLIT.every).map((a) => mark("line", [a, o], [Math.min(to, a + SPLIT.on), o], SPLIT.width));
const splits = (to = NORTH.end) => [mark("line", [402, NORTH.west.divider], [422.4, NORTH.west.divider], SPLIT.width), mark("line", [423.8, NORTH.west.divider], [437.4, NORTH.west.divider], SPLIT.width), ...dashes(443.6, to, NORTH.west.divider), ...dashes(404, to, NORTH.east.divider)];
const row = (from, to, o, parked, pitch = 6.2) => [mark("bays", [from, o], [to, o], 2.3, { pitch, filled: [], park: "kerbside" }), ...Object.entries(parked).map(([park, filled]) => mark("loose", [from, o], [to, o], 2.3, { pitch, filled, park }))];
const single = (a, o, park, length = 5) => mark("loose", [a - length / 2, o], [a + length / 2, o], 2, { pitch: length - 0.1, filled: [0], park });
const CROSSING = [mark("zebra", [395.6, -11.3], [395.6, 13], 3.3), mark("line", [401.7, -8.6], [401.7, -2.8], 0.4)];
const LOW_END = 455;
const LOW_MARKS = list(...splits(LOW_END), ...laneLines(NORTH.west, LOW_END), ...laneLines(NORTH.east, LOW_END), ...CROSSING);
const FULL_MARKS = list(
  ...splits(), ...laneLines(NORTH.west), ...laneLines(NORTH.east), ...CROSSING,
  mark("box", [417.5, 11.75], [430.5, 11.75], 2.7, YELLOW), mark("box", [453, 11.75], [468, 11.75], 2.7, YELLOW),
  ...row(403, 415.4, NORTH.east.bay, { taxi: [0, 1] }), single(426.6, 11.6, "minwuBlue"), single(432.4, 11.7, "eastWhite"),
  ...row(470, 594, NORTH.east.bay, { paleSedan: [0, 3, 8], roadSuv: [1, 6], darkSedan: [4, 10], roadSedan: [2, 9] }),
  ...row(432.3, 401.3, NORTH.west.bay, { roadGrey: [1], eastWhite: [2], minwuBlue: [3], eastTruck: [4] }),
  ...row(592, 449, NORTH.west.bay, { paleSedan: [14, 18, 21], roadSuv: [11, 16, 22], darkSedan: [13, 19], roadSedan: [15, 20] }),
  mark("loose", [434.6, -13.4], [440.4, -13.4], 1.9, { pitch: 0.85, filled: [0, 1, 2, 4], park: "darkScooter" }),
  mark("loose", [406, -13.3], [413.6, -13.3], 1.9, { pitch: 0.95, filled: [0, 1, 3, 4, 6], park: "eighthRow" }),
);
export const NORTH_MARKS = FULL ? FULL_MARKS : LOW_MARKS;

const weave = f({ cell: 0.3, every: 4, wide: 2, dark: 0.14, each: f([0.9, 1.05]), joint: 0.05, seam: 0.4, fade: f([14, 40]) });
const CHECKER = f({ texture: "concrete_pavement", tint: 0xd8dade, tile: 2.4, weave });
const PLAIN = f({ texture: "concrete_pavement", tint: 0xc6ccd0, tile: 2.4 });
const PEBBLE = f({ texture: "large_grey_tiles", tint: 0xf2f6fa, tile: 1.4 });
const TAR = f({ texture: "asphalt_02", tint: 0x6c6e70, tile: 2.6 });
const ANYWHERE = f([-999, 999, -999, 999]);
const walk = (a0, a1, from, to, paving, extra = {}) => ({ path: f([spot(a0, 0), spot(a1, 0)]), from, to, clip: ANYWHERE, paving, kerb: false, ...extra });
const { east, west } = NORTH;
export const NORTH_WALKS = list(
  walk(398, NORTH.end, west.kerb, west.kerb - 0.45, PLAIN, { kerb: true }), walk(404, 446, west.kerb - 0.45, -15.2, CHECKER), walk(446, NORTH.end, west.kerb - 0.45, -15.6, PLAIN),
  walk(394.5, 404, west.kerb - 0.45, -16.4, PLAIN), walk(407.4, 421, -15.2, -17, CHECKER), walk(421, 447, -15.2, -24.6, TAR, { lift: 0.06 }),
  walk(400, 417, east.kerb, east.kerb + 0.45, PLAIN, { kerb: true }), walk(431, 453, east.kerb, east.kerb + 0.45, PLAIN, { kerb: true }), walk(500, NORTH.end, east.kerb, east.kerb + 0.45, PLAIN, { kerb: true }),
  walk(400, 417, east.kerb + 0.45, 30, PEBBLE), walk(431, 453, east.kerb + 0.45, 17, PEBBLE), walk(500, NORTH.end, east.kerb + 0.45, 17.5, PLAIN),
);
export const NORTH_DRIVES = f([slab(379.6, 398.6, -11.5, 12.6), slab(417, 431, 12.6, 57), slab(431, 454, 56, 61), slab(453, 500, 12.8, 33.5)].map((ring) => f({ ring })));
export const NORTH_GARDEN = f(slab(433, 452, 17.2, 55.5));
export const NORTH_GONE = list([230.4, -366], [244.9, -366], [124.6, -406.7], [202.1, -406.7], [222.4, -406.7], [237, -406.7], [254.6, -406.7], [275, -406.7], [165.7, -401], [182, -401]);

const closed = (ring) => f([...ring, ring[0]]);
const block = (a0, a1, o0, o1, levels) => ({ name: null, use: "yes", levels, ring: closed(slab(a0, a1, o0, o1)) });
const NEAR_BLOCKS = [[503, 524, 20, 33, 4], [455, 474, -31, -18.5, 3]];
const FAR_BLOCKS = [[528, 552, 20.5, 33, 3], [478, 500, -32, -18.5, 4], [506, 530, -30, -18, 3]];
export const NORTH_BLOCKS = list(...[...NEAR_BLOCKS, ...(FULL ? FAR_BLOCKS : []), [622, 636, -26, 24, 4]].map((row) => block(...row)));
