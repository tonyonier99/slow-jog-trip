import { C28_WALL, STATUE_SIGN } from "./meilunshanSigns.js";

const point = (x, z) => Object.freeze([x, z]);
const line = (...points) => Object.freeze(points.map(([x, z]) => point(x, z)));

const XINXING_EDGE = line([106, 54.5], [86, 62.2], [48.1, 87.1], [20, 107.9], [-29.8, 145], [-47.6, 158.4]);

export const NORTH_CURVE_EDGE = line([73.4, 47.6], [19.5, 89.0]);
export const NORTH_BEND_EDGE = line([92.5, 44.6], [87.6, 44.7], [81.5, 45.6], [73.4, 47.6]);

export const WEDGE_EDGE = line([94.71, 55.36], [81.3, 61.8], [69.4, 69.6], [58.4, 76.87], [46.5, 84.7], [20, 107.9]);
export const WEDGE_SHOULDER = line([106, 54.5], [102, 51.4], [96.1, 51.7], [95.9, 54.2], [94.9, 55.3], [81.2, 61.62], [69.3, 69.42], [58.3, 76.69], [46.4, 84.52], [20, 107.9], [48.1, 87.1], [60, 79.28], [71.04, 72.03], [86, 62.2]);
const WEDGE_TIP = Object.freeze({
  arc: line([93.96, 51.85], [94.65, 52.01], [95.23, 52.41], [95.62, 53.01], [95.75, 53.7], [95.62, 54.39], [95.23, 54.99], [94.71, 55.36]),
  ends: Object.freeze([Object.freeze({ at: point(95.75, 53.7), flat: 4, reach: 12, rise: 1.5, inset: 0.45 })]),
});
const TIP_SKIRT = Object.freeze({ path: line([92.0, 51.76], ...WEDGE_TIP.arc, [93.4, 55.99]), side: 1, step: 0.5, taper: point(2.4, 3.2), out: 0.45, rise: 0.24, tone: 0x9f9c93, sink: 0.25, profile: Object.freeze([point(0, 1), point(0.18, 0.86), point(0.45, 0.62), point(0.78, 0.5), point(1, 0)]) });
const TIP_BARE = Object.freeze([0, 1, 2, 3, 4]);
const MURAL_FROM = point(39.5, 90.83);
const XINXING_SMOOTH = Object.freeze({ window: 10, from: 60, ramp: 8 });
const CURVE_SMOOTH = Object.freeze({ window: 6, from: 0, ramp: 1 });
const WEST_JOIN =Object.freeze([Object.freeze({ at: point(20, 107.9), flat: 0, reach: 20, rise: 2.3 })]);
const PARK_TOP = line([80.0, 59.6], [68.1, 67.4], [57.1, 74.6], [44.8, 82.4]);
export const WEDGE_AREA_EDITS = Object.freeze([
  Object.freeze({ at: point(23.4, 101.9), with: line([23.03, 101.49]) }),
  Object.freeze({ at: point(18.6, 96.6), with: line([20.54, 99.13]) }),
  Object.freeze({ at: point(36.6, 83.1), with: line([38.38, 85.41]) }),
  Object.freeze({ at: point(68.1, 57.1), with: line([70.74, 60.54]) }),
  Object.freeze({ at: point(71.9, 54.8), with: line([74.24, 57.85]) }),
  Object.freeze({ at: point(82, 51.5), with: line([82.23, 54.62]) }),
  Object.freeze({ at: point(46.9, 84.6), with: line(PARK_TOP[3]) }),
  Object.freeze({ at: point(70.4, 69.0), with: line(PARK_TOP[2], PARK_TOP[1]) }),
]);
export const STREET_LANES = Object.freeze({ laneWidth: 3.5, width: 7.5 });

