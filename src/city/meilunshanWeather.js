import { WALL_ART } from "./meilunshanArt.js";
import { QUALITY } from "../quality.js";

const pair = (a, b) => Object.freeze([a, b]);

const stones = (values) => Object.freeze({ ...values, size: Object.freeze(values.size), seam: Object.freeze(values.seam), dark: Object.freeze(values.dark), light: Object.freeze(values.light), warm: Object.freeze(values.warm), mortar: Object.freeze(values.mortar), mean: Object.freeze(values.mean) });
const YARD_STONES = stones({ size: [0.24, 0.17], warp: 0.9, seam: [0.04, 0.3], bury: 0.36, skew: 1.7, dark: [0.17, 0.165, 0.155], light: [0.5, 0.49, 0.46], warm: [1.1, 1.0, 0.88], mortar: [0.215, 0.21, 0.2], mean: [0.25, 0.24, 0.22], round: 0.7, relief: 0, grain: 0.35, grainMean: 0.3 });
const SLAB_STONES = stones({ size: [0.4, 0.11], warp: 0.7, seam: [0.02, 0.16], bury: 0.05, skew: 1.2, dark: [0.62, 0.61, 0.59], light: [1.45, 1.42, 1.35], warm: [1.12, 1.0, 0.85], mortar: [0.34, 0.32, 0.29], mean: [0.85, 0.82, 0.76], round: 0.5, relief: 0 });

export const WALL_WEATHER = Object.freeze({
  streak: Object.freeze({ columns: 1.6, stretch: 0.18, from: 0.45, to: 0.8, reach: 1.4, patch: 0.3, depth: 0.9, color: 0x66625a }),
  splash: Object.freeze({ height: 0.75, rag: 0.35, depth: 0.6, color: 0x6f675a }),
  moss: Object.freeze({ foot: 0.7, top: 0.3, scale: 1.3, from: 0.55, to: 0.78, depth: 0.55, color: 0x3f4a2a }),
  blot: Object.freeze({ scale: 0.22, range: pair(0.74, 1.02) }),
});

export const WALL_SKIN = Object.freeze({
  plaster: Object.freeze({ texture: "white_stucco_02", tile: 4.5, mean: 0.62, depth: 0.3 }),
  pebble: Object.freeze({ texture: "pebble_embedded_concrete", tile: 0.9, mean: 0.27, contrast: 0.8 }),
  stone: Object.freeze({ texture: "pebble_embedded_concrete", tile: 0.9, tint: 0x9c9c99, gain: 3.6 }),
  bands: Object.freeze({
    period: 18, segment: 9, paint: 0.92, chip: 0.05, chipDepth: 0.16,
    blue: pair(0.05, 0.17), sage: pair(0.05, 0.16), sageFrom: 0.62,
    wash: Object.freeze({ at: 0.66, tilt: 0.4, width: 0.16, from: 0.4 }),
    colors: Object.freeze({ blue: 0x7488c4, sage: 0xa9b2bd, sand: 0xddd2bc, blush: 0xdcc8bb }),
  }),
  deep: Object.freeze({ foot: 0.38, swing: 0.5, blue: pair(0.03, 0.08), color: 0x3e4652 }),
  rubble: Object.freeze({ tile: 3.4, tint: 0x857d70, gain: 1.75, calm: Object.freeze({ size: 0.05, from: 0.25, to: 0.9, share: 0.6, wide: 2.6, bump: 0.08 }), growth: Object.freeze({ scale: 0.32, top: 0.45, from: 0.68, edge: 0.3, leaf: 2.4, leafGain: 1.5, relief: 0.25, dark: 0x27321b, light: 0x56683a }) }),
  masonry: Object.freeze({
    texture: "cobblestone_floor_08", course: 0.42, tilt: 0.9, wander: 2.6, sizes: pair(1.5, 2.1), seam: 0.01, mortar: 0x4a4843,
    tint: 0x9a958a, gain: 1.05, patch: pair(0.82, 1.08), patchScale: 1.7, relief: 0.0, stones: YARD_STONES,
    weep: Object.freeze({ every: 2.2, at: 0.38, radius: 0.045, color: 0x1b1a18, reach: 0.45, stain: 0.35 }),
    weeds: Object.freeze({ scale: 1.6, from: 0.35, edge: 0.12, reach: 0.9, dark: 0x2f3a20, light: 0x5d6b3a }),
  }),
  art: WALL_ART,
  dim: pair(0.86, 1.0),
  dimScale: 0.12,
  bump: Object.freeze({ depth: 0.5, fade: pair(5, 14) }),
  relief: Object.freeze({ plaster: 0, pebble: 0.6, stone: 0.6, grout: -0.3 }),
  aged: Object.freeze({
    joint: Object.freeze({ artFade: 1.0, every: 10, width: 0.02, depth: 0.35, relief: 0.4, runWidth: 0.14, runReach: 1.1, runDepth: 0.3 }),
    edge: Object.freeze({ scale: 5, patch: 0.6, from: 0.62, reach: 0.035, color: 0x8e8b83, relief: -0.5 }),
    damp: Object.freeze({ height: 0.4, rag: 0.3, patch: 0.3, from: 0.35, depth: 0.22, roughness: 0.32 }),
    plain: Object.freeze({ columns: 2.4, from: 0.45, reach: 1.2, depth: 0.32 }),
  }),
});


