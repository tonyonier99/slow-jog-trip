import { QUALITY } from "../quality.js";
import { coastPoint } from "../venue/coastLine.js";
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
  leaves: layer("grass_006", 2.4, 2.8, 0xccdc04),
  dirt: layer("ground_102", 3.2, 3.1, 0x8a7a63, { scale: 0.09, from: 0.93, to: 0.99 }),
  grass: layer("grass_006", 1.7, 2.6, 0xbccc04, { scale: 0.13, from: 0.35, to: 0.7, share: 0.7 }),
  patchy: Object.freeze({ ...SCHOOL_FLOOR.patchy, bare: Object.freeze({ ...SCHOOL_FLOOR.patchy.bare, from: 0.94, share: 0.2 }), dry: Object.freeze({ ...SCHOOL_FLOOR.patchy.dry, share: 0.06 }), clump: Object.freeze({ ...SCHOOL_FLOOR.patchy.clump, color: 0x587028 }) }),
});

export const PARK_LAWN = Object.freeze({ color: 0x6f8c36, lift: 0.024, texture: "grass_006", tile: 2.4, tint: 0xdcea84, matte: true, floor: PARK_FLOOR });

export const SCHOOL_LAWN = Object.freeze({ color: 0x5e7e40, lift: 0.008, texture: "grass_006", tile: 2.4, tint: 0xc4d29a, matte: true, floor: SCHOOL_FLOOR });

const MEDIAN_FLOOR = Object.freeze({
  own: true,
  leaves: layer("scattered_leaves_009", 4.1, 6.1, 0x8e9068),
  dirt: layer("ground_102", 3.2, 3.1, 0x7c88a4, { scale: 0.13, from: 0.7, to: 0.95 }),
  grass: layer("grass_004", 2.3, 2.7, 0x9cbc84, { scale: 0.16, from: 0.3, to: 0.66, share: 0.76 }),
  tuft: Object.freeze({ scale: 1.6, from: 0.5, depth: 0.4 }),
  shade: pair(0.78, 1.04),
  shadeScale: 0.06,
  roughness: 0.97,
  bump: Object.freeze({ depth: 0.35, fade: pair(3, 10) }),
  patchy: Object.freeze({
    bare: Object.freeze({ scale: 0.18, from: 0.78, share: 0.3, tint: 0x8c8a9c }),
    dry: Object.freeze({ scale: 0.22, from: 0.52, share: 0.35, tint: 0xc8bca8 }),
    clump: Object.freeze({ scale: 0.9, from: 0.66, depth: 0.16, relief: 0.5, color: 0x4c4a30 }),
    roll: Object.freeze({ scale: 0.12, step: 0.5, depth: 0.1, light: pair(0.6, -0.8) }),
  }),
});

const VERGE_LIFT = QUALITY.id === "low" ? 0.02 : 0.075;
export const MEDIAN_VERGE = Object.freeze({ color: 0x58633a, lift: VERGE_LIFT, texture: "scattered_leaves_009", tile: 2.6, tint: 0x8f927f, matte: true, floor: MEDIAN_FLOOR });

const tiers = (...list) => Object.freeze(list.map(([level, upTo = Infinity]) => Object.freeze({ level, upTo })));
export const MEILUN_VEHICLE_LEVELS = Object.freeze({
  car: Object.freeze({ high: tiers([0, 15], [1, 110], [2]), low: tiers([0, 8], [1, 35], [2]) }),
  scooter: Object.freeze({ high: tiers([0, 8], [1, 34], [2, 72]) }),
});

export const MEILUN_WALL_TILE = 450;

export const MEILUN_D09_LAMPS = Object.freeze([[113.06, -40.93], [92.42, -18.75], [71.52, 3.72], [50.61, 26.19], [29.77, 48.59], [8.86, 71.06], [-12.04, 93.53]].map((point) => Object.freeze(point)));
export const MEILUN_PARK_LAMPS = Object.freeze([[115.21, -24.64], [91.21, 1.16], [67.21, 26.96], [43.21, 52.76], [19.21, 78.56], [-4.79, 104.36]].map((point) => Object.freeze(point)));
export const MEILUN_TRACK_ROAD_RECT = Object.freeze([-40, -41, 120, 135]);
export const MEILUN_PARK_WALK_GAP = Object.freeze([[307.00, -234.37], [310.30, -231.32], [-26.74, 132.07], [-30.04, 129.01]].map((point) => Object.freeze(point)));
export const MEILUN_D01_LAMPS = Object.freeze([[-31.31, -111.23], [-12.83, -135.49], [11.99, -167.66], [31.36, -192.16], [50.69, -216.66], [77.02, -249.9], [117.55, -301.11], [137.85, -326.74], [98.6, -282.4]].map((point) => Object.freeze(point)));
export const MEILUN_NORTH_LAMPS = Object.freeze([[182.6, -354.4], [208, -334.9], [233.4, -315.4], [255.5, -298.2], [280.7, -278.4]].map((point) => Object.freeze(point)));

