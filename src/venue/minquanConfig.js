import { QUALITY } from "../quality.js";
import { YAW_ALONG, slab, spot } from "../city/minquanFrame.js";
import { SCHOOL_SIDE_TREES, tieredTree } from "./minquanSchoolConfig.js";
import { HALL_TREES } from "./greyYardConfig.js";
import { CORNER_BANYAN, CORNER_LOW, CORNER_SCRUB, CORNER_TIERED } from "./trackCornerConfig.js";
import { NORTH_ISLAND, NORTH_LAMPS, NORTH_LEAVES, NORTH_MARKS, NORTH_SPOTS, NORTH_WALKS } from "./northRoadConfig.js";

const FULL = QUALITY.id !== "low";
const list = (...items) => Object.freeze(items);
const each = (rows, make) => Object.freeze(rows.map((row) => make(...row)));

export const SECTION = Object.freeze({
  lane: 7.05,
  carriage: 9.1,
  grass: 2.05,
  stone: Object.freeze({ centre: 2.27, size: Object.freeze([0.44, 0.17]) }),
  yellow: 2.78,
  divider: 6.35,
  edge: 8.65,
  kerb: 11.6,
  bay: 10.05,
});

export const MINQUAN_WIDTH = Object.freeze({ laneWidth: SECTION.carriage, noPaint: true, laneShift: Object.freeze({ car: -2.45, scooter: -1.6, bike: 0.45 }) });

const island = (from, to, head, tail) => Object.freeze({ from, to, head, tail });
const LITTER = (item) => Object.freeze({ ...item, ground: "medianLitter" });
export const ISLANDS = Object.freeze([
  Object.freeze({ ...island(-99.5, 39, 6, 2.05), ground: "medianLitter" }), island(66, 204, 2.05, 0), island(206.7, 208.7, 0, 1.6), LITTER(island(232.3, 256.2, 2.05, 0)), LITTER(island(258.9, 261.8, 0, 2.05)), LITTER(island(278.9, 282.8, 2.05, 0)),
  ...(FULL ? [LITTER(island(285.5, 379, 0, 2.05)), NORTH_ISLAND] : [LITTER(island(285.5, 366, 0, 0))]),
]);
const topOf = ({ from, to }) => slab(from + 0.6, to - 0.6, -1.95, 1.95);
export const LEAF_RINGS = Object.freeze(ISLANDS.filter(({ from, half }) => (from < 60 || from > 230) && !half).map(topOf).concat(FULL ? NORTH_LEAVES : []));
export const THIN_LEAF_RINGS = Object.freeze([slab(108, 203.4, -1.95, 1.95)]);
export const TALL_RINGS = Object.freeze(ISLANDS.filter(({ from }) => from > 60 && from < 230).map(topOf));
const REFUGES = list([204, 206.7], [256.2, 258.9], [282.8, 285.5]);
export const OPENINGS = each([[37, 68], [207, 234.4], [259.8, 280.9], ...(FULL ? [[377, 399.5]] : [])], (from, to) => slab(from, to, -2.6, 2.6));

const BED = Object.freeze({ near: 11.95, far: 14.6 });
export const BEDS = each([[-98, -85.2], [-82.3, -61.9], [-61.2, -38.4], [-31.3, -2.4], [12.2, 41.2], [46, 108], [109, 157.5], [162.5, 203]], (from, to) => slab(from, to, BED.near, BED.far));
export const FAR_BEDS = each([[-96, -40.4], [-25, 9], [21.5, 31.5], [88, 110], [112, 160], [160, 171], [173.4, 175.6], [178, 180.4], [183, 185.2], [187.6, 189.4], [192, 200], [241, 256], [262, 282], [291, 330], [331, 372]], (from, to) => slab(from, to, -13.4, -12));
export const SCHOOL_BEDS = each([[284, 334], [338, 370]], (from, to) => slab(from, to, 12.4, 13.8));
export const WALK_REACH = Object.freeze([-113, 108]);

const line = (from, to, o, width, tone = null) => ({ kind: "line", from: spot(from, o), to: spot(to, o), width, pitch: 0, tone, filled: null, park: null });
const across = (a, o0, o1, width, kind = "zebra", tone = null) => ({ kind, from: spot(a, o0), to: spot(a, o1), width, pitch: 0, tone, filled: null, park: null });
const LINE_RUNS = list([-94.9, 39.5], [69, 204], [232.8, 255], [287.2, FULL ? 376 : 364]);
const MARK_LINES = LINE_RUNS.flatMap(([from, to]) => [-1, 1].flatMap((side) => [line(from, to, side * SECTION.yellow, 0.13, "yellow"), line(from, to, side * SECTION.divider, 0.13), line(from, to, side * SECTION.edge, 0.17)]));