const LANE_DAPPLE = Object.freeze({
  line: Object.freeze([pair(-7.3, 89.5), pair(-11.7, 81.5), pair(-16.5, 72), pair(-18.3, 61.3), pair(-16.8, 47.6), pair(-16, 27.9), pair(-11.8, -29.7), pair(-6.8, -58.2)]),
  reach: 5, blend: 1.5, lean: pair(0.8, 0.6), stretch: 1.5, scales: Object.freeze([1.3, 3.4, 8]), gap: 0.5, patch: 0.13, swing: 0.26, soft: 0.07, shade: Object.freeze([0.3, 0.32, 0.37]),
});

export const HILL_HAZE = Object.freeze({ meters: 9000, most: 0.8, tint: 0x8ba0bb, tintShare: 0.65, dim: 0.72, foot: 0.12, footRise: 320 });

export const HILL_ASPHALT = Object.freeze({
  dapple: QUALITY.id === "low" ? null : LANE_DAPPLE,
  narrow: pair(2.6, 3.4),
  street: 0.55,
  streetTone: 0.3,
  fade: pair(14, 40),
  grey: 0.35,
  oxide: 0xaaaaa6,
  edge: Object.freeze({ rag: 1.6, ragWidth: 0.5 }),
  alligator: Object.freeze({ scale: 2.6, line: 0.09, patch: 0.3, from: 0.55, to: 0.8, edge: 1.2, depth: 0.5 }),
  damp: Object.freeze({ scale: 0.18, depth: 0.16 }),
  dark: Object.freeze({ zones: Object.freeze([Object.freeze({ at: pair(-84, 96), radius: 17 }), Object.freeze({ at: pair(-71, 118), radius: 20 }), Object.freeze({ at: pair(-60, 138), radius: 16 })]), blend: 4, tone: 0x4b4b4a, share: 0.92 }),
  leaves: Object.freeze({ texture: "scattered_leaves_009", tile: 2.2, tint: 0xaba595, edge: 1.4, scale: 0.7, from: 0.52, to: 0.85, inner: 0.5, innerBy: Object.freeze({ low: 0.3 }), street: 0.3, roughness: 0.95 }),
  clear: Object.freeze([Object.freeze({ at: pair(-102, 40), radius: 19 }), Object.freeze({ at: pair(-97, 71), radius: 15 }), Object.freeze({ at: pair(-75, 89), radius: 12 }), Object.freeze({ at: pair(-84, 96), radius: 14 }), Object.freeze({ at: pair(-71, 118), radius: 18 })]),
  moss: Object.freeze({ scale: 0.6, depth: 0.55, color: 0x4b5530 }),
  patches: Object.freeze({ cell: 9, size: pair(1.2, 3.2), share: 0.32, seam: 0.06, color: 0x4f4d49, depth: 0.5, seamDepth: 0.35 }),
  sealed: Object.freeze({ scale: 0.32, width: 0.012, from: 0.6, patch: 0.07, lane: 1.3, color: 0x2c2c2b, depth: 0.5, roughness: 0.95 }),
});

