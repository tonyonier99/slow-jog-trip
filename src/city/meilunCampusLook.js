import { QUALITY } from "../quality.js";
import { coastPoint } from "../venue/coastLine.js";
import { MINWU_TEAL, MINWU_TREES } from "../venue/minwuStreetConfig.js";
import { EIGHTH_CORNER_TREES, EIGHTH_LAMPS, EIGHTH_POLES, EIGHTH_TREES } from "../venue/eighthStreetConfig.js";
import { SIXTH_TREES } from "../venue/sixthStreetConfig.js";
import { MINQUAN_LAMPS, MINQUAN_TREES } from "../venue/minquanConfig.js";
import { slab, spot } from "./minquanFrame.js";
import { XINYI_RING, XINYI_TREES } from "../venue/xinyiBackConfig.js";

const pair = (a, b) => Object.freeze([a, b]);
const layer = (texture, tile, far, tint, extra = {}) => Object.freeze({ texture, tile, far, tint, ...extra });

const SCHOOL_FLOOR = Object.freeze({
  leaves: layer("grass_006", 2.4, 2.8, 0xb3c48c),
  dirt: layer("ground_102", 3.2, 3.1, 0x8a7a63, { scale: 0.09, from: 0.86, to: 0.98 }),
  grass: layer("leafy_grass", 2.1, 2.6, 0x9db27a, { scale: 0.13, from: 0.35, to: 0.7, share: 0.75 }),
  tuft: Object.freeze({ scale: 1.6, from: 0.6, depth: 0.35 }),
  shade: pair(0.8, 1.08),
  shadeScale: 0.07,
  roughness: 0.96,
  bump: Object.freeze({ depth: 0.3, fade: pair(3, 10) }),
  patchy: Object.freeze({
    bare: Object.freeze({ scale: 0.17, from: 0.66, share: 0.8, tint: 0x9a8a72 }),
    dry: Object.freeze({ scale: 0.24, from: 0.5, share: 0.55, tint: 0xcabf8e }),
    clump: Object.freeze({ scale: 0.9, from: 0.64, depth: 0.4, relief: 1.2, color: 0x415228 }),
    roll: Object.freeze({ scale: 0.12, step: 0.5, depth: 0.1, light: pair(0.6, -0.8) }),
  }),
});

const PARK_FLOOR = Object.freeze({
  ...SCHOOL_FLOOR,
  own: true,
  leaves: layer("grass_006", 2.4, 2.8, 0xc4d000),
  dirt: layer("ground_102", 3.2, 3.1, 0x8a7a63, { scale: 0.09, from: 0.93, to: 0.99 }),
  grass: layer("grass_006", 1.7, 2.6, 0xdcd200, { scale: 0.21, from: 0.35, to: 0.65, share: 0.8 }),
  shade: pair(0.68, 1.1),
  shadeScale: 0.16,
  tuft: Object.freeze({ scale: 2.2, from: 0.5, depth: 0.5 }),
  patchy: Object.freeze({ ...SCHOOL_FLOOR.patchy, bare: Object.freeze({ ...SCHOOL_FLOOR.patchy.bare, from: 0.94, share: 0.2 }), dry: Object.freeze({ ...SCHOOL_FLOOR.patchy.dry, scale: 0.45, share: 0.3, tint: 0xe6dc10 }), clump: Object.freeze({ ...SCHOOL_FLOOR.patchy.clump, scale: 1.4, from: 0.5, color: 0x3f5a10 }) }),
});

export const PARK_LAWN = Object.freeze({ color: 0x6f8c36, lift: 0.024, texture: "grass_006", tile: 2.4, tint: 0xdcea84, matte: true, floor: PARK_FLOOR });

export const SCHOOL_LAWN = Object.freeze({ color: 0x5e7e40, lift: 0.008, texture: "grass_006", tile: 2.4, tint: 0xc4d29a, matte: true, floor: SCHOOL_FLOOR });