export const MEILUN_GATE_SIGNALS = Object.freeze({ added: true, posts: Object.freeze([]) });

export const MEILUN_NORTH_VERGE = Object.freeze([[190, -354], [335, -354], [335, -380], [190, -380], [190, -354]].map((point) => Object.freeze(point)));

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

const coastTree = (s, o, kit, scale, dim, squash = null) => Object.freeze({ at: coastPoint(s, o), kit, scale, dim, free: true, ...(squash ? { squash } : {}) });
export const COAST_TREES = Object.freeze([
  coastTree(-68.6, 13.0, "round", 1.8, 0.5, 0.52),
  coastTree(-60.4, 13.0, "round", 1.7, 0.42, 0.55),
  coastTree(-76.3, 13.2, "round", 0.95, 0.55),
  coastTree(-80.5, 13.4, "round", 1.15, 0.6, 0.8),
  coastTree(-87, 14.4, "banyan", 0.9, 0.55),
  coastTree(-94, 14, "round", 1.9, 0.55, 0.55),
  coastTree(-102, 14.2, "banyan", 1.0, 0.6),
  coastTree(-111, 14, "round", 1.7, 0.55, 0.6),
  coastTree(14.5, 24.5, "banyan", 1.25, 0.6),
  coastTree(21.5, 25.5, "banyan", 1.15, 0.6),
  coastTree(79.5, 21, "round", 1.1, 0.65),
  ...[106, 97, 88, 79, 70, 61].map((s, index) => coastTree(s, -12.6 - (index % 2) * 1.6, "banyan", 1.35 + (index % 3) * 0.12, 0.5)),
  ...[-55, -43, -31, -19].map((s, index) => coastTree(s, -14.6 - (index % 2) * 2.2, index % 3 === 1 ? "round" : "banyan", 1.4 + (index % 3) * 0.12, 0.4)),
]);
export const COAST_PLAZA_GAP = Object.freeze([[307.34, -242.23], [300.73, -248.34], [-38.8, 113.4], [-31.8, 119.9]].map((point) => Object.freeze(point)));
const LANE_CORNER_TREES = Object.freeze([[243.44, -315.38, "round", 1.55], [241.5, -319.6, "round", 1.8], [237.6, -317.6, "banyan", 1.1]].map(([x, z, kit, scale]) => Object.freeze({ at: Object.freeze([x, z]), kit, scale, dim: 0.55, free: true })));
const GATE_TREES = Object.freeze([[87.65, -244.05, "spread", 2.0], [81.73, -236.62, "spread", 2.05], [75.19, -229.05, "spread", 1.35], [69.88, -240.59, "canopy", 1.85], [81.42, -256.21, "canopy", 1.35], [106.34, -286.22, "canopy", 1.45], [107.56, -292.32, "canopy", 1.35], [114.72, -298.74, "canopy", 1.4], [118.14, -277.27, "spread", 1.25], [127.6, -288.27, "spread", 1.45]].map(([x, z, kit, scale]) => Object.freeze({ at: Object.freeze([x, z]), kit, scale, dim: 0.6, free: true })));
export const MEILUN_LISTED_TREES = Object.freeze([...SCIENCE_FRONT_TREES, ...COAST_TREES, ...LANE_CORNER_TREES, ...XINYI_TREES, ...GATE_TREES]);
export const MEILUN_POLE_LINES = Object.freeze([Object.freeze({
  road: "民權九街2巷",
  points: Object.freeze([[253.07, -303.8], [274.46, -329.71], [294.83, -354.39]].map((point) => Object.freeze(point))),
  slots: Object.freeze([[-0.8, 10.2], [0, 10.2], [0.8, 10.2], [0, 8.2], [0.2, 7.3], [-0.2, 6.9], [0.25, 6.4]].map((slot) => Object.freeze(slot))),
})]);