export const PAINT_WEAR = Object.freeze({ scale: 0.9, wornFrom: 0.25, wornTo: 0.6, worn: 0.85, dirt: 0.3 });

const layer = (texture, tile, far, tint, extra = {}) => Object.freeze({ texture, tile, far, tint, ...extra });
const floor = ({ grass, grassTint, grassFrom, dirtFrom, leafTint }) => Object.freeze({
  leaves: layer("scattered_leaves_009", 2.6, 2.9, leafTint),
  dirt: layer("ground_102", 3.2, 3.1, 0x695f51, { scale: 0.09, from: dirtFrom, to: dirtFrom + 0.18 }),
  grass: layer(grass, 2.3, 2.7, grassTint, { scale: 0.11, from: grassFrom, to: grassFrom + 0.3, share: 0.9 }),
  tuft: Object.freeze({ scale: 1.6, from: 0.55, depth: 0.5 }),
  shade: pair(0.72, 1.06),
  shadeScale: 0.05,
  roughness: 0.96,
  bump: Object.freeze({ depth: 0.35, fade: pair(3, 10) }),
});

export const FOREST_FLOOR = Object.freeze({ ...floor({ grass: "leafy_grass", grassTint: 0x8f9a72, grassFrom: 0.5, dirtFrom: 0.56, leafTint: 0x6c6858 }), own: true });
const PATCHY = Object.freeze({
  bare: Object.freeze({ scale: 0.16, from: 0.6, share: 0.7, tint: 0x857a68 }),
  dry: Object.freeze({ scale: 0.22, from: 0.45, share: 0.7, tint: 0xb8b08c }),
  clump: Object.freeze({ scale: 0.9, from: 0.62, depth: 0.55, relief: 1.5, color: 0x3e4a26 }),
  roll: Object.freeze({ scale: 0.12, step: 0.5, depth: 0.16, light: pair(0.6, -0.8) }),
});
export const VERGE_FLOOR = Object.freeze({ ...floor({ grass: "grass_004", grassTint: 0x9aa684, grassFrom: 0.28, dirtFrom: 0.64, leafTint: 0x7a7a68 }), patchy: PATCHY, own: true });

export const SURFACE_GRIME = Object.freeze({
  key: "props",
  grain: Object.freeze({ texture: "concrete_wall_007", tile: 1.6, mean: 0.5, depth: 0.55, relief: 0.4 }),
  weather: Object.freeze({ ...WALL_WEATHER, streak: Object.freeze({ ...WALL_WEATHER.streak, columns: 3.5, stretch: 0.5, reach: 1000, depth: 0.6 }) }),
  zoneless: 50,
  topMoss: 0.55,
  bump: Object.freeze({ depth: 0.4, fade: pair(3, 9) }),
});

const skin = (key, grain, extra = {}) => Object.freeze({ ...SURFACE_GRIME, key, grain: Object.freeze(grain), ...extra });
const calmer = (depth) => Object.freeze({ ...SURFACE_GRIME.weather, streak: Object.freeze({ ...SURFACE_GRIME.weather.streak, depth }) });

const RAIL_GRIME = Object.freeze({ texture: "concrete_wall_007", tile: 1.2, mean: 0.5, depth: 0.35, relief: 0.3 });
const POST_GRIME = Object.freeze({ ...RAIL_GRIME, depth: 0.16, relief: 0.06 });
const COPING_GRIME = Object.freeze({ ...RAIL_GRIME, tile: 2.6, depth: 0.2, relief: 0.08 });
export const RAIL_SKIN = Object.freeze({
  post: Object.freeze({ texture: "white_stucco_02", tint: 0xf4f2ec, grime: skin("rail-post", POST_GRIME, { weather: calmer(0.25), topMoss: 0.5, bump: Object.freeze({ depth: 0.06, fade: pair(3, 9) }) }) }),
  bar: Object.freeze({ texture: "painted_metal_004", tint: 0x94453e, roughness: 0.65 }),
  coping: skin("wall-coping", COPING_GRIME, { weather: calmer(0.35), topMoss: 0.6, bump: Object.freeze({ depth: 0.08, fade: pair(3, 9) }) }),
});