const MEDIAN_FLOOR = Object.freeze({
  own: true,
  leaves: layer("leafy_grass", 2.6, 3.7, 0xaab088),
  dirt: layer("ground_102", 3.2, 3.1, 0x8a8474, { scale: 0.13, from: 0.88, to: 1 }),
  grass: layer("grass_004", 2.3, 2.7, 0xd4f49c, { scale: 0.16, from: 0.16, to: 0.6, share: 0.84 }),
  tuft: Object.freeze({ scale: 1.6, from: 0.5, depth: 0.4 }),
  shade: pair(0.78, 1.04),
  shadeScale: 0.06,
  roughness: 0.97,
  bump: Object.freeze({ depth: 0.35, fade: pair(3, 10) }),
  patchy: Object.freeze({
    bare: Object.freeze({ scale: 0.18, from: 0.9, share: 0.2, tint: 0x8c8a80 }),
    dry: Object.freeze({ scale: 0.22, from: 0.6, share: 0.25, tint: 0xc8bca8 }),
    clump: Object.freeze({ scale: 0.9, from: 0.66, depth: 0.16, relief: 0.5, color: 0x4c4a30 }),
    roll: Object.freeze({ scale: 0.12, step: 0.5, depth: 0.1, light: pair(0.6, -0.8) }),
  }),
});

const VERGE_LIFT = QUALITY.id === "low" ? 0.02 : 0.075;
const DRY_FLOOR = Object.freeze({
  ...SCHOOL_FLOOR,
  own: true,
  leaves: layer("grass_004", 2.4, 2.8, 0xf2d79a),
  dirt: layer("ground_102", 3.2, 3.1, 0xc2ab86, { scale: 0.11, from: 0.6, to: 0.95 }),
  grass: layer("leafy_grass", 2.1, 2.6, 0xc9b87c, { scale: 0.13, from: 0.45, to: 0.85, share: 0.5 }),
  patchy: Object.freeze({ ...SCHOOL_FLOOR.patchy, bare: Object.freeze({ scale: 0.17, from: 0.62, share: 0.7, tint: 0xb59f7c }), dry: Object.freeze({ scale: 0.24, from: 0.3, share: 0.8, tint: 0xe6cf92 }), clump: Object.freeze({ ...SCHOOL_FLOOR.patchy.clump, color: 0x8a7c46 }) }),
});
export const DRY_VERGE = Object.freeze({ color: 0xb8a468, lift: 0.02, texture: "grass_004", tile: 2.4, tint: 0xf2d79a, matte: true, floor: DRY_FLOOR });
export const MEDIAN_VERGE = Object.freeze({ color: 0x5f7038, lift: VERGE_LIFT, texture: "grass_004", tile: 2.6, tint: 0xd6e4a8, matte: true, floor: MEDIAN_FLOOR });
export const MEDIAN_LITTER = Object.freeze({ ...MEDIAN_VERGE, color: 0x6f6644, texture: "leafy_grass", tint: 0xb4b48c, floor: Object.freeze({
  ...MEDIAN_FLOOR,
  leaves: layer("scattered_leaves_009", 2.1, 3.1, 0x9a9a90),
  grass: layer("grass_004", 2.3, 2.7, 0xb4bc88, { scale: 4.2, from: 0.24, to: 0.72, share: 0.78 }),
  dirt: layer("ground_102", 3.2, 3.1, 0x9a927c, { scale: 0.13, from: 0.94, to: 1 }),
  shade: pair(0.94, 1.12),
}) });

const tiers = (...list) => Object.freeze(list.map(([level, upTo = Infinity]) => Object.freeze({ level, upTo })));
export const MEILUN_VEHICLE_LEVELS = Object.freeze({
  car: Object.freeze({ high: tiers([0, 15], [1, 110], [2]), low: tiers([0, 8], [1, 35], [2]) }),
  scooter: Object.freeze({ high: tiers([0, 4], [1, 34], [2, 72]) }),
});

export const MEILUN_WALL_TILE = 450;

export const MEILUN_TRACK_ROAD_RECT = Object.freeze([-40, -41, 120, 135]);
export const MEILUN_PARK_WALK_GAP = Object.freeze([[309.76, -231.82], [312.77, -229.04], [-24.53, 134.0], [-27.54, 131.22]].map((point) => Object.freeze(point)));
export const MEILUN_D01_LAMPS = MINQUAN_LAMPS;
export const MEILUN_NORTH_LAMPS = EIGHTH_LAMPS;

export const MEILUN_GATE_SIGNALS = Object.freeze({ added: true, posts: Object.freeze([]) });

export const MEILUN_NORTH_VERGE = Object.freeze([[232, -366], [335, -366], [335, -380], [232, -380], [232, -366]].map((point) => Object.freeze(point)));

