import { EAST_FENCE_LOOK, EAST_TRACK_FENCE } from "./eastGateConfig.js";

const look = (tint, roughness = 0.85, metalness = 0) => Object.freeze({ tint, roughness, metalness });
const textured = (texture, tint, meters, gain = 1) => Object.freeze({ texture, tint, meters, gain });
const MEILUN_COURT_BLUE = 0x3e6b9e;

// 見 docs/技術規範.md 第 9 節第 121 條「球場綠」：照 B26 量（a* −32、L* 57），原本 0x0f9c46 出來偏淺偏灰；暗綠 0x00702e 反而更灰（a* −14.5），亮綠 0x00b04a 最綠（a* −26.7）但 b* 偏黃，取中間。
const FENGCHIA_COURT = Object.freeze({ court: 0x00b050, tennis: 0x00b056 });

export const VENUE_LOOK = Object.freeze({
  concrete: textured("concrete_wall_008", 0xd2d0c8, 3),
  terrace: textured("brushed_concrete", 0xb9c0b6, 3),
  terraceShade: textured("concrete_wall_008", 0xa9aea4, 3),
  brick: textured("brick_4", 0xe6c2b4, 1.6),
  roof: textured("concrete_wall_008", 0xe0ded6, 4),
  lattice: look(0xd5d2c9, 0.8),
  beige: look(0xd3d0c6, 0.85),
  white: look(0xeeede8, 0.6),
  wallWhite: textured("white_stucco_02", 0xe2e0d8, 2.5),
  wallGrey: textured("concrete_wall_008", 0xd6d3ca, 3),
  slab: textured("concrete_slab_wall", 0xc9c6be, 3),
  column: textured("concrete_wall_008", 0xd8c4b8, 3),
  shutter: textured("painted_metal_shutter", 0xd4d8db, 2.2),
  shutterWarm: textured("painted_metal_shutter", 0x9d978a, 1.4),
  glassDoor: look(0x24303a, 0.15, 0.6),
  window: look(0x2a3238, 0.25, 0.4),
  blueStep: look(0x2f62b0, 0.85),
  steel: look(0x9aa1a6, 0.45, 0.6),
  frameRed: look(0xb8362c, 0.6),
  hurdleBlack: look(0x1e1f21, 0.6),
  mat: look(0x2a57a5, 0.75),
  wood: textured("dark_wooden_planks", 0xe8dccb, 1.2),
  cone: look(0xe2571f, 0.6),
  sand: textured("sand_01", 0xc7ad84, 1.6),
  rubber: look(0x4a4744, 0.9),
  bronze: look(0x8f7c63, 0.45, 0.55),
  whitewash: textured("white_stucco_02", 0xcfccc3, 2),
  drumRed: look(0x6e3424, 0.8),
  whiteBrick: textured("whitewashed_brick", 0xf4f2ec, 2),
  archDark: look(0x2b2a28, 0.95),
  lamp: Object.freeze({ tint: 0xf4f1e6, roughness: 0.4, metalness: 0, glow: 0.2, aimedGlow: 6 }),
  brickRed: textured("brick_wall_001", 0xe07a58, 1.6),
  glassDark: look(0x26333c, 0.18, 0.55),
  windowBand: look(0x66757e, 0.35, 0.25),
  glassBlue: look(0x7f9db0, 0.14, 0.6),
  glassGrey: look(0x56697a, 0.2, 0.5),
  towerCream: look(0xc4a468, 0.9),
  columnGrey: look(0xa7a8a4, 0.8),
  roofWhite: look(0xe9e8e2, 0.7),
  rock: textured("japanese_stone_wall", 0xb4b1aa, 2.2),
  pinkColumn: textured("white_stucco_02", 0xdcc0b8, 2.5),
  facadeTile: textured("rectangular_facade_tiles", 0xfff9ee, 1.6, 4.4),
  facadeCream: textured("rectangular_facade_tiles", 0xfff5e0, 1.2, 5.2),
  // 見 docs/技術規範.md 第 9 節第 175 條「人言北面」：只有人言大樓用。
  renyanGranite: textured("rectangular_facade_tiles", 0xc99088, 2.4, 3.2),
});

const netting = (color, pitch, wire, extra = {}) => Object.freeze({ color, pitch, wire, far: Object.freeze([0.25, 0.6]), opacity: 0.95, roughness: 0.9, metalness: 0, diagonal: false, ...extra });