const bays = (from, to, side, pitch, filled, park, width = 1.9) => ({ kind: "bays", from: spot(from, side * SECTION.bay), to: spot(to, side * SECTION.bay), width, pitch, tone: null, filled, park });
const run = (from, to, gaps = []) => Array.from({ length: to - from + 1 }, (_, index) => from + index).filter((index) => !gaps.includes(index));
const carRow = (from, to, side, pitch, parked) => [bays(from, to, side, pitch, [], "kerbside", 2.3), ...Object.entries(parked).map(([kind, slots]) => ({ ...bays(from, to, side, pitch, slots, kind, 2.3), kind: "loose" }))];
const TRACK_BAYS = list(
  ...carRow(-99, -64, 1, 5.8, { paleSedan: [0], darkSedan: [3], roadSedan: [5] }),
  bays(-64, -38, 1, 1, [4, 5, 12, 13, 20, 21, 23], "darkScooter"),
  bays(-31.3, -2.4, 1, 1, [1], "darkScooter"),
  { ...bays(-2.4, 11.6, 1, 2.8, null, null), tone: "yellow" },
  bays(12.2, 41, 1, 0.96, run(9, 27, [13, 14, 19, 22]), "darkScooter"),
  { ...bays(37.6, 46.6, 1, 1, run(0, 8, [5]), "darkScooter"), kind: "loose", from: spot(37.6, 25.4), to: spot(46.6, 25.2) },
  bays(46, 70, 1, 1, run(3, 15, [9]), "darkScooter"),
  bays(72, 108, 1, 6, [], "kerbside", 2.3),
);
const FAR_BAYS = list(
  ...carRow(-95.6, -39.8, -1, 6.2, { paleSedan: [4, 7], roadSuv: [1, 3, 8], darkSedan: [5] }),
  ...carRow(-24, 32, -1, 6.2, { paleSedan: [1, 4], roadSuv: [0, 5], darkSedan: [2, 6], roadSedan: [8] }),
  bays(166, 200, -1, 1, [15, 16, 23], "darkScooter"),
  bays(238.5, 254, -1, 0.8, run(0, 18, [6, 12]), "darkScooter"),
  bays(261, 283, -1, 0.8, run(0, 26, [3, 11, 19]), "darkScooter"),
  bays(290, 364, -1, 0.9, run(0, 81, [7, 18, 19, 33, 47, 60, 61, 72]), "darkScooter"),
);
const SCHOOL_BAYS = list(
  ...carRow(110, 156, 1, 6, { roadSuv: [5], paleSedan: [7] }),
  ...carRow(164, 200, 1, 6, { roadSuv: [1], roadSedan: [3] }),
  ...carRow(290, 352, 1, 6.2, { paleSedan: [0, 3, 7], roadSuv: [1, 5, 9], darkSedan: [2, 6], roadSedan: [4] }),
  bays(353, 372, 1, 6.2, [0, 1, 2], "taxi", 2.3),
);
const CROSSINGS = list(
  ...[205.3, 229.3, 257.5, 284.2].flatMap((a) => [across(a, -11.3, -2.7, 3.2), across(a, 2.7, 11.3, 3.2)]),
  across(229.3, -2.4, 2.4, 3.2), across(-103, -11.3, 11.3, 4),
  { ...across(0, 0, 1, 3.6), from: spot(47.5, -14.2), to: spot(58.5, -14.2) },
  ...(FULL ? [across(381, 2.6, 11.4, 3.6), across(381, -11.4, -2.6, 3.6), { ...across(368.5, 0, 1, 2.6), kind: "box", tone: "yellow", from: spot(363, -10.1), to: spot(374, -10.1) }] : []),
);
const STOPS = list(across(-94.9, -8.6, -2.8, 0.4, "line"), across(232.5, -8.6, -2.8, 0.4, "line"), across(69, -8.6, -2.8, 0.4, "line"), across(287.4, -8.6, -2.8, 0.4, "line"), across(202.6, 2.8, 8.6, 0.4, "line"), across(253.8, 2.8, 8.6, 0.4, "line"), ...(FULL ? [across(375.4, 2.8, 8.6, 0.4, "line")] : []));
export const MINQUAN_MARKS = Object.freeze([...MARK_LINES, ...TRACK_BAYS, ...FAR_BAYS, ...SCHOOL_BAYS, ...CROSSINGS, ...STOPS, ...NORTH_MARKS].map((item) => Object.freeze(item)));

