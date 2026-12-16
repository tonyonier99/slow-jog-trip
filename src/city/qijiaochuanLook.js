import { QUALITY } from "../quality.js";

// 規則見 docs/技術規範.md 第 9 節第 44 條（七腳川溪第二輪：護岸、步道、草地、農地、植物、夜晚）、第 46 條（第三輪：礫石灘、農地、草叢、護岸、橋、遠景、房屋近看）、第 48 條（第四輪：洄瀾橋東端、房屋、農路水溝、遠景聚落、夜間）與第 52 條（整條溪分段載入）。

export const BANK_WEAR = Object.freeze({
  panel: 6,
  joint: 0.025,
  jointDepth: 0.45,
  panelTone: Object.freeze([0.9, 1.06]),
  fade: Object.freeze([18, 70]),
  wetBand: 0.55,
  wetRag: 0.35,
  wetTone: Object.freeze([0.5, 0.48, 0.42]),
  wetRough: 0.55,
  tideLines: Object.freeze([0.9, 1.35, 1.8]),
  tideDepth: 0.14,
  tideWidth: 0.05,
  moss: Object.freeze({ scale: 0.55, from: 0.5, to: 0.72, reach: 1.4, joint: 0.35, strength: 0.75, color: Object.freeze([0.08, 0.1, 0.04]) }),
  streak: Object.freeze({ along: 2.6, down: 0.22, from: 0.58, to: 0.86, depth: 0.28, reach: 2.4 }),
  blotch: Object.freeze({ scale: 0.3, tone: Object.freeze([0.82, 1.05]) }),
  stone: Object.freeze({ band: 1.3, size: Object.freeze([0.55, 0.38]), mortar: 0.07, mortarDepth: 0.55, tone: Object.freeze([0.78, 1.12]), warm: Object.freeze([1.04, 1.0, 0.92]), bulge: 0.18 }),
});

export const PATH_LOOK = Object.freeze({
  tint: 0xc9c6bd,
  tile: 3,
  lift: 0.028,
  joint: 4,
  jointWidth: 0.012,
  jointDepth: 0.5,
  slabTone: Object.freeze([0.9, 1.05]),
  edgeLine: Object.freeze({ inset: 0.12, width: 0.1, color: Object.freeze([0.62, 0.62, 0.6]), worn: 0.55 }),
  edgeDirt: Object.freeze({ width: 0.35, depth: 0.22 }),
  track: Object.freeze({ offset: 0.45, width: 0.22, depth: 0.08 }),
  crack: Object.freeze({ scale: 0.6, width: 0.02, depth: 0.45 }),
  stain: Object.freeze({ scale: 0.25, depth: 0.18 }),
  fade: Object.freeze([10, 45]),
  named: Object.freeze({ 洄瀾橋: Object.freeze({ tint: 0x9a5a48, joint: 0.6, lines: false }) }),
});

export const RAIL_DRESS = Object.freeze({
  foot: Object.freeze({ size: 0.16, height: 0.05, color: 0x8f9396 }),
  rust: Object.freeze({ color: 0x7a4a32, dark: 0x4e3a2c, footHeight: 0.07, spotShare: 0.35, spotLength: Object.freeze([0.04, 0.12]), proud: 0.004 }),
  salts: Object.freeze({ spot: 951, length: 952, place: 953 }),
});

export const GRASS_VARIETY = Object.freeze({
  hue: Object.freeze({ meters: 28, warm: Object.freeze([1.1, 1.04, 0.78]), cool: Object.freeze([0.88, 1.0, 0.95]) }),
  bald: Object.freeze({ meters: 4.5, fine: 1.1, from: 0.76, to: 0.86, color: Object.freeze([0.13, 0.1, 0.06]) }),
  weed: Object.freeze({ meters: 0.7, from: 0.62, to: 0.8, dark: 0.72 }),
  dry: Object.freeze({ meters: 2.3, from: 0.7, to: 0.9, color: Object.freeze([0.17, 0.15, 0.06]) }),
  fade: Object.freeze([6, 40]),
});