const SCIENCE_FENCE = Object.freeze({ from: Object.freeze([51.6, -187]), along: Object.freeze([0.641, -0.7675]), inward: Object.freeze([0.7675, 0.641]) });
const byFence = (along, off) => Object.freeze([0, 1].map((axis) => SCIENCE_FENCE.from[axis] + SCIENCE_FENCE.along[axis] * along + SCIENCE_FENCE.inward[axis] * off));
const scienceTree = ([along, off, kit, scale, squash = 1, dim = 0.46]) => Object.freeze({ at: byFence(along, off), kit, scale, squash, dim, free: true });
const SCIENCE_TREES = [
  [57, 3.4, "round", 0.95, 0.85], [51.5, 3.9, "round", 1.05, 0.8], [46, 3.5, "round", 1.15, 0.8], [40.5, 3.7, "round", 1.35, 0.7], [36.4, 3.9, "round", 1.2, 0.75], [33.2, 3.4, "round", 1.15, 0.8],
  [30.2, 3.3, "round", 1.65, 0.5], [27.2, 3.6, "round", 1.05, 0.8], [23.8, 3.3, "round", 1.12, 0.85], [18.6, 3.6, "round", 0.8, 0.75], [13.6, 3.5, "round", 0.5, 0.6], [5.8, 3.3, "round", 0.6, 0.6],
  [2.2, 4.0, "shrub", 2.5], [-0.6, 4.4, "shrub", 3.0], [-3.4, 4.2, "shrub", 2.4],
];
const SCIENCE_HEDGE = Array.from({ length: 15 }, (_, index) => [-1 + index * 1.1, 1.1, "shrub", 1.12 + (index % 3) * 0.08, 1, 0.52]);
const SCIENCE_SCRUB = [[17.4, 1.5, "shrub", 0.75], [20.1, 2.1, "shrub", 1.0], [23.4, 1.5, "shrub", 0.7], [28.2, 1.9, "shrub", 0.95], [33.2, 1.4, "shrub", 0.7], [38, 2.0, "shrub", 1.05], [43.2, 1.5, "shrub", 0.8], [48.8, 1.9, "shrub", 1.0], [54.2, 1.5, "shrub", 0.75]];
export const SCIENCE_FRONT_TREES = Object.freeze([
  ...[...SCIENCE_TREES, ...SCIENCE_HEDGE, ...SCIENCE_SCRUB].map(scienceTree),
  Object.freeze({ at: Object.freeze([110.6, -250.6]), kit: "round", scale: 2.1, dim: 0.62, free: true }),
]);

export const MEILUN_TREE_DIMS = Object.freeze([Object.freeze({ rect: Object.freeze([20, -310, 150, -175]), dim: 0.72 }), Object.freeze({ rect: Object.freeze([150, -365, 300, -285]), dim: 0.68 }),
  Object.freeze({ rect: Object.freeze([-220, -140, 140, 150]), dim: 0.6 })]);

