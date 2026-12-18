// 地點 meilunshan（顯示名稱在 src/config.js 的 SESSION.scenes）的地面高低與入口設定。規則見 docs/技術規範.md 第 9 節第 71、72 條。
import { STATUE_SIGN } from "./meilunshanSigns.js";

const point = (x, z) => Object.freeze([x, z]);
const line = (...points) => Object.freeze(points.map(([x, z]) => point(x, z)));

const XINXING_EDGE = line([106, 54.5], [86, 62.2], [48.1, 87.1], [20, 107.9], [-29.8, 145], [-47.6, 158.4]);

const NORTH_CURVE_EDGE = line([73.4, 47.6], [19.5, 89.0]);

const lowered = (...points) => Object.freeze(points.map((item) => Object.freeze(item)));
const NORTH_DIPS = Object.freeze([Object.freeze({ reach: 1.5, line: lowered([111.8, 54.5, 0], [94.8, 47.7, 1.0], [75.2, 50, 2.1], [60, 61.7, 2.65], [45, 73.2, 2.75], [30, 84.7, 1.65], [15, 96.3, 0.6], [4.6, 98, 0]) })]);

export const MOSAIC_WALL = Object.freeze({
  tiles: Object.freeze({ broken: 0.045, square: 0.1 }),
  grout: 0.012,
  coping: 0.12,
  colors: Object.freeze({
    white: 0xdedbd2,
    ink: 0x2a2b2d,
    slate: 0x8d9195,
    mint: 0x9cc3d6,
    navy: 0x2f463a,
    stone: Object.freeze([0x4b4a47, 0x5f5d58]),
    mortar: 0x34332f,
    blue: 0x3a6ea8,
    sand: 0xcfc3a6,
    grout: 0xc9c7c0,
  }),
  wave: Object.freeze({ scale: 7, navy: 0.3, swing: 0.1 }),
  stone: Object.freeze({ size: 0.34, mortar: 0.035 }),
  mural: Object.freeze({ spacing: 4.2, radius: 0.5, at: 0.62, band: 0.22, grey: 0.35 }),
  speckle: 0.035,
  roughness: 0.55,
  fillTint: 0x55663a,
});

export const WALL_RAIL = Object.freeze({
  post: Object.freeze({ size: 0.2, height: 0.9, spacing: 1.8 }),
  bar: Object.freeze({ radius: 0.035, sides: 8, at: 0.62 }),
});

export const MEILUNSHAN_GROUND = Object.freeze({
  grid: "assets/city/meilunshan/ground",
  grade: Object.freeze({ sample: 1, passes: 700, join: 1.5, maxGrade: 0.13, limit: Object.freeze(["lane", "street"]), segment: 4, apron: 2.5, blend: 6, maxSlope: 0.5, reach: 12, bucket: 10, area: Object.freeze([-125, -170, 120, 170]), areaFade: 25, dips: NORTH_DIPS }),
  wall: MOSAIC_WALL,
  rail: WALL_RAIL,
  ledges: Object.freeze([
    Object.freeze({ id: "wedge", ring: line([106, 54.5], [86, 62.2], [48.1, 87.1], [20, 107.9], [15.3, 100], [77.1, 52.5], [94.4, 51.2]), base: XINXING_EDGE, rise: 1.9, flat: 30, blend: 1, rail: true, faces: Object.freeze(["wave", "wave", "wave", "plain", "stone", "stone", "tip"]) }),
    Object.freeze({ id: "west", ring: line([20, 107.9], [-29.8, 145], [-47.6, 158.4], [-56, 147.2], [-38.2, 133.8], [11.6, 96.7]), base: XINXING_EDGE, rise: 1.7, flat: 3, blend: 9, rail: true, faces: Object.freeze(["wave", "wave"]) }),
    Object.freeze({ id: "northCurve", ring: line([73.4, 47.6], [19.5, 89.0], [12.2, 79.5], [66.1, 38.1]), base: NORTH_CURVE_EDGE, rise: 2.2, flat: 2, blend: 7, faces: Object.freeze(["mural"]) }),
  ]),
});