export const NETTING = Object.freeze({
  goal: netting(0xcfcec8, 0.12, 0.04, { knot: Object.freeze({ size: 1.6, shade: 0.8 }) }),
  cage: netting(0x2b2f2c, 0.1, 0.05, { knot: Object.freeze({ size: 1.5, shade: 0.9 }) }),
  rail: netting(0x8b4f33, 0.12, 0.3, { bars: true, roughness: 0.7 }),
  rungs: netting(0x9aa1a6, 0.3, 0.16, { bars: true, roughness: 0.45, metalness: 0.6 }),
  grid: netting(0xe2e4e1, 0.075, 0.13, { roughness: 0.55, metalness: 0.2 }),
});

export const FENCE_LOOK = Object.freeze({
  0x3f7a55: Object.freeze({ wire: 0x2f4f3c, windscreen: 2.6, cloth: 0x2d5a40, curb: 0 }),
  0x9aa3a8: Object.freeze({ wire: 0x9aa3a8, windscreen: 0, cloth: 0, curb: 0.5 }),
  // 見 docs/技術規範.md 第 9 節第 179 條「東側步道矮鐵網」。
  [EAST_TRACK_FENCE.color]: EAST_FENCE_LOOK,
  rail: 0.05,
  cloth: 0.03,
  curbWidth: 0.2,
});
export const FLAG = Object.freeze({ url: "assets/venue/flag_roc.svg", size: Object.freeze([3, 2]) });
export const FENCE = Object.freeze({ opacity: 0.55, postEvery: 3, post: 0.05 });

export const STANDS = Object.freeze({
  tread: 0.8,
  seatShare: 0.7,
  shade: 0.7,
  rail: Object.freeze({ height: 1.05, bar: 0.05, postEvery: 2 }),
  title: Object.freeze({ ground: 0xa8342b, ink: 0xf4f0e6, aspect: 6 }),
  campus: Object.freeze({
    riser: 0.4,
    base: 2.4,
    back: 8,
    brick: 1.3,
    centreWall: 12.2,
    roof: Object.freeze({ back: 12.8, front: 13.6, overhang: 3, thick: 0.4, ribEvery: 2.1, rib: Object.freeze([0.24, 1.5]), ribFront: 0.35 }),
    columns: Object.freeze({ every: 7.5, size: 0.7 }),
    banner: Object.freeze({ width: 14, height: 2.4, lift: 9.4 }),
  }),
  // 規則見 docs/技術規範.md 第 9 節第 125 條（主看台高度）；座位區與台基的比例見第 143 條。
  county: Object.freeze({
    riser: 0.2,
    base: 2.8,
    back: 4.3,
    // 規則見 docs/技術規範.md 第 9 節第 141 條（主看台座位由外往內黃、粉、紅，照 2026-10 街景）。
    bands: Object.freeze([0xdcc067, 0xd8a0aa, 0xcc4f3e]),
    windows: Object.freeze({ every: 2.6, size: 0.5, lift: 1.5 }),
    centre: Object.freeze({ floors: 3, floorHeight: 2.9, depth: 12, upperShare: 0.45, seats: Object.freeze({ riser: 0.31, stair: 1.8, stairSteps: 2, material: "blueStep" }) }),
    roof: Object.freeze({ height: 8.7, thick: 1.1, span: 42, depth: 15, overhang: 4 }),
    columns: Object.freeze({ size: 1, inset: 1.5, endPosts: true }),
    stairs: Object.freeze({ width: 4, run: 5 }),
    backWall: "facadeTile",
    banner: Object.freeze({ width: 4.2, height: 0.7, lift: 3.35, x: -4.25, ahead: 0.08 }),
  }),
  terrace: Object.freeze({ tread: 0.75, riser: 0.38, gap: 1.5, stepMeters: 2.5 }),
});

// 見 docs/技術規範.md 第 9 節第 155 條「主看台座椅」（單椅尺寸推測：座寬 0.44、座深 0.36、座高 0.4、椅背頂 0.78）。
export const STAND_CHAIR = Object.freeze({
  size: Object.freeze({ width: 0.44, depth: 0.36, seat: 0.4, front: 0.1, back: 0.78, thick: 0.04 }),
  roughness: 0.6,
});