export const PARK_WOODS_THIN = Object.freeze({ keep: 0, ring: Object.freeze([[-405, -23.5], [205, -23.5], [205, -60], [-66, -60], [-66, -100], [-405, -100]].map(([s, o]) => coastPoint(s, o))) });
const coastTree = (s, o, kit, scale, dim, squash = null) => Object.freeze({ at: coastPoint(s, o), kit, scale, dim, free: true, ...(squash ? { squash } : {}) });
export const COAST_TREES = Object.freeze([
  coastTree(-77.4, 14.4, "round", 1.7, 0.5, 0.62),
  coastTree(-72.2, 14.2, "round", 1.6, 0.42, 0.6),
  coastTree(-97.2, 13.4, "round", 1.05, 0.95),
  coastTree(-98.6, 13.4, "round", 1.5, 1, 0.8),
  coastTree(-110.2, 13.8, "round", 1.3, 0.62),
  coastTree(-106.4, 13.6, "round", 1.6, 0.66, 0.75),
  coastTree(-155.4, 12.8, "round", 1.5, 0.46, 0.85),
  coastTree(-160.6, 12.4, "round", 0.85, 0.7),
  coastTree(1.5, 24.5, "banyan", 1.25, 0.6),
  coastTree(8.5, 25.5, "banyan", 1.15, 0.6),
  coastTree(-179, 44, "round", 2.0, 0.55),
  coastTree(-171, 33, "round", 1.9, 0.62),
  coastTree(-166, 50, "banyan", 1.5, 0.5),
  coastTree(-188, 52, "round", 1.8, 0.55),
  coastTree(-273, -16, "banyan", 1.3, 0.42, 1.1),
  coastTree(72, 43, "round", 1.5, 0.6),
  ...[106, 97, 88, 79, 70, 61].map((s, index) => coastTree(s, -12.6 - (index % 2) * 1.6, "banyan", 1.35 + (index % 3) * 0.12, 0.5)),
  ...[[-157.4, -17.5], [-145.2, -19.9], [-136.6, -20.5], [-125.6, -21.4], [-112.8, -21.8], [-100.4, -21.6], [-92.2, -21.8], [-80.8, -21.4], [-69, -21.6]].map(([s, o], index) => coastTree(s, o, index % 3 === 1 ? "round" : "banyan", 1.35 + (index % 3) * 0.2, 0.36)),
  ...[-55, -43, -31, -19].map((s, index) => coastTree(s, -14.6 - (index % 2) * 2.2, index % 3 === 1 ? "round" : "banyan", 1.4 + (index % 3) * 0.12, 0.4)),
]);
const TOWN_PARK = Object.freeze([[4, -17.5], [15, -20.5], [26, -17.8], [36, -21], [46, -18], [56, -20.5], [67, -20], [77, -19], [99, -19], [117, -19], [134, -18], [151, -18.5], [170, -18], [180, -15.5], [191, -18]]);
export const COAST_TOWN_TREES = Object.freeze([
  ...TOWN_PARK.map(([s, o], index) => coastTree(s, o, index % 3 === 1 ? "round" : "banyan", 0.95 + (index % 4) * 0.13, 0.36)),
  ...[[169, 1.25], [171.6, 1.05], [177.2, 1.35]].map(([s, scale]) => coastTree(s, 6.8, "round", scale, 0.5)),
  ...[[-150.2, 1.6], [-143.4, 1.35], [-136.8, 1.5]].map(([s, scale]) => coastTree(s, 12.8, "round", scale, 0.48, 0.9)),
]);
export const COAST_PLAZA_GAP = Object.freeze([coastPoint(206, 4), coastPoint(206, 11.8), ...[[-37.23, 114.63], [-31.65, 119.79]].map((point) => Object.freeze(point))]);
const LANE_CORNER_TREES = Object.freeze(EIGHTH_CORNER_TREES.map(([x, z, kit, scale]) => Object.freeze({ at: Object.freeze([x, z]), kit, scale, dim: 0.55, free: true })));
const gateTrees = (rows) => rows.map(([x, z, kit, scale]) => Object.freeze({ at: Object.freeze([x, z]), kit, scale, dim: 0.6, free: true }));
const GATE_TREES = Object.freeze([...gateTrees([[89.4, -244.49, "tiered", 1.4], [84.51, -236.26, "tiered", 1.2], [67.85, -217.16, "tiered", 1.2]]), ...MINQUAN_TREES.slice(0, 5), ...gateTrees([[115.57, -274.81, "tiered", 1.05], [122.77, -285.68, "tiered", 1.2]])]);
export const MEILUN_LISTED_TREES = Object.freeze([...SCIENCE_FRONT_TREES, ...COAST_TREES, ...LANE_CORNER_TREES, ...XINYI_TREES, ...GATE_TREES, ...MINQUAN_TREES.slice(5), ...MINWU_TREES, ...SIXTH_TREES, ...EIGHTH_TREES, ...COAST_TOWN_TREES]);
export const MEILUN_POLE_LINES = Object.freeze([Object.freeze({
  road: "民權九街2巷",
  points: Object.freeze([[253.07, -303.8], [274.46, -329.71], [294.83, -354.39]].map((point) => Object.freeze(point))),
  slots: Object.freeze([[-0.8, 10.2], [0, 10.2], [0.8, 10.2], [0, 8.2], [0.2, 7.3], [-0.2, 6.9], [0.25, 6.4]].map((slot) => Object.freeze(slot))),
}), Object.freeze({
  road: "民權路",
  points: Object.freeze([spot(-26.9, -13.4), spot(3.2, -15.9)]),
  slots: Object.freeze([[-0.4, 8.4], [0.4, 8.4], [0.2, 7.1]].map((slot) => Object.freeze(slot))),
}), ...EIGHTH_POLES]);

export const MEILUN_DORM_GARDEN = Object.freeze([[51, -243.5], [82.8, -280.7], [132, -344], [95, -344], [29.5, -262.5], [51, -243.5]].map((point) => Object.freeze(point)));