export const STATUE = Object.freeze({
  at: point(72.8, 64.7),
  facing: point(0.55, 0.84),
  base: Object.freeze({ width: 9, depth: 5.5, height: 0.45, sink: 0.3, tint: 0xa7a59e }),
  model: Object.freeze({ high: "assets/city/meilunshan/statue_fine.glb", low: "assets/city/meilunshan/statue_lite.glb" }),
  obstacle: 4.5,
  sign: Object.freeze({ board: "statue_sign", face: "statue_sign_face", wall: Object.freeze([point(86, 62.2), point(48.1, 87.1)]), out: 0.04, gap: 0.22, reach: 1.2, size: point(3.38, 1.53), height: 1.65, depth: 0.05, look: STATUE_SIGN }),
});

const HOME_DETAIL = Object.freeze({ balcony: 0.3, cage: 0.6, cageBays: 0.45, juliet: 0, shutter: 0, cooler: 0.55, awning: 0, laundry: 0.3, tank: false, hood: 0.45 });
const tin = (roof, tint, tones) => Object.freeze({ roof, tint, tones: Object.freeze(tones) });

const one = (value) => Object.freeze([value]);
const pickHome = (at, look) => Object.freeze({ at: point(...at), kind: "home", look: Object.freeze(look) });
const pickShed = (at, tinLook, extra = {}) => Object.freeze({ at: point(...at), kind: "shed", tin: tinLook, look: Object.freeze(extra) });
const QUIET = Object.freeze({ ...HOME_DETAIL, balcony: 0, cage: 0, laundry: 0 });

// 逐棟指定：見 docs/技術規範.md 第 9 節第 87 條。
const PICKS = Object.freeze([
  pickHome([61.0, 97.0], { levels: Object.freeze([1, 1]), wallTextures: one("dark_wooden_planks"), tones: one(0xe2dacd), roofColor: 0x6d8290, pitchedRoof: Object.freeze({ gable: true, inset: 0.5, rise: 0.7 }), detail: Object.freeze({ ...QUIET, cooler: 0, hood: 0 }), windowWide: Object.freeze([0.62, 0.7]), windowTall: Object.freeze([0.55, 0.6]) }),
  pickHome([54.3, 102.5], { levels: Object.freeze([2, 2]), wallTextures: one("beige_wall_001"), tones: one(0xe6dcc0), roofColor: 0x7d5a3c, pitchedRoof: Object.freeze({ gable: true, inset: 0.5, rise: 1.6 }), detail: Object.freeze({ ...QUIET, cooler: 0.6 }) }),
  pickHome([86.9, 83.2], { levels: Object.freeze([1, 1]), wallTextures: one("white_stucco_02"), tones: one(0xeeede8), roofColor: 0x9a9c9c, pitchedRoof: null, detail: Object.freeze({ ...QUIET, cooler: 0.5, hood: 0 }) }),
  pickShed([68.2, 92.0], tin(0x7e4a36, 0x8f5a42, [0xb9b2a4])),
  pickShed([75.4, 85.6], tin(0x5f6e70, 0x76868a, [0xc4c8c4])),
  pickShed([21.5, 121.3], tin(0xa3adb2, 0xb4bec3, [0xc6d6df]), { rise: 1.8 }),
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
  tins: Object.freeze([tin(0x3f6f9e, 0x5f86ac, [0xe8edf1, 0xdfe6ec, 0xd9e2ea]), tin(0x8e4a35, 0xa0583f, [0xd8d0bf, 0xc9bfae, 0xd2c4b0]), tin(0x6f8780, 0x8aa098, [0xd2dbd6, 0xc3ccc6, 0xdfe4e0]), tin(0x4e5a58, 0x66726f, [0xb9bfc2, 0xaeb4b6, 0xc4c8c6]), tin(0xa7abad, 0xb7bbbd, [0xe4e6e4, 0xd6dadb, 0xeceae2])]),
  homeLevels: Object.freeze([1, 2]),
  homeWalls: Object.freeze(["white_stucco_02", "beige_wall_001", "tw_small_tile", "rectangular_facade_tiles"]),
  homeTones: Object.freeze([0xf2efe6, 0xe8e2d4, 0xd9d6cf, 0xe6d6c2, 0xd8cfc6]),
  windowWide: Object.freeze([0.42, 0.62]),
  windowTall: Object.freeze([0.42, 0.52]),
  homeRoof: 0x8e8c86,
  homeDetail: HOME_DETAIL,
  dressed: Object.freeze(["high"]),
  lowHomes: Object.freeze([point(86.6, 81.7), point(54.4, 102.5)]),
  lowMatch: 4,
  lowRise: 1.4,
});

export const HILL_NIGHT = Object.freeze({ sunIntensity: 0.6, environment: 0.06, sunColor: 0x9db0d8 });
