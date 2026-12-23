import { QUALITY } from "../quality.js";

const spot = (u, w, reachU, reachW, depth = 1) => Object.freeze([u, w, reachU, reachW, depth]);

export const GRASS_LOOK = Object.freeze({
  roughness: 0.95,
  stripe: Object.freeze({ width: 5, depth: 0.07, soft: 0.08 }),
  dry: Object.freeze({ meters: 21, fineMeters: 6.5, from: 0.42, to: 0.78, tint: Object.freeze([1.12, 1.02, 0.72]) }),
  clover: Object.freeze({ meters: 0.9, from: 0.62, to: 0.82, depth: 0.12 }),
  patchwork: Object.freeze({ meters: 8.5, fineMeters: 2.3, cool: Object.freeze([0.8, 0.9, 0.86]), warm: Object.freeze([1.08, 1.04, 0.86]) }),
  soil: Object.freeze({ tint: Object.freeze([1.75, 1.3, 0.82]), luma: Object.freeze([0.2126, 0.7152, 0.0722]), breakMeters: 0.7, breakShare: 0.55 }),
  edge: Object.freeze({ from: -2.6, to: -0.4, depth: 0.3 }),
  maxSpots: 6,
  sheen: Object.freeze({ indirect: 0.35, direct: 0.6 }),
});

export const GROUND_LOOK = Object.freeze({
  fengchia: Object.freeze({
    turf: Object.freeze({ texture: "grass_006", tile: 2.5, tint: 0xe6d0a0 }),
    dryShare: 1,
    stripeShare: 0.12,
    edgeShare: 0.9,
    spots: Object.freeze([spot(-46, 0, 7, 9, 0.75), spot(46, 0, 7, 9, 0.75), spot(22.5, 16, 15, 5, 0.45), spot(-8, -22, 13, 6, 0.45), spot(0, 2, 16, 9, 0.4), spot(-26, 14, 9, 5, 0.4)]),
  }),
  meilun: Object.freeze({
    turf: Object.freeze({ texture: "grass_004", tile: 2.5, tint: 0x9fbb74 }),
    // 規則見 docs/技術規範.md 第 9 節第 127 條（D06 草色偏乾）。
    dryShare: 0.95,
    // 割草條紋照片上看不到（D06、D12），改淡；草邊露土加重，見第 197 條。
    stripeShare: 0.2,
    edgeShare: 0.85,
    spots: Object.freeze([spot(-46.5, 0, 4.5, 6, 0.9), spot(46.5, 0, 4.5, 6, 0.9), spot(-39, 0, 2, 2, 0.6), spot(39, 0, 2, 2, 0.6), spot(-10, 18, 12, 5, 0.5), spot(0, 0, 3, 3, 0.4), spot(22, -12, 3, 2, 0.55), spot(-25, 14, 2.5, 3.5, 0.5), spot(12, 25, 4, 2, 0.45), spot(-30, -20, 3, 2.5, 0.5)]),
  }),
});

// 見 docs/技術規範.md 第 9 節第 197 條「跑道舊化」（D05、D06：大片深淺不一、水漬、拖痕、內緣較髒）。
const MEILUN_AGING = Object.freeze({
  tone: Object.freeze({ meters: 11, fineMeters: 2.6, from: 0.3, to: 0.72, deep: Object.freeze([1.0, 0.92, 1.0]), pale: Object.freeze([1.38, 1.36, 1.36]) }),
  pool: Object.freeze({ meters: 5.2, fineMeters: 1.1, level: 0.6, soft: 0.035, depth: 0.12, silt: Object.freeze([1.08, 1.14, 1.12]) }),
  drag: Object.freeze({ length: 7, width: 0.22, from: 0.3, to: 0.7, depth: 0.045 }),
  rim: Object.freeze({ width: 0.45, ragged: 0.5, depth: 0.3 }),
});

export const RUBBER_LOOK = Object.freeze({
  texture: "rubber_004",
  meanLuma: 0.0254,
  floodSpecular: 0.3,
  sheen: Object.freeze({ direct: 0.2, indirect: 0.1 }),
  detail: 0.85,
  shade: Object.freeze([0.38, 0.3, 0.2]),
  worn: Object.freeze({ lanes: Object.freeze([1.4, 2.9]), tint: Object.freeze([1.16, 1.12, 1.1]), breakMeters: 1.6, depth: 0.85 }),
  stride: Object.freeze({ centre: 0.42, half: 0.14, soft: 0.12, depth: 0.35 }),
  patch: Object.freeze({ along: 3.2, share: 0.07, inset: 0.12, tint: Object.freeze([0.9, 0.86, 0.86]) }),
  stain: Object.freeze({ meters: 7, fineMeters: 1.9, from: 0.66, to: 0.8, tint: 0.86, roughness: 0.9 }),
  dust: Object.freeze({ meters: 13, fineMeters: 3.1, from: 0.3, to: 0.85, depth: 0.55, lift: 1.12, color: Object.freeze([0.05, 0.045, 0.04]), roughness: 0.12 }),
  scuff: Object.freeze({ meters: 0.6, from: 0.6, to: 0.85, depth: 0.12 }),
  spikes: Object.freeze({ zones: Object.freeze([Object.freeze([0, 26, 0.75]), Object.freeze([76, 92, 0.4])]), ramp: 3, meters: 0.022, from: 0.72, to: 0.86, depth: 0.35, fade: Object.freeze([0.3, 1]), scuffTint: Object.freeze([1.12, 1.08, 1.06]), scuffShare: 0.55 }),
  puddle: Object.freeze({ meters: 3.4, fineMeters: 0.9, level: 0.74, ring: 0.012, ringLift: 1.1, silt: 0.92, share: 0.85 }),
  grain: Object.freeze({ meters: 0.0045, depth: 0.28, mottleMeters: 0.32, mottleDepth: 0.07 }),
  bendRadius: 40,
  venues: Object.freeze({
    fengchia: Object.freeze({ shade: Object.freeze([0.38, 0.345, 0.58]), dust: 0.62, surfaces: Object.freeze(["track", "dZone", "apron"]) }),
    meilun: Object.freeze({ shade: Object.freeze([0.27, 0.15, 0.16]), dust: 0, detail: 0.4, surfaces: Object.freeze(["track", "dZone"]), aging: MEILUN_AGING }),
  }),
});