const closed = (...points) => Object.freeze([...points, points[0]].map(([x, z]) => Object.freeze([x, z])));
export const TRACK_STREET_NAMES = Object.freeze({ darkGrey: "民權路對面深灰樓", tealGlass: "民權五街藍綠玻璃樓", coastWhite: "海岸路白色玻璃樓", coastHotel: "海岸路旅館主樓", renaiNorth: "仁愛樓北段", lanePink: "民權九街2巷粉紅樓", laneEast: "民權九街2巷東側粉紅樓", westBrick: "田徑場西側紅磚樓", westBrickTower: "田徑場西側紅磚樓梯塔" });
export const TRACK_STREET_ADDITIONS = Object.freeze([
  Object.freeze({ name: TRACK_STREET_NAMES.darkGrey, use: "yes", levels: QUALITY.id === "low" ? 2 : 3, ring: closed(...slab(17.5, 42, -40.3, -20.5)) }),
  Object.freeze({ name: TRACK_STREET_NAMES.tealGlass, use: "yes", levels: 2, takes: closed(...MINWU_TEAL.takes), ring: closed(...MINWU_TEAL.ring) }),
  Object.freeze({ name: TRACK_STREET_NAMES.coastWhite, use: "yes", levels: 4, ring: closed(...[[90, 36], [90, 33], [94, 24.2], [97, 21], [100, 20.2], [104.6, 22.2], [106.6, 26.5], [106.2, 33], [103, 36]].map(([s, o]) => coastPoint(s, o))) }),
  Object.freeze({ name: TRACK_STREET_NAMES.coastHotel, use: "yes", levels: 4, ring: closed([214.65, -165.89], [202.91, -176.75], [166.31, -137.19], [178.05, -126.33]) }),
  Object.freeze({ name: "和平樓", use: "school", inPlace: true, takes: closed([228.6, -288.9], [230.6, -288.9], [230.6, -286.9], [228.6, -286.9]), ring: closed([229.6, -287.9], [273.4, -255.2], [266, -247.1], [223.3, -280.4]) }),
  Object.freeze({ name: "仁愛樓", use: "school", inPlace: true, takes: closed([246.7, -255.5], [248.7, -255.5], [248.7, -253.5], [246.7, -253.5]), ring: closed([247.7, -254.5], [241.8, -247.4], [239, -249.7], [219, -225.4], [223.1, -222], [215.5, -212.8], [211.9, -215.7], [200.2, -227], [187, -238], [193.4, -245.6], [207.1, -234.2], [226.8, -257.9], [213.4, -269], [216.2, -272.4], [229.7, -261.3], [233.7, -266.1]) }),
  Object.freeze({ name: TRACK_STREET_NAMES.renaiNorth, use: "school", ring: closed([211.9, -215.7], [195.3, -195.7], [197.9, -193.5], [192, -186.3], [174.4, -200.9], [179.9, -207.5], [182.4, -205.5], [200.2, -227]) }),
  Object.freeze({ name: "信義樓", use: "school", inPlace: true, takes: closed([184.1, -323.8], [186.1, -323.8], [186.1, -321.8], [184.1, -321.8]), ring: XINYI_RING }),
  Object.freeze({ name: TRACK_STREET_NAMES.lanePink, use: "apartments", levels: 5, ring: closed([248.53, -319.03], [259.83, -332.72], [251.04, -339.98], [239.74, -326.29]) }),
  Object.freeze({ name: TRACK_STREET_NAMES.laneEast, use: "yes", levels: 5, inPlace: true, takes: closed([268.6, -333], [270.6, -333], [270.6, -331], [268.6, -331]), ring: closed([274.7, -327.8], [286.1, -318.6], [284, -316.5], [283, -311.9], [279.3, -308.8], [279.2, -304.9], [281.2, -303.1], [286.1, -295.7], [314.7, -272], [306.9, -263.2], [278.4, -286.4], [269.8, -290.3], [253.9, -302.6]) }),
  Object.freeze({ name: TRACK_STREET_NAMES.westBrick, use: "yes", levels: 8, ring: closed([-191.5, 77.7], [-204.7, 9], [-219.4, 11.8], [-206.2, 80.5]) }),
  Object.freeze({ name: TRACK_STREET_NAMES.westBrickTower, use: "yes", levels: 9, over: true, ring: closed([-196.9, 45.2], [-198.1, 38.7], [-204, 39.8], [-202.8, 46.3]) }),
]);

export const MEILUN_LANE_WIDTHS = Object.freeze([Object.freeze({ start: Object.freeze([244.3, -302.7]), next: Object.freeze([283.1, -350]), width: 12.6 })]);

export const MEILUN_KIT_SPLIT = Object.freeze({ minTriangles: 4000, chunk: 40, minPiece: 600, within: Object.freeze([Object.freeze([-200, 40, -40, 200])]) });