export const MEILUN_DORM_GARDEN = Object.freeze([[51, -243.5], [82.8, -280.7], [132, -344], [95, -344], [29.5, -262.5], [51, -243.5]].map((point) => Object.freeze(point)));

const closed = (...points) => Object.freeze([...points, points[0]].map(([x, z]) => Object.freeze([x, z])));
export const TRACK_STREET_NAMES = Object.freeze({ darkGrey: "民權路對面深灰樓", tealGlass: "民權五街藍綠玻璃樓", coastWhite: "海岸路白色玻璃樓", coastHotel: "海岸路旅館主樓", renaiNorth: "仁愛樓北段", lanePink: "民權九街2巷粉紅樓", laneEast: "民權九街2巷東側粉紅樓" });
export const TRACK_STREET_ADDITIONS = Object.freeze([
  Object.freeze({ name: TRACK_STREET_NAMES.darkGrey, use: "yes", levels: QUALITY.id === "low" ? 2 : 3, ring: closed([-51.2, -117.7], [-89.5, -68.9], [-100.5, -77.5], [-62.2, -126.3]) }),
  Object.freeze({ name: TRACK_STREET_NAMES.tealGlass, use: "yes", levels: 3, ring: closed([-98.9, 85.5], [-71.5, 107.3], [-78.2, 115.7], [-105.6, 93.9]) }),
  Object.freeze({ name: TRACK_STREET_NAMES.coastWhite, use: "yes", levels: 4, ring: closed([268.29, -245.67], [276.75, -240.83], [282.78, -238.66], [286.81, -244.34], [273.28, -255.48], [265.88, -247.48]) }),
  Object.freeze({ name: TRACK_STREET_NAMES.coastHotel, use: "yes", levels: 4, ring: closed([224.4, -177.02], [212.95, -187.61], [176.35, -148.05], [187.8, -137.46]) }),
  Object.freeze({ name: "和平樓", use: "school", inPlace: true, takes: closed([228.6, -288.9], [230.6, -288.9], [230.6, -286.9], [228.6, -286.9]), ring: closed([229.6, -287.9], [273.4, -255.2], [266, -247.1], [223.3, -280.4]) }),
  Object.freeze({ name: "仁愛樓", use: "school", inPlace: true, takes: closed([246.7, -255.5], [248.7, -255.5], [248.7, -253.5], [246.7, -253.5]), ring: closed([247.7, -254.5], [241.8, -247.4], [239, -249.7], [219, -225.4], [223.1, -222], [215.5, -212.8], [211.9, -215.7], [200.2, -227], [187, -238], [193.4, -245.6], [207.1, -234.2], [226.8, -257.9], [213.4, -269], [216.2, -272.4], [229.7, -261.3], [233.7, -266.1]) }),
  Object.freeze({ name: TRACK_STREET_NAMES.renaiNorth, use: "school", ring: closed([211.9, -215.7], [195.3, -195.7], [197.9, -193.5], [192, -186.3], [174.4, -200.9], [179.9, -207.5], [182.4, -205.5], [200.2, -227]) }),
  Object.freeze({ name: "信義樓", use: "school", inPlace: true, takes: closed([184.1, -323.8], [186.1, -323.8], [186.1, -321.8], [184.1, -321.8]), ring: XINYI_RING }),
  Object.freeze({ name: TRACK_STREET_NAMES.lanePink, use: "apartments", levels: 5, ring: closed([248.53, -319.03], [259.83, -332.72], [251.04, -339.98], [239.74, -326.29]) }),
  Object.freeze({ name: TRACK_STREET_NAMES.laneEast, use: "yes", levels: 5, inPlace: true, takes: closed([268.6, -333], [270.6, -333], [270.6, -331], [268.6, -331]), ring: closed([274.7, -327.8], [286.1, -318.6], [284, -316.5], [283, -311.9], [279.3, -308.8], [279.2, -304.9], [281.2, -303.1], [286.1, -295.7], [314.7, -272], [306.9, -263.2], [278.4, -286.4], [269.8, -290.3], [253.9, -302.6]) }),
]);

export const MEILUN_LANE_WIDTHS = Object.freeze([Object.freeze({ start: Object.freeze([244.3, -302.7]), next: Object.freeze([283.1, -350]), width: 12.6 })]);

export const MEILUN_KIT_SPLIT = Object.freeze({ minTriangles: 4000, chunk: 40, minPiece: 600, within: Object.freeze([Object.freeze([-200, 40, -40, 200])]) });
