import { QUALITY } from "../quality.js";

export const STREET = Object.freeze({
  country: "japan",
  seed: 20261213,
  length: 160,
  endPadding: 8,
  roadWidth: 5.2,
  roadThickness: 0.2,
  gutterWidth: 0.45,
  gutterRise: 0.03,
  groundFloorHeight: 3.2,
  floorHeight: 2.9,
  wallThickness: 0.28,
  bakedOcclusion: true,
  occlusionIntensity: 0.7,
  lot: Object.freeze({ minWidth: 5, maxWidth: 9.5, minDepth: 8, maxDepth: 11, minGap: 0.15, maxGap: 0.9 }),
  poleSpacing: 27,
  poleHeight: 9.5,
  poleRadius: 0.16,
  poleInset: 0.2,
  wireSag: 0.55,
  edgeLineWidth: 0.15,
  edgeLineInset: 0.35,
  greenStripWidth: 0.7,
});

export const SKY = Object.freeze({
  defaultTime: "day",
  fogNear: 60,
  fogFar: 320,
  shadows: QUALITY.shadows,
  shadowMapSize: QUALITY.shadowMapSize,
  shadowRange: QUALITY.shadowRange,
  shadowStep: 4,
  sunAway: QUALITY.sunAway,
  shadowFar: 200 * QUALITY.sunAway,
  shadowBias: -0.0004 / QUALITY.sunAway,
});

export const POST = Object.freeze({
  samples: QUALITY.samples,
  occlusion: QUALITY.occlusion,
  bloom: QUALITY.bloom,
  compileWaitMs: 8000,
  occlusionResolution: 0.5,
  occlusionRadius: 1.8,
  occlusionScale: 1.0,
  occlusionThickness: 1.2,
  occlusionSamples: 8,
  denoiseSamples: 8,
  bloomResolution: 0.5,
  bloomStrength: 0.22,
  bloomRadius: 0.5,
  bloomThreshold: 0.92,
  grade: Object.freeze({ vignette: 0.24, vignetteStart: 0.45, brightFrom: 0.55, brightTo: 0.9 }),
  looks: Object.freeze({
    soft: Object.freeze({ contrast: 1.1, saturation: 1.06, brightSaturation: 0, bloom: 1 }),
    clearDay: Object.freeze({ contrast: 1.2, saturation: 0.95, brightSaturation: 0.5, bloom: 0.3 }),
  }),
  adaptive: Object.freeze({
    scales: Object.freeze([1, 0.88, 0.8, 0.7, 0.6]),
    windowMs: 1000,
    ...(QUALITY.minFrameMs > 0 ? { slowFps: 27, fastFps: 29 } : { slowFps: 50, fastFps: 57 }),
    slowWindows: 2,
    fastWindows: 10,
    warmupMs: 5000,
    settleMs: 2000,
    stallMs: 250,
    regretMs: 20000,
    gain: 0.08,
    holdMs: 60000,
    idleShare: 0.5,
  }),
});

const FULL_LOAD = Object.freeze({ label: "", shadowsOnly: false, shadowEvery: 1, shadowReach: 1, farDetail: 1, restSeconds: 0, crowd: 1 });
const LESS_SHADOW = Object.freeze({ ...FULL_LOAD, label: "影子", shadowsOnly: true, shadowEvery: 2, shadowReach: 0.6 });
const LESS_FAR = Object.freeze({ ...LESS_SHADOW, label: "遠處細節", shadowsOnly: false, farDetail: 0.7, restSeconds: 0.045 });

export const STRAIN = Object.freeze({
  easeSeconds: 8,
  restBeyond: 20,
  shadowWithin: 45,
  steps: Object.freeze([FULL_LOAD, LESS_SHADOW, LESS_FAR, Object.freeze({ ...LESS_FAR, label: "人數七成", crowd: 0.7 }), Object.freeze({ ...LESS_FAR, label: "人數四成五", crowd: 0.45 })]),
});

export const TEXTURES = Object.freeze({
  asphalt: Object.freeze({ id: "asphalt_02", tile: 3 }),
  concrete: Object.freeze({ id: "brushed_concrete", tile: 2 }),
  plaster: Object.freeze({ id: "beige_wall_001", tile: 2.5 }),
  paintedConcrete: Object.freeze({ id: "painted_concrete", tile: 3 }),
  tileFacade: Object.freeze({ id: "concrete_tile_facade", tile: 2 }),
  planks: Object.freeze({ id: "dark_wooden_planks", tile: 2 }),
  cladding: Object.freeze({ id: "exterior_wall_cladding", tile: 2.5 }),
  shutter: Object.freeze({ id: "painted_metal_shutter", tile: 2.5 }),
  rustyShutter: Object.freeze({ id: "rusty_metal_shutter", tile: 2.5 }),
  roofTiles: Object.freeze({ id: "grey_roof_tiles", tile: 1.6 }),
});

export const WALL_VARIANTS = Object.freeze([
  Object.freeze({ texture: "plaster", tint: 0xffffff }),
  Object.freeze({ texture: "plaster", tint: 0xd9dde0 }),
  Object.freeze({ texture: "plaster", tint: 0xe9dcc6 }),
  Object.freeze({ texture: "paintedConcrete", tint: 0xffffff }),
  Object.freeze({ texture: "tileFacade", tint: 0xffffff }),
  Object.freeze({ texture: "tileFacade", tint: 0xc9a58a }),
  Object.freeze({ texture: "tileFacade", tint: 0xaebccb }),
  Object.freeze({ texture: "cladding", tint: 0xffffff }),
  Object.freeze({ texture: "planks", tint: 0xffffff }),
]);

export const SIGN_COLORS = Object.freeze([
  Object.freeze({ background: "#f4f1ea", text: "#1c1c1c" }),
  Object.freeze({ background: "#b3261e", text: "#fff6e0" }),
  Object.freeze({ background: "#1d3b6f", text: "#ffffff" }),
  Object.freeze({ background: "#1f1f1f", text: "#f2c94c" }),
  Object.freeze({ background: "#2f6b3a", text: "#ffffff" }),
  Object.freeze({ background: "#f2c94c", text: "#1c1c1c" }),
]);