const WEDGE_APRON = line([106, 54.5], [102, 51.4], [96.1, 51.7], [95.95, 54.3], [95.0, 55.65], [81.34, 61.89], [69.44, 69.69], [58.44, 76.96], [46.55, 84.79], [20, 107.9], [48.1, 87.1], [60, 79.28], [71.04, 72.03], [86, 62.2]);
const TIP_APRON = line([105.8, 53.4], [102.6, 51.0], [94.6, 48.6], [90, 49.2], [90, 51.4], [94.0, 51.9], [95.6, 53.0], [95.75, 54.4], [97.2, 56.2]);
const C28_APRON = line([93.0, 66.4], [105.6, 80.9], [106.2, 79.6], [100.9, 70.3], [101.1, 64.0], [96.4, 65.0]);

export const BANYAN_ISLAND = Object.freeze({
  ring: line([101.6, 63.6], [111.32, 59.19], [120.2, 55.55], [126, 66], [116, 82], [111.59, 86.95], [105.79, 80.11], [101.4, 70.2]),
  base: line([120.2, 55.55], [111.32, 59.19], [101.6, 63.6], [101.4, 70.2], [105.79, 80.11], [111.59, 86.95]),
  faces: Object.freeze(["masonry", "masonry", "masonry", "none", "none", "masonry", "masonry", "masonry"]),
  rise: 1.25,
});
export const ROAD_APRONS = Object.freeze([
  Object.freeze({ ring: WEDGE_APRON, wall: WEDGE_EDGE, lift: 0.04 }),
  Object.freeze({ ring: C28_APRON, open: 6, lift: 0.04 }),
  Object.freeze({ ring: TIP_APRON, open: 6, lift: 0.062 }),
]);

export const PARK_NAME = Object.freeze({
  ring: line([92.5, 44.6], [104.6, 47.9], [110.6, 49.3], [117.2, 47.2], [121, 43.5], [108, 42.5], [98, 37], [88, 38]),
  base: line([92.5, 44.6], [104.6, 47.9], [110.6, 49.3], [117.2, 47.2]),
  faces: Object.freeze(["mural", "named", "mural", "none", "none", "none", "none", "none"]),
  rise: 1.2,
});

export const PARK_BRICKS = Object.freeze({
  ring: line([60.8, 62.2], [68.2, 61.4], [69.8, 68.6], [62.4, 69.8], [60.8, 62.2]),
  look: Object.freeze({ color: 0x8a5444, lift: 0.03, texture: "brick_4", tile: 1.4, tint: 0xc98f7c, matte: true }),
});

export const START_SLOPE = Object.freeze({
  ring: line([75.8, 78.0], [52.63, 93.74], [47.0, 98.75], [54.75, 108.95], [54.6, 109.9], [56.3, 111.0], [62.4, 106.4], [68.0, 99.9], [74.3, 95.6], [80.5, 91.6], [83.4, 89.5]),
  base: line([77.4, 76.7], [52.4, 93.2], [44.45, 99.07]),
  faces: Object.freeze(["masonry", "masonry", "masonry", "masonry", "none", "none", "none", "none", "none", "none", "rubble"]),
  rise: 0.9,
  flat: 15,
  blend: 1,
  gone: line([68.2, 92.0], [75.4, 85.6]),
});

export const C28_YARD = Object.freeze({
  wall: C28_WALL,
  ring: line(C28_WALL[0], [98.11, 84.34], [98.06, 85.21], [87.6, 95.0], [83.4, 89.5], [75.8, 78.0]),
  faces: Object.freeze(["masonry", "masonry", "masonry", "masonry", "none", "none"]),
  rise: 1.8,
  ends: Object.freeze([Object.freeze({ at: point(98.5, 84.8), flat: 3, reach: 1, rise: 1.8, inset: 0.45 })]),
  gone: point(84.0, 78.6),
  house: Object.freeze({ use: "yes", levels: null, name: null, ring: line([80.5, 83.0], [86.2, 78.4], [89.3, 77.4], [94.9, 84.5], [86.7, 91.0], [80.5, 83.0]) }),
});

