import { QUALITY } from "../quality.js";

const HIGH = QUALITY.id === "high";
const range = (low, high) => Object.freeze([low, high]);
const list = (...items) => Object.freeze(items);
const box = (x0, z0, x1, z1) => list(range(x0, z0), range(x1, z0), range(x1, z1), range(x0, z1));

const SPANS = list(2.0, 2.0, 1.95, 1.65, 1.35, 1.2, 1.3, 1.3, 1.25, 1.5, 1.5, 1.1, 1.0, 0.9, 0.9, 0.85);

const KINDS = Object.freeze({
  fern: Object.freeze({ keep: list(0.75, 0.8, 0.85), layers: list(list(12, 15, 12, 14), list(11, 12, 11, 8, 6), list(8, 0, 1, 3, 7, 11)) }),
  taro: Object.freeze({ keep: list(0.7, 0.85, 0.9), layers: list(list(15, 6, 12, 15), list(4, 5, 6, 5, 11), list(4, 5, 0, 2, 9, 3)) }),
  vine: Object.freeze({ keep: list(0.85, 0.95, 0.95), layers: list(list(10, 15, 10, 12), list(10, 9, 5, 7, 10), list(9, 9, 3, 0, 1, 4)) }),
  grass: Object.freeze({ keep: list(0.8, 0.75, 0.75), layers: list(list(14, 15, 14, 13), list(13, 14, 7, 8, 11), list(13, 3, 7, 1, 0)) }),
  sapling: Object.freeze({ keep: list(0.4, 0.6, 0.9), layers: list(list(15, 12, 14), list(3, 7, 11, 1, 0), list(0, 1, 2, 0, 1, 3)) }),
  slope: Object.freeze({ keep: HIGH ? list(0.7, 0.5, 0.35) : list(0.3, 0.2, 0.15), layers: list(list(14, 15, 14, 13), list(13, 14, 15, 13), list(13, 14, 13, 15)), tints: list(0xf2dca0, 0xe0c890, 0xc8bc80, 0xb4bb7c) }),
  bare: Object.freeze({ keep: list(0.2, 0.5, 0.95), layers: list(list(15, 14, 12), list(15, 12, 1, 11), list(0, 1, 1, 2, 0, 5)) }),
});

export const HILL_THICKET = Object.freeze({
  atlas: "assets/trees/hill_under/atlas.webp",
  relief: HIGH ? "assets/trees/hill_under/atlas_nor.webp" : null,
  grid: range(4, 4),
  spans: SPANS,
  kinds: KINDS,
  mix: list("fern", "grass", "vine", "sapling", "taro", "fern", "bare", "vine", "grass"),
  patch: 7,
  stretches: list(
    Object.freeze({ kind: "bare", ring: box(-15.8, 52, 2, 88) }),
    Object.freeze({ kind: "bare", ring: box(-15.8, 4, 2, 32) }),
    Object.freeze({ kind: "vine", ring: box(-34, 66, -20, 74) }),
    Object.freeze({ kind: "taro", ring: box(-34, 74, -18, 92) }),
    Object.freeze({ kind: "slope", ring: list(range(46.5, 84.7), range(81.3, 61.8), range(77.5, 56), range(42, 79)) }),
    Object.freeze({ kind: "slope", ring: list(range(-58, 163), range(-89.4, 128.8), range(-80, 116), range(-46, 152)) }),
    Object.freeze({ kind: "bare", ring: box(-126, 112, -84, 150) }),
  ),
  rows: list(
    Object.freeze({ layer: 0, gap: range(-0.05, 0.75), spacing: HIGH ? 0.7 : 1.7, scale: range(0.55, 1.0) }),
    Object.freeze({ layer: 1, gap: range(0.7, 1.9), spacing: HIGH ? 0.85 : 1.8, scale: range(0.7, 1.2) }),
    Object.freeze({ layer: 2, gap: range(1.8, 4.4), spacing: HIGH ? 0.8 : 1.5, scale: range(0.8, 1.45) }),
    Object.freeze({ layer: 2, gap: range(4.4, 8), spacing: HIGH ? 1.2 : 2.2, scale: range(1.0, 1.7) }),
    ...(HIGH ? [Object.freeze({ layer: 2, gap: range(8, 14), spacing: 1.8, scale: range(1.3, 2.1) })] : []),
  ),
  jitter: 0.9,
  sink: 0.04,
  tilt: 0.12,
  squash: range(0.85, 1.2),
  rowCells: Object.freeze({ fern: list(11, 12), broad: list(4, 5), grow: 1.25 }),
  groveLayer: 2,
  buildingClear: 0.8,
  salt: 97,
  tints: list(0xc0c0b2, 0xb2b094, 0xa0a892, 0xc8bc94, 0xa6b0a0, 0x8e987c, 0xacb298),
  sectors: HIGH ? 4 : 1,
  range: HIGH ? 62 : 24,
  fade: 8,
  card: Object.freeze({ cards: HIGH ? 3 : 2, across: HIGH ? 2 : 1, up: HIGH ? 2 : 1, bend: HIGH ? 0.13 : 0, rootShade: 0.45, shadeTo: 0.5, outward: 0.55, inset: 0.004 }),
});

export const HILL_WILD_SHRUBS = Object.freeze({
  gap: range(2.2, 5.2),
  spacing: 3.8,
  jitter: 0.8,
  scale: range(0.65, 1.25),
  squash: range(0.8, 1.3),
  kits: Object.freeze({ hill_bush: 3, hill_scrub: 2 }),
  meshes: 7,
  salt: 43,
  deep: Object.freeze({ bands: list(range(6, 13), range(13, 24), range(24, 40)), spacing: 3.6, jitter: 0.7, zones: list("pines", "hill") }),
  skipKinds: list("slope"),
});

export const HILL_LITTER = Object.freeze({
  atlas: "assets/trees/hill_litter/atlas.webp",
  relief: "assets/trees/hill_litter/atlas_nor.webp",
  grid: range(2, 2),
  span: 1.6,
  qualities: list("high"),
  classes: list("lane", "path", "street"),
  rows: list(
    Object.freeze({ gap: range(-0.45, 0.15), spacing: 1.1, scale: range(0.4, 0.75), keep: 0.75, spill: true }),
    Object.freeze({ gap: range(0.1, 1.2), spacing: 0.95, scale: range(0.8, 1.15), keep: 0.95 }),
    Object.freeze({ gap: range(1.2, 2.6), spacing: 1.25, scale: range(0.9, 1.3), keep: 0.85 }),
  ),
  jitter: 0.9,
  lift: range(0.05, 0.075),
  tints: list(0xa8a297, 0x988c7c, 0x8a7f70, 0x9e927e),
  salt: 131,
  range: 34,
  fade: 6,
  steps: 2,
});