export const REEDS = Object.freeze({
  spacing: 0.55,
  jitter: 0.9,
  height: Object.freeze([1.2, 2.3]),
  width: 1.35,
  tint: 0x4d7a2a,
  plume: Object.freeze([0.5, 0.52, 0.38]),
  plumeSat: Object.freeze([0.06, 0.16]),
  plumeFrom: Object.freeze([0.7, 0.88]),
  alphaTest: 0.4,
  meanLight: 0.33,
  detail: Object.freeze([0.5, 1.5]),
  rootShade: 0.38,
  blades: 3,
  clumps: Object.freeze({ high: 4, low: 2 }),
});


export const HUILAN = Object.freeze({
  name: "洄瀾橋",
  railFrom: 2.5,
  rail: Object.freeze({ across: 1.4, postStep: 1.6, post: 0.14, height: 1.12, knob: Object.freeze({ size: 0.2, height: 0.14 }), bars: Object.freeze([0.16, 0.62, 1.04]), bar: 0.07, panel: Object.freeze({ from: 0.24, to: 0.96, inset: 0.12, thick: 0.03 }), lattice: 0.035 }),
  portal: Object.freeze({ at: 3, across: 1.85, height: 9.2, base: 0.95, top: 0.6, thick: 0.55, bow: 0.55, pieces: 10, beam: Object.freeze({ from: 7.7, to: 8.5, thick: 0.5 }) }),
  cable: Object.freeze({ across: 1.75, top: 8.3, low: 1.55, rod: 0.07, pieces: 28, stay: 5, anchor: 0.3 }),
  hanger: Object.freeze({ step: 1.6, rod: 0.03, foot: 0.06 }),
  hull: Object.freeze({ across: 1.45, top: 0.02, red: 0.32, bottom: 0.78, pitch: 0.9, tooth: 0.36, proud: 0.012 }),
  colors: Object.freeze({ white: 0xf2f1ec, red: 0xb52a2a, cable: 0x7d2a26, plaqueInk: 0xa8232b }),
  plaque: Object.freeze({ text: "洄瀾橋", aspect: 3.4, height: 0.62, width: 2.4, gap: 0.012, font: '"Kaiti TC", "STKaiti", "BiauKai", "DFKai-SB", "Songti TC", "Noto Serif CJK TC", serif' }),
  stops: Object.freeze({ step: 0.5, radius: 0.1, leg: 0.5 }),
});

export const SHORE_STONES = Object.freeze({
  rocksPerCluster: 2,
  spread: 0.45,
  squash: Object.freeze([0.55, 0.82]),
  roughen: 0.22,
  detail: Object.freeze({ high: 1, low: 0 }),
  range: Object.freeze({ high: 38, low: 26 }),
  beach: Object.freeze({ cell: 1.5, share: 0.85, scale: Object.freeze([0.26, 0.7]), lift: 0.0 }),
  bed: Object.freeze({ cell: 1.8, share: 0.5, scale: Object.freeze([0.3, 0.8]), edge: 2.2 }),
  wetReach: 6,
  dry: Object.freeze([0x77756f, 0x6b706c, 0x7f7666, 0x5f6461, 0x8a8780, 0x75695b, 0x66705f, 0x58564f, 0x938e84]),
  wet: Object.freeze([0x45443f, 0x3d4340, 0x4b4738, 0x363b39]),
  roughness: 0.9,
  texture: "river_small_rocks",
  textureTile: 0.6,
  salts: Object.freeze({ keep: 981, x: 982, z: 983, size: 984, tone: 985, turn: 986 }),
});

export const SHORE_LOOK = Object.freeze({ wetColor: 0x3d3e3b, wetOpacity: 0.7 });

export const FIELD_KINDS = Object.freeze({
  plain: 0,
  tilled: 1,
  beds: 2,
  crop: 3,
  weeds: 4,
  fallow: 5,
  stubble: 6,
});

export const FIELD_LOOK = Object.freeze({
  soil: Object.freeze([0.1, 0.072, 0.048]),
  darkSoil: Object.freeze([0.05, 0.043, 0.036]),
  crop: Object.freeze([0.07, 0.15, 0.035]),
  straw: Object.freeze([0.42, 0.3, 0.13]),
  furrow: Object.freeze({ depth: 0.45 }),
  bed: Object.freeze({ share: 0.62, cover: Object.freeze([0.35, 0.75]) }),
  clod: Object.freeze({ meters: 0.18, depth: 0.25 }),
  fade: Object.freeze([6, 38]),
  lift: 0.034,
  stack: 0.03,
  offset: -4,
  bund: Object.freeze({ width: 0.55, lift: 0.075, color: 0x46552a }),
});