export const PROP_SKINS = Object.freeze({
  concrete: Object.freeze({ ...SURFACE_GRIME, roughness: 0.85, metalness: 0 }),
  wood: skin("props-wood", { texture: "dark_wooden_planks", tile: 1.8, mean: 0.29, depth: 0.4, relief: 0.2, upright: true }, { roughness: 0.8, metalness: 0, topMoss: 0.35, weather: calmer(0.45), bump: Object.freeze({ depth: 0.07, fade: pair(1.5, 3) }) }),
  stone: skin("props-stone", { texture: "rock_tile_floor", tile: 2.6, mean: 0.55, depth: 0.35, relief: 0.3 }, { roughness: 0.78, metalness: 0, topMoss: 0.45, bump: Object.freeze({ depth: 0.2, fade: pair(1.5, 3) }) }),
  rubble: skin("props-rubble", { texture: "japanese_stone_wall", tile: 3.2, mean: 0.19, depth: 0.3, relief: 0.15 }, { stones: SLAB_STONES, roughness: 0.92, metalness: 0, topMoss: 0.5, weather: calmer(0.4), bump: Object.freeze({ depth: 0.5, fade: pair(4, 14) }) }),
  parapet: skin("props-parapet", RAIL_GRIME, { roughness: 0.88, metalness: 0, topMoss: 0.4, weather: calmer(0.45), bump: Object.freeze({ depth: 0.15, fade: pair(3, 9) }) }),
  roof: skin("props-roof", { texture: "painted_metal_004", tile: 2.4, mean: 0.45, depth: 0.1, relief: 0 }, { roughness: 0.6, metalness: 0.2, topMoss: 0.2, weather: calmer(0.3), bump: Object.freeze({ depth: 0, fade: pair(1.5, 3) }) }),
  metal: skin("props-metal", { texture: "painted_metal_004", tile: 0.9, mean: 0.45, depth: 0.22, relief: 0.15 }, { roughness: 0.38, metalness: 0.25, topMoss: 0, weather: calmer(0.3), bump: Object.freeze({ depth: 0.1, fade: pair(1.5, 3) }) }),
});

const slab = (size, jointDepth) => Object.freeze({
  size,
  joint: 0.03,
  jointDepth,
  fade: pair(12, 45),
  tone: pair(0.88, 1.08),
  stain: Object.freeze({ scale: 0.35, from: 0.55, depth: 0.3 }),
  weeds: Object.freeze({ width: 0.05, scale: 0.5, from: 0.5, color: 0x4f5a31 }),
  blot: pair(0.82, 1.04),
  blotScale: 0.08,
  bump: Object.freeze({ depth: 0.3, fade: pair(3, 10) }),
});

export const LOT_SLAB = Object.freeze({ ...slab(4, 0.06), weeds: Object.freeze({ width: 0.04, scale: 0.5, from: 0.62, color: 0x6a7449 }), bump: Object.freeze({ depth: 0, fade: pair(3, 10) }) });
export const OLD_LOT_SLAB = Object.freeze({ ...LOT_SLAB, tone: pair(0.9, 1.06), stain: Object.freeze({ scale: 0.45, from: 0.25, depth: 0.7 }), blot: pair(0.45, 1.25), blotScale: 0.4, weeds: Object.freeze({ width: 0.07, scale: 0.45, from: 0.48, color: 0x5c6640 }) });
export const PLAZA_SLAB = Object.freeze({ ...slab(2.4, 0), joint: 0.001, tone: pair(0.97, 1.03), blot: pair(0.8, 1.06), blotScale: 0.14, weeds: Object.freeze({ width: 0.004, scale: 0.5, from: 2, color: 0x4f5a31 }), bump: Object.freeze({ depth: 0, fade: pair(3, 9) }), checker: Object.freeze({ size: 0.9, angle: -0.9399, tone: pair(0.7, 1.05), each: pair(0.94, 1.05), joint: 0.025, seam: 0.4 }) });