export const WAREHOUSE_TRIM = Object.freeze({
  gone: point(29.47, 112.44),
  building: Object.freeze({ use: "yes", levels: null, name: null, ring: line([32.1, 111.7], [33.9, 114.4], [30.8, 116.4], [34.2, 121.4], [22.4, 129.3], [20.7, 126.7], [12.5, 132.2], [9.6, 127.8], [18.5, 121.9], [19.1, 122.9], [27.1, 117.5], [26.0, 115.7], [32.1, 111.7]) }),
});

const swell = (ring, height, scale, seed) => Object.freeze({ ring, height, scale, seed, clear: 1.2, edge: 3 });
const SWELLS = Object.freeze([
  swell(line([106, 60], [111, 56], [150, 40], [134, 66], [110, 90], [104, 80], [110, 72]), 1.4, 8, 3),
  swell(line([-30, 152], [-8, 137], [6, 127], [10, 131], [-4, 146], [-22, 160]), 1.0, 7, 7),
]);

const lowered = (...points) => Object.freeze(points.map((item) => Object.freeze(item)));
const NORTH_DIPS = Object.freeze([Object.freeze({ reach: 1.5, line: lowered([111.8, 54.5, 0], [94.8, 47.7, 1.0], [75.2, 50, 2.1], [60, 61.7, 2.65], [45, 73.2, 2.75], [30, 84.7, 1.65], [15, 96.3, 0.6], [4.6, 98, 0]) })]);

export const MOSAIC_WALL = Object.freeze({
  tiles: Object.freeze({ broken: 0.045, square: 0.1 }),
  grout: 0.012,
  coping: 0.12,
  skirts: Object.freeze([TIP_SKIRT]),
  colors: Object.freeze({
    white: 0xdedbd2,
    ink: 0x2a2b2d,
    slate: 0x8d9195,
    mint: 0x9cc3d6,
    navy: 0x48525f,
    stone: Object.freeze([0x4b4a47, 0x5f5d58]),
    mortar: 0x34332f,
    blue: 0x3a6ea8,
    sand: 0xcfc3a6,
    grout: 0xc9c7c0,
  }),
  wave: Object.freeze({ scale: 7, navy: 0.3, swing: 0.1 }),
  stone: Object.freeze({ size: 0.34, mortar: 0.035 }),
  mural: Object.freeze({
    ground: 0xb4b6b8,
    wave: Object.freeze({ color: 0x8b9094, scale: 0.45, from: 0.55, share: 0.45 }),
    ball: Object.freeze({ color: 0x4f63ab, spacing: 1.7, radius: 0.15, stem: 0.025, at: 0.68, swing: 0.5, share: 0.7 }),
    bush: Object.freeze({ color: 0x8ea398, spacing: 13, shift: 4, radius: 0.5, at: 0.62, grain: 5, rag: 0.4 }),
    skirt: Object.freeze({ color: 0x85796a, height: 0.24, swing: 0.3, scale: 0.7 }),
  }),
  speckle: 0.035,
  roughness: 0.55,
  fillTint: 0x55663a,
});

export const WALL_RAIL = Object.freeze({
  post: Object.freeze({ size: 0.3, height: 0.66, spacing: 1.17, merge: 2 }),
  bar: Object.freeze({ radius: 0.028, sides: 8, at: 0.5 }),
});

const LOT_ROAD = line([-18.3, 61.3], [-16.8, 47.6], [-16, 27.9], [-14.8, 14]);
const LOT_RING = line([-14.6, 54.2], [-14.2, 47.6], [-13.4, 27.9], [-13.1, 20.4], [-9.7, 21.4], [4.8, 20.2], [23.7, 21.9], [23, 29.2], [20.4, 57.8], [3.7, 56.4], [-5, 53.9], [-14.6, 54.2]);
const LOT_PADS = Object.freeze([Object.freeze({ ring: LOT_RING, like: LOT_ROAD, lift: 0.05, apron: 0, blend: 3 })]);
const XINXING_BEND_PAD = Object.freeze({ ring: line([-86.32, 124.38], [-94.28, 131.08], [-117.48, 103.55], [-109.52, 96.85]), along: point(-0.645, -0.765), apron: 0, blend: 2 });
export const HILL_LOT = Object.freeze({
  ring: LOT_RING,
  gone: point(8.1, 40),
  island: line([-12.1, 47.3], [-12.6, 43.5], [-11.7, 39.8], [-9.4, 38.1], [2.4, 33], [2.4, 48.4], [-9.6, 48.4], [-12.1, 47.3]),
  hedge: line([2.0, 33.8], [2.0, 47.9]),
  banks: Object.freeze([line([-14.4, 54.4], [-11.6, 54], [-5, 53.9], [3.7, 56.4]), line([-13, 17.5], [-11.7, 18.9], [-9.7, 21.4], [4.8, 20.2])]),
});