export const CROPS = Object.freeze({
  kinds: Object.freeze(["beds", "crop"]),
  along: 0.55,
  jitter: 0.12,
  size: Object.freeze([0.38, 0.62]),
  tall: 0.55,
  tint: 0x6f8f45,
  alphaTest: 0.35,
  range: Object.freeze({ high: 42, low: 22 }),
  salts: Object.freeze({ size: 991, turn: 992, skip: 993 }),
  skip: 0.12,
});

export const RIVER_FLOW = Object.freeze({ direction: Object.freeze([1, 0]), speed: 0.45, scale: Object.freeze([0.18, 1.1]), strength: 0.14, below: -1 });

export const SHALLOW_STREAM = Object.freeze({ fromX: -4700, toX: -1745, fade: 40, color: 0x4f6254, share: 0.85, sky: 0.24 });

export const BACKDROP_RANGES = Object.freeze([
  Object.freeze({ from: 200, to: 344, height: 0.24, color: 0x5f7689, haze: 0.52, single: true, layer: -6 }),
  Object.freeze({ from: 342, to: 384, height: 0.075, color: 0x5b7186, haze: 0.5, single: true, layer: -5 }),
  Object.freeze({ from: 172, to: 206, height: 0.07, color: 0x4b6450, haze: 0.36, single: true, layer: -5 }),
  Object.freeze({ from: 192, to: 352, height: 0.16, color: 0x3f5c46, layer: -4 }),
  Object.freeze({ from: 334, to: 392, height: 0.032, color: 0x9c9d97, haze: 0.4, single: true, layer: -3, town: Object.freeze({ block: 1.1, step: 0.55, low: 0.22, gaps: 0.18, taper: 5 }) }),
  Object.freeze({ from: 248, to: 300, height: 0.019, color: 0x8e8f88, haze: 0.42, single: true, layer: -3, town: Object.freeze({ block: 0.9, step: 0.45, low: 0.3, gaps: 0.3, taper: 4 }) }),
]);

export const DAY_TUNE = Object.freeze({
  environment: 1.5,
  background: 3.0,
  exposure: 0.66,
  look: Object.freeze({ contrast: 1.32, saturation: 0.8, brightSaturation: 0.35, bloom: 0.3 }),
});

const UPSTREAM_INNER = Object.freeze([
  Object.freeze({ from: 196, to: 338, height: 0.46, color: 0x3e5646, haze: 0.08, single: true, layer: -6, ravine: Object.freeze([0.25, 0.02, 0.32]) }),
  Object.freeze({ from: 318, to: 376, height: 0.3, color: 0x3a5240, haze: 0.1, single: true, layer: -5, ravine: Object.freeze([0.25, 0.02, 0.32]) }),
  Object.freeze({ from: 336, to: 384, height: 0.3, color: 0x2b452f, haze: 0.06, single: true, layer: -4, ravine: Object.freeze([0.25, 0.02, 0.32]), peak: Object.freeze({ at: 358, half: 18, floor: 0.35, rough: 0.12, grain: 3 }) }),
  Object.freeze({ from: 184, to: 352, height: 0.22, color: 0x2d4733, haze: 0.06, layer: -4, ravine: Object.freeze([0.25, 0.02, 0.32]) }),
  Object.freeze({ from: 40, to: 150, height: 0.028, color: 0x9c9d97, haze: 0.4, single: true, layer: -3, town: Object.freeze({ block: 1.0, step: 0.5, low: 0.25, gaps: 0.2, taper: 4 }) }),
]);
const MIDSTREAM_SHARE = 0.62;
const lowered = (list, share) => Object.freeze(list.map((range) => (range.town ? range : Object.freeze({ ...range, height: range.height * share }))));