export const MURAL = Object.freeze({
  period: 4.6,
  lift: 0.12,
  height: 1.5,
  pixels: Object.freeze([512, 150]),
  anisotropy: 8,
  ground: 0xcfcdc5,
  fill: 0x6f86c4,
  line: 0xc97f62,
  stroke: 0x18245c,
  waves: Object.freeze({
    fill: Object.freeze({ level: 0.34, swing: 0.28, phase: 0 }),
    line: Object.freeze({ level: 0.5, swing: 0.2, phase: 0.3, width: 0.09 }),
    stroke: Object.freeze({ level: 0.42, swing: 0.32, phase: 0.5, width: 0.18, below: 0.35 }),
  }),
});

export const KIT = Object.freeze({
  goal: Object.freeze({ width: 7.32, height: 2.44, depth: 1.8, tube: 0.06, radius: 0.5 }),
  smallGoal: Object.freeze({ width: 3, height: 2, depth: 1.2, tube: 0.04, radius: 0.4, fill: 0.75, rows: Object.freeze([0, 0.5, 1]) }),
  rugbyPosts: Object.freeze({ gap: 5.6, height: 9, bar: 3, tube: 0.07, radius: 0.4 }),
  hurdle: Object.freeze({ width: 1.2, height: 0.914, foot: 0.7, footBack: 0.1, tube: 0.02, board: Object.freeze([0.07, 0.02]), stripes: 5, radius: 0.3 }),
  shotCircle: Object.freeze({ radius: 1.0675, rim: 0.06, lift: 0.035, inset: 0.004, sides: 28, board: Object.freeze([1.21, 0.1, 0.112]) }),
  longJump: Object.freeze({ runway: 40, width: 1.22, pit: Object.freeze([9, 2.75]), lift: 0.036 }),
  highJump: Object.freeze({
    mat: Object.freeze([5, 0.6, 3]),
    standard: 2.3,
    bar: 1.4,
    gap: 4.04,
    radius: 2.4,
    cover: Object.freeze({ thick: 0.12, overhang: 0.05, color: 0x23488c }),
    seams: Object.freeze({ count: 3, width: 0.06, proud: 0.005, color: 0x1b3567 }),
    upright: Object.freeze({ size: 0.06, foot: Object.freeze([0.6, 0.06, 0.45]), peg: Object.freeze([0.06, 0.06, 0.12]), standoff: 0.3 }),
    crossbar: 0.06,
  }),
  // 見 docs/技術規範.md 第 9 節第 155 條「撐竿跳」（墊 6×6×0.8、立柱 5.2、橫竿 4.5，推測）。
  poleVault: Object.freeze({
    mat: Object.freeze([6, 0.8, 6]),
    standard: 5.2,
    bar: 4.5,
    gap: 6.6,
    radius: 4.4,
    cover: Object.freeze({ thick: 0.12, overhang: 0.05, color: 0x23488c }),
    seams: Object.freeze({ count: 4, width: 0.06, proud: 0.005, color: 0x1b3567 }),
    upright: Object.freeze({ size: 0.1, foot: Object.freeze([0.9, 0.08, 0.7]), peg: Object.freeze([0.08, 0.08, 0.5]), standoff: -1.2 }),
    crossbar: 0.04,
    plantBox: Object.freeze({ size: Object.freeze([0.6, 0.03, 1.0]), at: 0.5 }),
  }),
  bars: Object.freeze({ gap: 1.6, heights: Object.freeze([2, 2.3]), tube: 0.045, cap: 0.1, radius: 0.2 }),
  bench: Object.freeze({ length: 1.8, seat: 0.45, depth: 0.4, back: 0.85, plank: 0.05, legInset: 0.15, backPlanks: 3, radius: 0.5 }),
  cone: Object.freeze({ radius: 0.13, height: 0.3, tip: 0.18, sides: 12 }),
  lightPole: Object.freeze({ height: 16, radius: 0.45, glowShare: 1 }),
  flagpole: Object.freeze({ height: 11, tube: 0.06, radius: 0.2, taper: 0.6, sides: 10 }),
  blocks: Object.freeze({ rail: Object.freeze([0.1, 0.04, 0.9]), pedal: Object.freeze([0.12, 0.14, 0.18]), gap: 0.4, pedalShift: 0.09 }),
  cauldron: Object.freeze({
    base: Object.freeze([14, 3.2]),
    top: 3,
    height: 3.6,
    pillar: Object.freeze({ width: 2.6, proud: 0.35, foot: 0.25, slabs: 5, groove: 0.07, inset: 0.06 }),
    bowl: Object.freeze({
      stem: Object.freeze([0.18, 0.45]),
      profile: Object.freeze([[0.2, 0], [0.45, 0.12], [0.7, 0.16], [0.75, 0.24], [0.95, 0.3], [1, 0.38], [1.12, 0.44], [1.16, 0.52], [1.08, 0.54]]),
    }),
    arches: Object.freeze([
      Object.freeze({ at: 2.75, width: 0.75, height: 1.65, sill: 0.25 }),
      Object.freeze({ at: 4.05, width: 0.65, height: 1.25, sill: 0.25 }),
      Object.freeze({ at: 5.25, width: 0.5, height: 0.6, sill: 0.2 }),
    ]),
    archProud: 0.01,
    curb: Object.freeze([0.35, 0.25, 1.1]),
    steps: Object.freeze({ count: 14, proud: 0.1, inset: 0.03 }),
    rail: Object.freeze({ height: 0.95, bar: 0.06, posts: 6, inset: 0.1 }),
    radius: 4,
  }),
});