const F = "broadfork";
const B = "broadbend";
const MEDIAN_ROWS = [
  [-90.2, 0.3, B, 1.1, 0], [-83.1, 0.2, F, 1.25, 0], [-77.6, 0.4], [-72.4, 0.3, F, 1.25, 90], [-65.8, 0.2, B, 1, 200], [-59.7, 0.4, F, 1.1, 0], [-50, 0.3], [-42.1, 0.2, B, 1, 180], [-35.9, 0.3, F, 1.15, 200], [-29.5, 0.2, F, 0.9, 0], [-23.8, 0.4, B, 1, 90], [-19.9, 0.2, F, 1.3, 20], [-12.8, 0.5, B, 1.1, 180], [-6.2, 0.3, F, 1.1, 30], [-1, 0.3], [4, 0.2], [10.3, 0.4, B, 1.15, 270], [17.1, 0.3, B, 1.15, 0], [23.6, 0.3, F, 1.2, 180], [30, 0.2], [34, 0.5, F, 1.2, 250],
  [77.6, 0.3, B, 1.4, 270], [84.1, 0.1], [90.6, 0.3], [97.1, 0.2], [103.6, 0.4], [110.1, 0.2], [116.6, 0.3], [123.1, 0.1], [129.6, 0.3], [136.1, 0.2], [142.2, 0.4], [150.9, 0.1], [159.5, 0.2, F, 1.25, 0], [165.6, 0.1, F, 1.3, 90], [171.9, 0.3, F, 1.35, 180], [183.6, -0.2, F, 1.25, 180], [189.9, 0, F, 1.15, 0], [196.6, 0.2],
  [237.6, 0.4, F, 1.25, 0], [242, 0.4, B, 1.1, 0], [249.6, 0.2], [286.6, 0.3, B, 1.1, 0], [292.5, 0.6, F, 1.3, 90], [294.8, 0.3, B, 1, 0], [304, 0.2], [309.5, 0.3, F, 1.2, 180], [315.9, 0.2, F, 1.25, 0], [324.6, -0.2, F, 1.3, 0], [328.9, 0.9, B, 1, 0], [332, 0.1, F, 1.2, 270], [338.1, 0.4, B, 1, 180], [341.7, 0.3, B, 1.2, 180], [345.6, 0.3, F, 1.1, 270], [352.6, 0.2, F, 1.15, 270], [357.2, 0.3, F, 0.9, 0], [361.6, 0.2, F, 1.3, 0], [364.4, 0.4, B, 0.95, 180],
  ...(FULL ? [[374.4, 0.4, F, 1.25, 0], [410.7, 1.2]] : []),
];
export const MEDIAN_SPOTS = Object.freeze(MEDIAN_ROWS.map(([a, o]) => spot(a, o)).concat(FULL ? NORTH_SPOTS : []));
const UNSEEN = list([F, 1.1, 0], [B, 1.15, 180], [F, 1.2, 200], [B, 1.05, 0], [B, 1.2, 90]);
const TURN = Math.PI / 180;
const medianTree = ([a, o, ...seen], index) => {
  const [kit, scale, turn] = seen.length > 0 ? seen : UNSEEN[index % UNSEEN.length];
  return Object.freeze({ at: spot(a, o), kit, scale, yaw: Math.PI / 2 - YAW_ALONG + turn * TURN, dim: 0.74, free: true });
};
const rowTree = (kit, dim) => ([a, o, scale, squash = 1]) => Object.freeze({ at: spot(a, o), kit, scale, squash, dim, free: true, boxed: true });
const TRACK_TIERED = [[-46.3, 13.6, 1.25], [-62.6, 14, 1.1], [-72.6, 14, 1.2], [-81.7, 12.4, 1.15], [-9.4, 16.9, 0.95], ...CORNER_TIERED];
const TRACK_BANYAN = [[-57.6, 15.5, 1.6], [-94.5, 21.2, 1.35], ...CORNER_BANYAN];
const SCHOOL_TIERED = [[112, 13.6, 1.3], [122, 13.8, 1.35], [133, 13.5, 1.3], [146, 13.8, 1.4], [168, 13.5, 1.25], [178, 13.8, 1.3]];
const FAR_TREES = [[-95, -12.8, 1.15], [-88, -13.4, 1.2], [-81, -14.3, 1.2], [-74.5, -13, 1.1], [-66.8, -13.9, 1.25], [-60, -13.2, 1.15], [-53, -13.8, 1.2], [-46, -13.2, 1.1], [-43, -14.6, 1.05], [-21.5, -13.6, 1.35], [-14.6, -13.2, 1.45], [-7.4, -13.8, 1.35], [-0.6, -13.4, 1.45], [76.5, -29, 1.25], [82.8, -40.5, 1.3], [101, -24, 1], [94, -25.5, 0.9], [131, -13.6, 0.95], [150, -18.5, 1.5]];
export const MINQUAN_TREES = Object.freeze([
  ...MEDIAN_ROWS.map(medianTree),
  ...SCHOOL_SIDE_TREES,
  ...(FULL ? [...TRACK_TIERED.map(tieredTree), ...TRACK_BANYAN.map(rowTree("banyan", 0.72)), ...CORNER_SCRUB.map(rowTree("shrub", 0.62)), ...SCHOOL_TIERED.map(tieredTree), ...FAR_TREES.map(rowTree("canopy", 0.56)), ...HALL_TREES.map(rowTree("broadfork", 0.6))] : CORNER_LOW.map(rowTree("banyan", 0.72))),
]);