export const BACKDROP_UPSTREAM = Object.freeze({
  westOf: -1500,
  ranges: Object.freeze([
    Object.freeze({ from: 226, to: 330, height: 0.36, color: 0x5d7488, haze: 0.42, single: true, layer: -6 }),
    Object.freeze({ from: 318, to: 392, height: 0.27, color: 0x587089, haze: 0.4, single: true, layer: -5 }),
    Object.freeze({ from: 188, to: 404, height: 0.2, color: 0x3d5a43, layer: -4 }),
    Object.freeze({ from: 40, to: 150, height: 0.028, color: 0x9c9d97, haze: 0.4, single: true, layer: -3, town: Object.freeze({ block: 1.0, step: 0.5, low: 0.25, gaps: 0.2, taper: 4 }) }),
  ]),
  inner: Object.freeze({
    westOf: -1790,
    ranges: lowered(UPSTREAM_INNER, MIDSTREAM_SHARE),
    inner: Object.freeze({ westOf: -3200, ranges: UPSTREAM_INNER }),
  }),
});

export const HOUSE_DRESS = Object.freeze({
  plate: Object.freeze({ color: 0x1f4f9c, at: 0.35, size: Object.freeze([0.3, 0.17]), lift: 1.9, proud: 0.02 }),
  mailbox: Object.freeze({ share: 0.65, at: 0.85, size: Object.freeze([0.32, 0.38, 0.13]), lift: 1.05, colors: Object.freeze([0xc9ccce, 0x2f6a3e, 0xa83a2e, 0x34383c, 0xc9ccce]) }),
  pots: Object.freeze({ share: 0.55, most: 3, gap: 0.55, from: 1.6, size: 0.34, back: 0.08, pot: Object.freeze([0x9a5a3c, 0x6f6a62, 0x3d6b8a]), leaf: Object.freeze([0x3f6a2c, 0x557a34, 0x2f5a2a]), crown: Object.freeze([0.42, 0.5]) }),
  salts: Object.freeze({ mail: 911, mailColor: 912, pots: 913, potCount: 914, potColor: 915, leaf: 916 }),
});

export const PLAZA = Object.freeze({
  centre: Object.freeze([94, 124.5]),
  radius: 7.2,
  rim: 0.3,
  pieces: 40,
  lift: 0.05,
  offset: -2,
  tint: 0x7c3b30,
  roughness: 0.38,
  hex: 0.17,
  joint: 0.05,
  jointDepth: 0.5,
  tone: Object.freeze([0.84, 1.12]),
  fade: Object.freeze([6, 30]),
  arcs: Object.freeze([Object.freeze([-160, -110]), Object.freeze([112, 138])]),
  rail: Object.freeze({
    postStep: 1.7,
    post: 0.16,
    height: 0.92,
    cap: Object.freeze({ size: 0.2, height: 0.06 }),
    knob: Object.freeze({ size: 0.14, height: 0.13 }),
    bars: Object.freeze([0.1, 0.84]),
    bar: 0.08,
    lattice: 0.045,
    curb: Object.freeze({ height: 0.36, width: 0.36, color: 0xa8928c }),
    color: 0xc8812f,
    dark: 0xb06e26,
  }),
});

export const CORRIDOR = Object.freeze({
  roadClass: "path",
  near: Object.freeze([177.5, 145]),
  reach: 2,
  width: 2.5,
  look: Object.freeze({ tint: 0x8a4a3c, joint: 40, lines: false, brick: 0.1 }),
  rail: Object.freeze({ side: 1, gap: 0.3, trim: Object.freeze([4, 2]), postStep: 2.2, post: 0.12, height: 1.05, bars: Object.freeze([0.4, 0.72, 1.02]), bar: 0.08, postColor: 0x4f4632, barColor: 0x3d7a3c }),
  lamp: Object.freeze({ step: 20, inset: 0.35, height: 3.3, pole: 0.11, base: 0.22, baseHeight: 0.45, head: Object.freeze({ size: 0.3, height: 0.42 }), cap: 0.1, capWiden: 1.3, color: 0x1b1d1f, glass: 0xe9e4d2, glow: 0xffd9a0, strength: 2.2 }),
  stops: Object.freeze({ step: 0.5, radius: 0.1 }),
  roughness: 0.6,
});