export const MEILUNSHAN_GROUND = Object.freeze({
  grid: "assets/city/meilunshan/ground",
  pads: Object.freeze([...LOT_PADS, XINXING_BEND_PAD]),
  swells: SWELLS,
  grade: Object.freeze({ sample: 1, passes: 700, join: 1.5, maxGrade: 0.13, limit: Object.freeze(["lane", "street"]), segment: 4, apron: 2.5, blend: 6, maxSlope: 0.5, reach: 12, bucket: 10, area: Object.freeze([-125, -170, 120, 170]), areaFade: 25, dips: NORTH_DIPS }),
  wall: MOSAIC_WALL,
  rail: WALL_RAIL,
  cull: Object.freeze({ cell: 8, most: 1024 }),
  ledges: Object.freeze([
    Object.freeze({ id: "wedge", ring: line(...WEDGE_TIP.arc, ...WEDGE_EDGE.slice(1, 5), MURAL_FROM, WEDGE_EDGE[5], [15.3, 100], [77.1, 52.5], [88.5, 51.6]), base: XINXING_EDGE, rise: 2.3, flat: 30, blend: 1, smooth: XINXING_SMOOTH, rail: true, railless: Object.freeze(["stone", "tip", ...TIP_BARE]), ends: WEDGE_TIP.ends, faces: Object.freeze([...WEDGE_TIP.arc.slice(1).map(() => "shore"), "shore", "shore", "shore", "shore", "shore", "painted", "none", "stone", "stone", "tip"]) }),
    Object.freeze({ id: "west", ring: line([20, 107.9], [0, 122.8], [-29.8, 145], [-47.6, 158.4], [-56, 147.2], [-38.2, 133.8], [11.6, 96.7]), base: XINXING_EDGE, rise: 2.0, flat: 3, blend: 9, smooth: XINXING_SMOOTH, ends: WEST_JOIN, rail: true, faces: Object.freeze(["painted", "wave", "wave", "none", "none", "none", "none"]) }),
    Object.freeze({ id: "parkName", ring: PARK_NAME.ring, base: PARK_NAME.base, rise: PARK_NAME.rise, flat: 30, blend: 1, rail: false, coping: false, faces: PARK_NAME.faces }),
    Object.freeze({ id: "slope", ring: START_SLOPE.ring, base: START_SLOPE.base, rise: START_SLOPE.rise, flat: START_SLOPE.flat, blend: START_SLOPE.blend, coping: false, faces: START_SLOPE.faces }),
    Object.freeze({ id: "c28yard", ring: C28_YARD.ring, base: C28_YARD.wall, rise: C28_YARD.rise, flat: 30, blend: 1, coping: false, faces: C28_YARD.faces, ends: C28_YARD.ends }),
    Object.freeze({ id: "banyanIsland", ring: BANYAN_ISLAND.ring, base: BANYAN_ISLAND.base, rise: BANYAN_ISLAND.rise, flat: 30, blend: 1, coping: false, faces: BANYAN_ISLAND.faces }),
    Object.freeze({ id: "northBend", ring: line(...NORTH_BEND_EDGE, [66.1, 38.1], [80, 36.5], [88, 38]), base: NORTH_BEND_EDGE, rise: 1.3, flat: 2, blend: 7, smooth: CURVE_SMOOTH, faces: Object.freeze(["mural", "mural", "mural", "none", "none", "none", "none"]) }),
    Object.freeze({ id: "northCurve", ring: line([73.4, 47.6], [19.5, 89.0], [12.2, 79.5], [66.1, 38.1]), base: NORTH_CURVE_EDGE, rise: 1.3, flat: 2, blend: 7, smooth: CURVE_SMOOTH, faces: Object.freeze(["mural", "none", "none", "none"]) }),
  ]),
});