export const MINQUAN_LAMPS = Object.freeze([-54, -10.2, 37, 80.5, 122, 164.1, 207.7, 248, 281.7, 321.8, 368.7].map((a) => spot(a, 0)).concat(FULL ? NORTH_LAMPS : []));
export const LAMP_FOOT = Object.freeze({ at: MINQUAN_LAMPS, yaw: -YAW_ALONG, sleeve: Object.freeze({ radius: 0.11, height: 2.6 }), cabinet: Object.freeze([0.2, 0.6, 0.14]), pad: Object.freeze([0.26, 0.2, 0.26]) });

const weave = (every, wide, dark) => Object.freeze({ cell: 0.3, every, wide, dark, each: Object.freeze([0.93, 1.05]), joint: 0.06, seam: 0.3, fade: Object.freeze([8, 26]) });
const TILES = Object.freeze({ texture: "concrete_pavement", tint: 0xc6d8f0, tile: 2.4, weave: weave(7, 2, 0.7) });
const CHECKS = Object.freeze({ texture: "concrete_pavement", tint: 0xc6d8f0, tile: 2.4, weave: weave(4, 2, 0.5) });
const ANYWHERE = Object.freeze([-999, 999, -999, 999]);
const farWalk = (a0, a1, from, to, extra = {}) => ({ path: Object.freeze([spot(a0, 0), spot(a1, 0)]), from, to, clip: ANYWHERE, paving: TILES, ...extra });
const KERB_RUNS = list([-113, -32.6], [-27.6, 47.2], [58.8, 216], [228, FULL ? 380 : 364]);
export const MINQUAN_WALKS = Object.freeze([
  ...KERB_RUNS.map(([from, to]) => farWalk(from, to, -SECTION.kerb, -12.05)),
  ...[[-113, -96, -16], [-40, -32.6, -15.6], [-27.6, -25.5, -16.5], [14.5, 47.2, -18.5], [58.8, 74.5, -17]].map(([a0, a1, to]) => farWalk(a0, a1, -12.05, to, { kerb: false })),
  ...[[74.5, 88, -15.7], [88, 200.5, -17.5], [240.5, 276.8, -17.7], [276.8, 372, -17.4]].map(([a0, a1, to]) => farWalk(a0, a1, -13.4, to, { kerb: false })),
  ...[[200.5, 216], [228, 240.5]].map(([a0, a1]) => farWalk(a0, a1, -12.05, -19.4, { kerb: false })),
  farWalk(224.9, 228.4, -12.05, -19.4, { kerb: false }),
  farWalk(42, 46.9, -42, -18.5, { kerb: false }),
  ...[[250, 263.8], [276.6, 284]].map(([a0, a1]) => farWalk(a0, a1, SECTION.kerb + 0.1, 15.4, { kerb: false, lift: 0.068 })),
  ...REFUGES.map(([a0, a1]) => farWalk(a0, a1, -2.4, 2.4, { kerb: false, lift: 0.05 })),
  { path: Object.freeze([spot(-2.3, 0), spot(12.1, 0)]), from: SECTION.kerb + 0.1, to: 22.4, clip: ANYWHERE, paving: CHECKS, kerb: false, lift: 0.066 },
  ...[[-31.3, -2.3], [12.1, 41]].map(([a0, a1]) => farWalk(a0, a1, 14.7, 22.4, { paving: CHECKS, kerb: false })),
  ...(FULL ? NORTH_WALKS : []),
].map((item) => Object.freeze(item)));

export const LOT_SOUTH = slab(-95, -33.4, -37, -15.8);
export const LOT_NORTH = slab(-25.6, 11, -34, -15.8);
export const VERGES_FAR = list(slab(-95.8, -40.4, -15.8, -12.05), slab(-25.5, 14.5, -15.8, -12.05));
export const FAR_FENCES = list({ lines: list(list(spot(-95, -15.5), spot(-34, -15.5)), list(spot(-25.4, -15.5), spot(16.6, -15.5))) });
export const DRIVE_TRACK = slab(41.2, 46, 11.6, 24);

const rail = (from, to, o = 16) => ({ line: Object.freeze([spot(from, o), spot(to, o)]), kind: "whiteRail", fullOnly: true });
export const WHITE_RAILS = Object.freeze([rail(-97, -85.2), rail(-82.3, -39), rail(47, 108), { line: Object.freeze([spot(37.5, 27.4), spot(47, 27.2)]), kind: "lowWhite", fullOnly: true }]);