export const MUSEUM = Object.freeze({
  at: Object.freeze([104, 130]),
  banner: Object.freeze({
    width: 6.4, out: 0.7, post: 0.16, postRise: 0.15, postColor: 0xc8812f, thick: 0.06,
    top: 3.1, band: 2.55, panel: Object.freeze([0.55, 2.0]),
    red: 0xc0282e, white: 0xf3f0ea, panelColor: 0xc9c6d8,
    posts: Object.freeze([0, 0.33, 0.66, 1]),
    text: "吉安客家移民史", ink: 0xc4304a, textShare: 0.86, gap: 0.01, alphaTest: 0.5, roughness: 0.6,
    font: '"Kaiti TC", "STKaiti", "BiauKai", "DFKai-SB", "Songti TC", "Noto Serif CJK TC", serif',
  }),
  flood: Object.freeze({ at: Object.freeze([0.12, 0.88]), height: 3.6, size: Object.freeze([0.32, 0.22, 0.12]), rim: 0.03, color: 0x5d6064, glass: 0xf4f1e6 }),
  hall: Object.freeze({ louver: Object.freeze({ from: 2.4, to: 3.55, share: 0.3, pair: 8, slat: 0.12, blade: 0.55, depth: 0.08, inset: 0.9, frame: 0.06, color: 0xeeece6, shade: 0xc9c8c2 }), eave: 0.9 }),
});

export const SITE_GLOWS = Object.freeze({ lamp: 0.75, flood: 0.45, floodOut: 0.6, bridge: Object.freeze({ y: 1.2, share: 0.8 }) });

export const HUILAN_NIGHT = Object.freeze({ glow: 0xffe6c4, strength: 0.12 });

export const HOUSE_WEAR = Object.freeze({
  tinWalls: Object.freeze(["corrugated_iron"]),
  homeWalls: Object.freeze(["rectangular_facade_tiles", "white_stucco_02", "beige_wall_001", "pebble_embedded_concrete"]),
  tin: Object.freeze({
    sheet: 0.76, sheetTone: Object.freeze([0.86, 1.08]), seamDepth: 0.35, seamWidth: 0.025, lap: 2.45,
    rust: Object.freeze({ reach: 0.55, from: 0.45, to: 0.85, columns: 3.2, stretch: 0.35, base: 0.45, blot: 0.72, blotScale: 0.9, young: 0.25, color: 0x6b3a22, strength: 0.75 }),
    patch: Object.freeze({ share: 0.55, slots: 5, sheets: 2, low: 0.25, high: 2.3, colors: Object.freeze([0xb9c4c9, 0x8fa3ad]), strength: 0.7 }),
  }),
  home: Object.freeze({
    streak: Object.freeze({ from: 0.5, to: 0.88, columns: 2.6, stretch: 0.09, depth: 0.28, reach: 3.2 }),
    splash: Object.freeze({ height: 0.4, rag: 0.25, depth: 0.25 }),
    repaint: Object.freeze({ share: 0.4, reach: 6, width: 2.2, height: 2.6, tone: Object.freeze([0.88, 1.08]) }),
  }),
});

export const REACH_HOUSES = Object.freeze({
  look: "tile",
  bigLook: "shed",
  bigKinds: Object.freeze(["factoryWhite", "factoryGrey", "tinWhite"]),
  salt: 944,
  walls: Object.freeze(["white_stucco_02", "rectangular_facade_tiles", "white_stucco_02", "white_stucco_02"]),
  tones: Object.freeze([0xf4f3ef, 0xeaebe9, 0xe1e3e4, 0xf1ece2, 0xe6e8ea, 0xd9dcdd]),
  detail: Object.freeze({ cage: 0.8, cageBays: 0.6, cooler: 0.7, balcony: 0.35 }),
});

export const TIN_CAP = Object.freeze({
  share: 0.45,
  minLevels: 2,
  depthShare: 0.55,
  inset: 0.4,
  minDepth: 6,
  minFront: 4,
  wall: 2.3,
  fall: 0.5,
  overhang: 0.35,
  walls: Object.freeze([0xcfd2d3, 0xbfc4c6, 0xd9d6cf]),
  roofs: Object.freeze([0x8b4433, 0x7c3d2f, 0x9a5236, 0x8b4433, 0x4f7398]),
  salts: Object.freeze({ show: 941, wall: 942, roof: 943 }),
});