export const JUMP_PIT = Object.freeze({
  sand: Object.freeze({ level: 0.04, cells: Object.freeze([45, 22]), margin: 0.15, landing: Object.freeze([3.2, 1.4, 0.8]), dent: 0.03, ripple: 0.01, rakeEvery: 0.5, rake: 0.005 }),
  rim: Object.freeze({ width: 0.12, height: 0.2, proud: 0.05 }),
  takeoff: Object.freeze({ at: 1, board: 0.2, plasticine: 0.1, frame: 0x6b6e70, clay: 0xd9d4c4, thick: 0.016, margin: 0.04 }),
});

export const SURROUNDS = Object.freeze({
  // 見 docs/技術規範.md 第 9 節第 113 條：逢甲球場照 B26 改成較飽和的綠。
  courts: Object.freeze({ lift: 0.026, colors: Object.freeze({ basketball: 0x3f8a66, tennis: 0x3b6ea8, volleyball: 0xb86a50, handball: 0x3f8a66, multi: 0x7d9a68 }), venues: Object.freeze({ fengchia: Object.freeze({ tennis: FENGCHIA_COURT.tennis, basketball: FENGCHIA_COURT.court, handball: FENGCHIA_COURT.court, multi: FENGCHIA_COURT.court }), meilun: Object.freeze({ basketball: MEILUN_COURT_BLUE }) }) }),
  pool: Object.freeze({ lift: 0.03, color: 0x3aa6cf, roughness: 0.12, rim: 0.5 }),
  line: Object.freeze({ width: 0.1, lift: 0.01, color: 0xf2f0ea }),
  wall: Object.freeze({ height: 1.5, thick: 0.2, radius: 0.3, step: 0.8 }),
  fence: Object.freeze({ height: 1.8, thick: 0.06, radius: 0.3, step: 0.8, color: 0x8f9a9f }),
});

export const CAMPUS = Object.freeze({
  tower: Object.freeze({ floor: 3.6, floors: 12, base: 2, endPier: 0.09, striped: 0.2, glass: 0.15, stripe: 0.45, sill: 1.75, mullionEvery: 1.6, paneEvery: 2.4, paneShare: 0.55, crown: Object.freeze({ end: 1.4, middle: 5, gable: 3.6 }) }),
  gym: Object.freeze({ height: 17, glass: 6.5, columnEvery: 8, column: 0.55, roofRise: 3.5, eave: 2 }),
  climbing: Object.freeze({ height: 14, roof: 2.4, posts: 2.6 }),
});

export const FLOODS = Object.freeze({
  color: 0xfff1d6,
  intensity: 6500,
  reach: 210,
  decay: 2,
  fullAt: 260,
  aimed: Object.freeze({ color: 0xf4f2ec, intensity: 7500, angle: 0.55, penumbra: 0.55, aimShare: 0.7 }),
  shadow: Object.freeze({ casters: 1, mapSize: 2048, bias: -0.0003, normalBias: 0.05, near: 4, focus: 1, refresh: 6, everyFrames: 2 }),
});

export const PALM = Object.freeze({
  trunk: Object.freeze({ height: Object.freeze([9, 12.5]), base: 0.24, top: 0.11, bulge: 0.15, color: 0x8b8474 }),
  crown: Object.freeze({ fronds: 13, length: Object.freeze([3.4, 4.3]), droop: 1.15, rise: 0.8, leaflets: 26, leaflet: Object.freeze([0.95, 0.055]), sag: 0.55, color: 0x4c7a3a, sheath: Object.freeze([0.2, 1.3]), sheathColor: 0x7f9a54 }),
  radius: 0.3,
});
