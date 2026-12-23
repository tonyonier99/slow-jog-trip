import { EAST_PERIMETER_SKIP } from "./eastGateConfig.js";

// 見 docs/技術規範.md 第 9 節第 198 條「外圍樹」：看台後面與西南角不多長樹（全校樹的大小跟著清單順序走，棵數不能變）。
const STAND_REAR_SKIP = Object.freeze([Object.freeze([-60, 58, -55, 62]), Object.freeze([-68.5, 62.5, -66, 64.5]), Object.freeze([-34, 66, 41, 70])]);

const run = (from, to, offset) => Object.freeze({ from, to, offset });
const gate = (along, offset, width, title) => Object.freeze({ along, offset, width, title });

export const HEDGE = Object.freeze({
  step: 1,
  width: 0.8,
  height: 0.85,
  core: Object.freeze({ inset: 0.12, drop: 0.15 }),
  minRun: 4,
  clear: 0.7,
  gateGap: 0.05,
  color: 0x3a5a30,
  blob: Object.freeze({ squash: 0.8, lift: 0.62, scale: Object.freeze([0.75, 1]), tints: Object.freeze([0x4f6f3a, 0x466436, 0x55753c, 0x3f5c38]) }),
});

export const SHRUB = Object.freeze({ clump: 3, spread: 0.9, out: 1.3, scale: Object.freeze([1.4, 2]), clear: 0.6, radius: 0.7 });

export const GATE = Object.freeze({
  pillar: Object.freeze([0.55, 2.4, 0.55]),
  cap: Object.freeze([0.7, 0.14, 0.7]),
  lintel: Object.freeze({ height: 2.75, size: Object.freeze([0.3, 0.4]) }),
  sign: Object.freeze({ height: 0.62, lift: 3.3, board: 0.06 }),
  pillarColor: 0xe9e6dc,
  capColor: 0x8e8b84,
  lintelColor: 0x6d6a64,
  radius: 0.45,
});

export const SHED = Object.freeze({
  size: Object.freeze([6.4, 3, 4.2]),
  plinth: Object.freeze({ height: 0.3, grow: 0.06 }),
  eave: Object.freeze({ front: 0.9, side: 0.35, back: 0.3, thick: 0.18, fascia: 0.3 }),
  shutter: Object.freeze({ at: -0.7, width: 3.6, height: 2.4, ribEvery: 0.14, rib: 0.025, proud: 0.04, box: Object.freeze([0.38, 0.36]), guide: 0.08 }),
  door: Object.freeze({ width: 0.9, height: 2.05, at: 2.1, thick: 0.05 }),
  sign: Object.freeze({ width: 1.8, height: 0.3, lift: 2.32, at: 2.1 }),
  title: "器材室",
  wallColor: 0xe6e3da,
  plinthColor: 0x9a978f,
  roofColor: 0x7d8186,
  shutterColor: 0xb7bcbf,
  ribColor: 0x9ca1a4,
  boxColor: 0x8f9498,
  doorColor: 0x4d6f8f,
});

export const RACK = Object.freeze({
  slot: 0.9,
  hoop: Object.freeze({ height: 0.8, depth: 0.7, tube: 0.045 }),
  rail: 0.06,
  bikeShare: 0.7,
  bikeShift: 0.22,
  radius: 0.45,
  tints: Object.freeze([0xc8372d, 0x2f5fa8, 0x2a2c30, 0xe0e0dc, 0x2f7d4f, 0xd9a520]),
});

export const SPACE = Object.freeze({ areaKinds: Object.freeze(["lot"]), pointRadius: Object.freeze({ tree: 0.6, bench: 1 }), wallReach: 0.3 });

export const PERIMETER_TREES = Object.freeze({ clear: 1.6, gateLane: Object.freeze({ out: 5, radius: 4 }), jitter: 2, alongJitter: 0.5, crowd: 0.5, salt: 61 });

const tier = (size, y) => Object.freeze([size, 0, y, 0]);

export const PINE = Object.freeze({
  kit: Object.freeze({
    trunk: 2.6,
    crown: 2.3,
    trunkTop: 0.12,
    trunkBase: 0.32,
    squash: 0.55,
    limb: Object.freeze([0.04, 0.08]),
    lumps: Object.freeze([tier(1.25, 0.3), tier(1.15, 1.25), tier(1.05, 2.2), tier(0.95, 3.1), tier(0.82, 3.95), tier(0.7, 4.75), tier(0.56, 5.45), tier(0.42, 6.05), tier(0.28, 6.55)]),
    branches: Object.freeze([]),
  }),
  scale: Object.freeze([0.9, 1.15]),
  tint: 0x5f7a52,
  clear: 2,
  radius: 0.45,
  salt: 67,
});

export const SALTS = Object.freeze({ blobYaw: 3, blobScale: 4, blobTint: 5, bike: 7, bikeFlip: 8, bikeTint: 9, shrubTurn: 11, shrubScale: 12 });

export const PERIMETER = Object.freeze({
  fengchia: Object.freeze({
    hedges: Object.freeze([run(0, 398.2, 16.45)]),
    // 見 docs/技術規範.md 第 9 節第 198 條「外圈綠籬」：[x0, z0, x1, z1] 之外的綠籬、門柱照片裡沒有，不畫也不擋人（算樹位時照舊算進去）。
    // 見 docs/技術規範.md 第 9 節第 204 條「操場東緣」：A44、A45 鐵網內沒有綠籬，整圈都不畫。
    shown: Object.freeze([0, 0, 0, 0]),
    gates: Object.freeze([gate(178, 16.45, 5, "逢甲大學 操場"), gate(229, 16.45, 5, "逢甲大學 操場"), gate(352, 16.45, 5, "逢甲大學 操場")]),
    // 見 docs/技術規範.md 第 9 節第 162 條「攀岩塔旁白盒」。
    shed: null,
    racks: Object.freeze([Object.freeze({ along: 366, offset: 21.8, slots: 9 }), Object.freeze({ along: 372.5, offset: 21.8, slots: 9 })]),
    trees: Object.freeze({ rows: Object.freeze([22.5, 27, 31.5]), every: 7.5, skip: Object.freeze([...EAST_PERIMETER_SKIP, ...STAND_REAR_SKIP]) }),
    pines: Object.freeze([Object.freeze([-104, -39]), Object.freeze([-124, -56]), Object.freeze([-112, -57])]),
  }),
  meilun: Object.freeze({
    hedges: Object.freeze([]),
    gates: Object.freeze([gate(170, 32.4, 5, "美崙田徑場"), gate(366, 32.4, 5, "美崙田徑場")]),
    shed: Object.freeze({ along: 118, offset: 26.5 }),
    racks: Object.freeze([]),
    trees: null,
    pines: Object.freeze([]),
  }),
});