export const STATUE = Object.freeze({
  at: point(80.5, 56.55),
  scale: 0.89,
  tone: 0xb3a798,
  facing: point(0.55, 0.84),
  base: Object.freeze({ width: 8, depth: 4.9, height: 0.4, sink: 0.27, tint: 0xa7a59e }),
  model: Object.freeze({ high: "assets/city/meilunshan/statue_fine.glb", low: "assets/city/meilunshan/statue_lite.glb" }),
  obstacle: 3.8,
  sign: Object.freeze({ board: "statue_sign", face: "statue_sign_face", wall: Object.freeze([WEDGE_EDGE[0], WEDGE_EDGE[1]]), inset: 1.65, out: 0.04, gap: 0.22, reach: 1.2, scale: 0.89, size: point(3.38, 1.53), height: 1.47, depth: 0.05, look: STATUE_SIGN }),
});

const HOME_DETAIL = Object.freeze({ balcony: 0.3, cage: 0.6, cageBays: 0.45, juliet: 0, shutter: 0, cooler: 0.55, awning: 0, laundry: 0.3, tank: false, hood: 0.45 });
const tin = (roof, tint, tones) => Object.freeze({ roof, tint, tones: Object.freeze(tones) });

const one = (value) => Object.freeze([value]);
const pickHome = (at, look, kind = "home") => Object.freeze({ at: point(...at), kind, look: Object.freeze(look) });
const pickShed = (at, tinLook, extra = {}) => Object.freeze({ at: point(...at), kind: "shed", tin: tinLook, look: Object.freeze(extra) });
const QUIET = Object.freeze({ ...HOME_DETAIL, balcony: 0, cage: 0, laundry: 0 });
const pickPlain = (at, look) => Object.freeze({ at: point(...at), kind: "plain", look: Object.freeze(look) });
const FAR_EAST = Object.freeze({ levels: Object.freeze([3, 3]), wallTextures: one("white_stucco_02"), tones: one(0xe8e5dc), roofColor: 0x9a9c9c, pitchedRoof: null });

const C28_HOME = Object.freeze({ bright: 1, lift: 1.8, windows: false, levels: Object.freeze([1, 1]), wallTextures: one("white_planks_clean"), tones: one(0xe6eef0), roofColor: 0x5d6b63, roofTint: 0x8a9a90, pitchedRoof: Object.freeze({ gable: true, inset: 0.3, rise: 1.6, overhang: 0.6, edge: Object.freeze({ color: 0x1f4637, tall: 0.16 }) }), detail: Object.freeze({ ...QUIET, cooler: 0.5, hood: 0 }) });

export const COTTAGE_WINDOWS = Object.freeze({ bay: 4.4, minEdge: 3, width: 1.5, sill: 1.6, height: 1.25, bar: 0.06, proud: 0.05, pane: 0.02, frame: 0xeef0ef, louver: 0xc4c9c9, bank: Object.freeze({ minEdge: 9, count: 4, width: 1.2, pitch: 1.32, sill: 1.55, height: 1.5, at: 0.55 }) });

const PICKS = Object.freeze([
  pickHome([86.9, 83.2], C28_HOME, "cottage"),
  pickShed([21.5, 121.3], tin(0xa3adb2, 0xb4bec3, [0xc6d6df]), { rise: 1.8 }),
  pickPlain([291.1, -9.8], FAR_EAST),
  pickPlain([318.6, -34.0], FAR_EAST),
]);