export const SHRINE_PLASTER = Object.freeze({
  plaster: Object.freeze({ texture: "white_stucco_02", tint: 0xffffff, meters: 2.4, env: 2.5, grime: skin("shrine-stone", { texture: "concrete_wall_007", tile: 2.4, mean: 0.5, depth: 0.15, relief: 0.15 }, { weather: calmer(0.2), topMoss: 0.2, bump: Object.freeze({ depth: 0.12, fade: pair(3, 9) }) }) }),
  gatePost: Object.freeze({ texture: "white_stucco_02", tint: 0xffffff, meters: 1.2 }),
  rampStone: Object.freeze({ texture: "white_stucco_02", tint: 0xe2ded3, meters: 2.4, grime: skin("shrine-ramp", { texture: "concrete_wall_007", tile: 3.2, mean: 0.5, depth: 0.15, relief: 0.1 }, { weather: calmer(0.3), topMoss: 0.25, bump: Object.freeze({ depth: 0.08, fade: pair(3, 10) }) }) }),
  sideStone: Object.freeze({ texture: "white_stucco_02", tint: 0xb0ada3, meters: 2.4, grime: skin("shrine-side-steps", { texture: "concrete_wall_007", tile: 2.6, mean: 0.5, depth: 0.35, relief: 0.12 }, { weather: calmer(0.6), topMoss: 0.55, bump: Object.freeze({ depth: 0.08, fade: pair(3, 10) }) }) }),
  lacquer: Object.freeze({ texture: "painted_metal_004", tint: 0xb07a72, meters: 2.2 }),
  glazeTile: Object.freeze({ texture: "grey_roof_tiles", tint: 0xff9a45, meters: 2.4 }),
  glazeEdge: Object.freeze({ texture: "white_stucco_02", tint: 0xc9652f, meters: 1.2 }),
  bracketRed: Object.freeze({ texture: "white_stucco_02", tint: 0x8c3426, meters: 1.2 }),
  doorDark: Object.freeze({ texture: "white_stucco_02", tint: 0x1b1a1a, meters: 1.2 }),
  windowGold: Object.freeze({ texture: "white_stucco_02", tint: 0x8f8455, meters: 1.2 }),
  lintelBlue: Object.freeze({ texture: "white_stucco_02", tint: 0x5f86ad, meters: 1.2 }),
  gableBlue: Object.freeze({ texture: "white_stucco_02", tint: 0x8eaac2, meters: 1.2 }),
  green: Object.freeze({ texture: "white_stucco_02", tint: 0x3f7a72, meters: 1.2 }),
  soffit: Object.freeze({ texture: "white_stucco_02", tint: 0x34504c, meters: 1.2 }),
  lawnBank: Object.freeze({ texture: "grass_006", tint: 0x8f9c66, meters: 1.1, grime: skin("shrine-lawn", { texture: "grass_004", tile: 5.5, mean: 0.5, depth: 0.65, relief: 0.15 }, { weather: calmer(0), topMoss: 0.3, bump: Object.freeze({ depth: 0.08, fade: pair(3, 9) }) }) }),
});

export const PARK_PATHS = Object.freeze({
  paving: Object.freeze({ texture: "concrete_pavers", tile: 1.3, tint: 0xc2c4c3 }),
  path: Object.freeze({ surface: "paving" }),
});

export const HILL_FOOTING = Object.freeze({
  texture: "cobblestone_floor_08", tile: 1.8, tint: 0x9a978e, roughness: 0.92,
  cap: Object.freeze({ height: 0.28, tint: 0x75736c, line: Object.freeze({ width: 0.02, depth: 0.45 }) }),
});

export const HOUSE_WEAR_LOOK = Object.freeze({
  homeWalls: Object.freeze(["rectangular_facade_tiles", "white_stucco_02", "beige_wall_001", "tw_small_tile"]),
  home: Object.freeze({
    streak: Object.freeze({ from: 0.45, to: 0.82, columns: 2.6, stretch: 0.09, depth: 0.55, reach: 2.6 }),
    splash: Object.freeze({ height: 0.6, rag: 0.3, depth: 0.38 }),
    repaint: Object.freeze({ share: 0.4, reach: 6, width: 2.2, height: 2.6, tone: pair(0.86, 1.06) }),
  }),
});