export const HOUSE_YARD = Object.freeze({
  share: 0.65,
  minSide: 4,
  wallGap: 0.28,
  start: 0.9,
  gap: 0.35,
  most: 3,
  kinds: Object.freeze(["gas", "buckets", "bricks", "planks", "crates"]),
  gas: Object.freeze({ radius: 0.17, height: 0.92, collar: 0.11, sides: 8, colors: Object.freeze([0x8a9298, 0x3f6f9e, 0xb7bcbf]), count: 2, pitch: 0.4, footprint: 0.45 }),
  buckets: Object.freeze({ radius: 0.15, height: 0.34, sides: 8, colors: Object.freeze([0x2f6fb5, 0xd23a2e, 0xe9e6dc, 0x3f8a4a]), count: 3, pitch: 0.36, footprint: 0.55 }),
  bricks: Object.freeze({ size: Object.freeze([0.9, 0.55, 0.5]), color: 0x9b4a36, footprint: 0.55 }),
  planks: Object.freeze({ size: Object.freeze([2.2, 0.32, 0.36]), color: 0xa07a52, layers: 3, footprint: 0.7 }),
  crates: Object.freeze({ footprint: 0.35 }),
  salts: Object.freeze({ show: 931, kind: 932, count: 933, color: 934 }),
});

export const FIELD_LINES = Object.freeze({
  clip: 346,
  step: 1,
  roughness: 0.95,
  offset: -3,
  ditch: Object.freeze({ lift: 0.09, jitter: 0.12, bands: Object.freeze([Object.freeze([-0.42, -0.26, 0xa9a69c]), Object.freeze([-0.26, 0.26, 0x2c332a]), Object.freeze([0.26, 0.42, 0xa9a69c])]) }),
  track: Object.freeze({ lift: 0.085, jitter: 0.15, bands: Object.freeze([Object.freeze([-1.25, -0.95, 0x7d6a50]), Object.freeze([-0.95, -0.5, 0x5f5040]), Object.freeze([-0.5, 0.5, 0x6d7a3e]), Object.freeze([0.5, 0.95, 0x5f5040]), Object.freeze([0.95, 1.25, 0x7d6a50])]) }),
  ditches: Object.freeze([
    Object.freeze({ way: 1233493949, line: Object.freeze([[-112, 300], [-58, 333]]) }),
    Object.freeze({ way: 1233493951, line: Object.freeze([[-349, 265], [-344, 263], [-279, 295], [-228, 310], [-204, 295]]) }),
    Object.freeze({ way: 1361719291, line: Object.freeze([[-349, 74], [-344, 92], [-337, 105], [-326, 121], [-328, 135]]) }),
  ]),
  tracks: Object.freeze([
    Object.freeze({ way: 1233491041, line: Object.freeze([[99, -319], [80, -329], [39, -356]]) }),
    Object.freeze({ way: 1233491044, line: Object.freeze([[-161, -362], [-139, -351], [-123, -343]]) }),
  ]),
});

export const BRIDGE_SHADE = Object.freeze({ names: Object.freeze(["吉安溪橋"]), half: 6, feather: 3.5, extend: 4, lift: 0.03, opacity: 0.42, order: 1 });

const RIVER_REACH = Object.freeze({ high: Object.freeze({ load: 420, drop: 620 }), low: Object.freeze({ load: 300, drop: 480 }) });
export const RIVER_SEGMENTS = Object.freeze({ index: "assets/city/qijiaochuan/segments.json", ...RIVER_REACH[QUALITY.id] });

export const BRIDGE_PLATES = Object.freeze({ width: 0.9, height: 0.3, lift: 0.55, gap: 0.03, inset: 0.6, ground: 0xd9d6cc, ink: 0x2b2b2b, aspect: 3, roughness: 0.8, font: '"Kaiti TC", "STKaiti", "BiauKai", "DFKai-SB", "Songti TC", "Noto Serif CJK TC", serif' });