export const BLADES = Object.freeze({
  cell: 0.1,
  range: 7 * QUALITY.far.blades,
  fadeFrom: 3.5 * QUALITY.far.blades,
  perTuft: 5,
  spread: 0.07,
  width: Object.freeze([0.012, 0.022]),
  height: Object.freeze([0.05, 0.11]),
  lean: 0.25,
  lift: 0.022,
  edgeMargin: 0.6,
  base: Object.freeze([1.0, 1.1]),
  tip: Object.freeze([1.15, 1.3]),
  tipTint: Object.freeze([1.08, 1.04, 0.86]),
  mipLevel: 3,
  roughness: 0.9,
  viewMarginDeg: 20,
});

export const COURT_LOOK = Object.freeze({
  texture: "brushed_concrete",
  tile: 3,
  meanLuma: 0.1294,
  detail: 0.8,
  relief: 0.25,
  roughness: 0.88,
  shade: 0.6,
  fade: Object.freeze({ meters: 9, from: 0.45, to: 0.8, depth: 0.45, lift: 1.25 }),
  scuff: Object.freeze({ meters: 0.35, broadMeters: 1.3, zoneMeters: 6, from: 0.62, to: 0.8, depth: 0.35 }),
});

export const CRACKS = Object.freeze({
  perSquareMeter: 1 / 90,
  steps: Object.freeze([5, 11]),
  stepLength: Object.freeze([0.25, 0.6]),
  wander: 0.7,
  branchShare: 0.35,
  width: 0.014,
  lift: 0.006,
  color: 0x34332f,
  roughness: 0.95,
  salt: 71,
});

export const CHAIN_LINK = Object.freeze({
  pitch: 0.06,
  wire: 0.12,
  far: Object.freeze([0.25, 0.6]),
  opacity: 0.95,
  roughness: 0.55,
  metalness: 0.3,
});

export const WALL_FENCE = Object.freeze({ postEvery: 2.5, post: 0.06, rail: 0.06 });

export const HEDGE_LOOK = Object.freeze({
  color: 0x40602f,
  segment: 0.35,
  rows: 3,
  across: 2,
  lump: Object.freeze({ meters: 0.45, fineMeters: 0.14, amount: 0.11, fine: 0.035 }),
  leaves: Object.freeze({ meters: 0.045, clusterMeters: 0.18, shade: 0.3, low: 0.55, tints: Object.freeze([0.85, 1.15]), sprigMeters: 0.7, sprigRange: Object.freeze([0.6, 1.4]), gap: 0.78 }),
  roughness: 0.85,
});

export const TREE_PIT = Object.freeze({
  size: 1.3,
  curb: Object.freeze([0.12, 0.1]),
  soilLift: 0.05,
  roadClear: 6,
  reach: 260,
  curbTexture: "brushed_concrete",
  curbTint: 0xc4c0b6,
  soilTexture: "scattered_leaves_009",
  soilTint: 0x857560,
  soilTile: 1.4,
  roughness: 0.95,
});

export const FIELD_BITS = Object.freeze({
  sprinkler: Object.freeze({ radius: 0.07, height: 0.02, color: 0x2f342c, every: Object.freeze([16, 14]), clear: 3, sides: 12 }),
  valve: Object.freeze({ size: Object.freeze([0.5, 0.03, 0.36]), color: 0x2d5a36, rim: -1.6, every: 38 }),
  lift: 0.022,
  roughness: 0.6,
});

export const LOT_SURFACE = Object.freeze({ texture: "asphalt_02", tile: 4, tint: 0x8c8982, lift: 0.014, roughness: 0.92 });

// 規則見 docs/技術規範.md 第 9 節第 127 條（碎石停車場，照 D03）。
export const LOT_GRAVEL = Object.freeze({ texture: "river_small_rocks", tile: 2.2, tint: 0xc2b9a8, roughness: 0.95 });

export const LOT_STAIN = Object.freeze({
  size: Object.freeze([2.2, 4]),
  share: 0.65,
  depth: 0.75,
  color: 0x1f1d1a,
  meters: 0.42,
  fineMeters: 0.13,
  from: 0.35,
  to: 0.62,
  lift: 0.005,
  tyre: Object.freeze({ gap: 1.55, width: 0.2, depth: 0.3 }),
  salt: 83,
});

export const CONTACT_SHADE = Object.freeze({
  touch: 0.12,
  minHeight: 0.06,
  maxSpan: 12,
  skip: Object.freeze(["net", "cageNet", "gridRail", "railBars", "ladderRungs", "sand", "flag", "frond", "mural", "lamp"]),
  skipPrefixes: Object.freeze(["wire:", "mesh:", "rubber:", "title:"]),
  margin: Object.freeze({ min: 0.08, max: 0.45, perHeight: 0.3 }),
  lift: 0.05,
  strength: 0.55,
  fade: Object.freeze([35, 70]),
  order: -2,
});