export const XINXING_SOUTH = Object.freeze({
  picks: PICKS,
  pickMatch: 4,
  ring: line([120, 55], [140, 110], [100, 150], [40, 190], [-20, 215], [-70, 215], [-95, 185], [-60, 165], [-28, 150], [50, 90], [88, 66]),
  salt: 811,
  keyScale: point(31, 17),
  shedShare: 0.55,
  shedLevels: Object.freeze([1, 1]),
  shedWalls: Object.freeze(["corrugated_iron"]),
  shedRise: 1.0,
  wallRibs: false,
  tins: Object.freeze([tin(0x3f6f9e, 0x5f86ac, [0xcdd2d4, 0xc4cacd, 0xbcc4c9]), tin(0x8e4a35, 0xa0583f, [0xd8d0bf, 0xc9bfae, 0xd2c4b0]), tin(0x6f8780, 0x8aa098, [0xd2dbd6, 0xc3ccc6, 0xdfe4e0]), tin(0x4e5a58, 0x66726f, [0xb9bfc2, 0xaeb4b6, 0xc4c8c6]), tin(0xa7abad, 0xb7bbbd, [0xc9cbc8, 0xbfc2c2, 0xcfccc3])]),
  homeLevels: Object.freeze([1, 2]),
  homeWalls: Object.freeze(["white_stucco_02", "beige_wall_001", "tw_small_tile", "rectangular_facade_tiles"]),
  homeTones: Object.freeze([0xf2efe6, 0xe8e2d4, 0xd9d6cf, 0xe6d6c2, 0xd8cfc6]),
  windowWide: Object.freeze([0.42, 0.62]),
  windowTall: Object.freeze([0.42, 0.52]),
  homeRoof: 0x8e8c86,
  homeDetail: HOME_DETAIL,
  dressed: Object.freeze(["high"]),
  lowHomes: Object.freeze([point(86.6, 81.7)]),
  lowMatch: 4,
  lowRise: 1.4,
  yard: Object.freeze({ items: false, townhouse: Object.freeze({ yard: false, life: false, sideYard: false }), dress: Object.freeze({ pots: false, mailColors: Object.freeze([0xa9adaf, 0x6d7174, 0xc2c4c3]) }) }),
});

export const HOUSE_AGE = Object.freeze({ weather: Object.freeze({ dripDepth: 0.48, dripReach: 2.4, topDepth: 0.4, topReach: 3.2, patchDepth: 0.17, streakDepth: 0.34, ledgeDirt: 0.42, seamShade: 0.74 }) });

const tiers = (...list) => Object.freeze(list.map(([level, upTo = Infinity]) => Object.freeze({ level, upTo })));
export const HILL_CAR_TILT = Object.freeze({ most: 0.1 });
export const HILL_VEHICLE_LEVELS = Object.freeze({
  car: Object.freeze({ high: tiers([0, 5], [1, 45], [2]), low: tiers([1, 8], [2]) }),
  shadowProxy: Object.freeze({ level: 1 }),
});

export const HOUSE_KIT_SPLIT = Object.freeze({ minTriangles: 4000, chunk: 30, minPiece: 400 });
export const HILL_SHADOW_FAR = Object.freeze({ reach: 55, biggest: 60, keep: Object.freeze(["statue_fine", "statue_lite", "statue_sign", "statue_sign_face"]) });
export const BIG_TILES = Object.freeze({ size: 150, minTriangles: 12000, tiers: Object.freeze(["high"]), keepWhole: Object.freeze(["MeshBasicMaterial"]), minPiece: 2500 });
export const HILL_INSTANCE_SECTORS = Object.freeze({ high: 4 });
export const HOUSE_SIDING_GAIN = Object.freeze({ white_planks_clean: 1.45 });
export const HOUSE_SIDING_TILE = Object.freeze({ white_planks_clean: 3.6 });
export const HOUSE_SIDING_TURN = Object.freeze(["white_planks_clean"]);
export const HOUSE_PLINTH = Object.freeze({ white_planks_clean: Object.freeze({ height: 1.15, color: 0x4e5357, mottle: 0.12 }) });

export const HILL_NIGHT =Object.freeze({ sunIntensity: 0.6, environment: 0.06, sunColor: 0x9db0d8 });
