const profile = (fields) => Object.freeze(fields);

const MASONRY = profile({
  macro: Object.freeze({ meters: 3.2, depth: 0.12 }),
  fade: Object.freeze({ meters: 7, depth: 0.18 }),
  grime: Object.freeze({ height: 1.1, depth: 0.7, tint: Object.freeze([0.58, 0.52, 0.43]) }),
  streak: Object.freeze({ width: 0.16, length: 1.6, mask: 2.4, depth: 0.55, tint: Object.freeze([0.62, 0.6, 0.56]) }),
  dust: Object.freeze({ depth: 0.22, color: Object.freeze([0.36, 0.32, 0.27]) }),
  speck: Object.freeze({ meters: 0.05, from: 0.82, to: 0.95, depth: 0.25, tint: Object.freeze([0.55, 0.53, 0.5]) }),
  rough: Object.freeze({ meters: 1.4, depth: 0.22 }),
  bump: Object.freeze({ meters: 0.09, depth: 0.012 }),
});

const PAINT = profile({
  macro: Object.freeze({ meters: 2.2, depth: 0.08 }),
  fade: Object.freeze({ meters: 5, depth: 0.18 }),
  grime: Object.freeze({ height: 0.6, depth: 0.3, tint: Object.freeze([0.8, 0.74, 0.64]) }),
  streak: Object.freeze({ width: 0.12, length: 1.1, mask: 1.8, depth: 0.16, tint: Object.freeze([0.78, 0.76, 0.72]) }),
  dust: Object.freeze({ depth: 0.12, color: Object.freeze([0.42, 0.38, 0.32]) }),
  speck: Object.freeze({ meters: 0.04, from: 0.86, to: 0.97, depth: 0.35, tint: Object.freeze([0.6, 0.6, 0.58]) }),
  rough: Object.freeze({ meters: 0.9, depth: 0.3 }),
});

const METAL = profile({
  macro: Object.freeze({ meters: 0.7, depth: 0.16 }),
  fade: Object.freeze({ meters: 3, depth: 0.12 }),
  grime: Object.freeze({ height: 0.5, depth: 0.35, tint: Object.freeze([0.7, 0.62, 0.52]) }),
  streak: Object.freeze({ width: 0.05, length: 0.7, mask: 1.2, depth: 0.2, tint: Object.freeze([0.75, 0.66, 0.56]) }),
  dust: Object.freeze({ depth: 0.12, color: Object.freeze([0.4, 0.36, 0.3]) }),
  speck: Object.freeze({ meters: 0.03, from: 0.8, to: 0.94, depth: 0.55, tint: Object.freeze([0.42, 0.24, 0.13]) }),
  rough: Object.freeze({ meters: 0.35, depth: 0.45 }),
});

const CLOTH = profile({
  macro: Object.freeze({ meters: 1.3, depth: 0.22 }),
  fade: Object.freeze({ meters: 4, depth: 0.45 }),
  grime: Object.freeze({ height: 0.8, depth: 0.65, tint: Object.freeze([1.05, 0.92, 0.72]) }),
  streak: Object.freeze({ width: 0.3, length: 1.4, mask: 2.6, depth: 0.22, tint: Object.freeze([0.8, 0.8, 0.76]) }),
  dust: Object.freeze({ depth: 0, color: Object.freeze([0.4, 0.36, 0.3]) }),
  speck: Object.freeze({ meters: 0.012, from: 0.5, to: 0.75, depth: 0.22, tint: Object.freeze([0.55, 0.6, 0.58]) }),
  rough: Object.freeze({ meters: 0.6, depth: 0.15 }),
  bump: Object.freeze({ meters: 0.35, depth: 0.07, stretch: Object.freeze([4, 0.6]) }),
});

const SEAT = profile({
  ...PAINT,
  macro: Object.freeze({ meters: 1.6, depth: 0.14 }),
  fade: Object.freeze({ meters: 3, depth: 0.3 }),
  dust: Object.freeze({ depth: 0.04, color: Object.freeze([0.44, 0.4, 0.34]) }),
  speck: Object.freeze({ meters: 0.025, from: 0.7, to: 0.92, depth: 0.3, tint: Object.freeze([0.72, 0.72, 0.72]) }),
});

const GRANULAR = profile({
  ...PAINT,
  fade: Object.freeze({ meters: 9, depth: 0.3 }),
  dust: Object.freeze({ depth: 0.18, color: Object.freeze([0.3, 0.24, 0.2]) }),
  speck: Object.freeze({ meters: 0.006, from: 0.35, to: 0.75, depth: 0.35, tint: Object.freeze([0.62, 0.6, 0.6]) }),
});

const PAINTED_METAL = profile({
  ...PAINT,
  macro: Object.freeze({ meters: 0.9, depth: 0.08 }),
  speck: Object.freeze({ meters: 0.02, from: 0.84, to: 0.97, depth: 0.45, tint: Object.freeze([0.5, 0.36, 0.26]) }),
  streak: Object.freeze({ width: 0.04, length: 0.6, mask: 0.9, depth: 0.3, tint: Object.freeze([0.74, 0.62, 0.5]) }),
});

const LIMEWASH = profile({
  ...MASONRY,
  grime: Object.freeze({ height: 0.9, depth: 0.55, tint: Object.freeze([0.66, 0.6, 0.5]) }),
  streak: Object.freeze({ width: 0.11, length: 1.3, mask: 1.6, depth: 0.42, tint: Object.freeze([0.7, 0.68, 0.63]) }),
  speck: Object.freeze({ meters: 0.04, from: 0.86, to: 0.97, depth: 0.2, tint: Object.freeze([0.6, 0.58, 0.55]) }),
});

const SAND = profile({
  macro: Object.freeze({ meters: 0.9, depth: 0.22 }),
  fade: Object.freeze({ meters: 2.2, depth: 0.25 }),
  grime: Object.freeze({ height: 0.15, depth: 0.25, tint: Object.freeze([0.82, 0.76, 0.66]) }),
  streak: Object.freeze({ width: 1, length: 1, mask: 1, depth: 0, tint: Object.freeze([1, 1, 1]) }),
  dust: Object.freeze({ depth: 0, color: Object.freeze([0.4, 0.36, 0.3]) }),
  speck: Object.freeze({ meters: 0.012, from: 0.8, to: 0.93, depth: 0.4, tint: Object.freeze([0.55, 0.5, 0.45]) }),
  rough: Object.freeze({ meters: 0.6, depth: 0.15 }),
  bump: Object.freeze({ meters: 0.03, depth: 0.007 }),
});

export const WEATHER_PROFILES = Object.freeze({ sand: SAND, masonry: MASONRY, paint: PAINT, metal: METAL, cloth: CLOTH, seat: SEAT, granular: GRANULAR, paintedMetal: PAINTED_METAL, limewash: LIMEWASH });

const glaze = (fields) => Object.freeze(fields);

export const SURFACES = Object.freeze({
  metal: glaze({ texture: "metal_041a", meters: 1.1, mean: 0.4876, detail: 7, range: Object.freeze([0.55, 1.35]), reliefMm: 0.8, rough: 0.7 }),
  paintedMetal: glaze({ texture: "painted_metal_004", meters: 0.9, mean: 0.2523, detail: 0.3, range: Object.freeze([0.8, 1.15]), reliefMm: 0.7, rough: 0.5, chips: Object.freeze({ from: 0.5, to: 0.25, depth: 0.85, low: 0.7, color: Object.freeze([0.42, 0.37, 0.33]), rust: Object.freeze([0.36, 0.2, 0.11]), rustShare: 0.62, roughness: 0.75, lowHeight: 1.2, rustMeters: 0.23, grainMeters: 0.05 }) }),
  paint: glaze({ texture: "painted_metal_004", meters: 1.4, mean: 0.2523, detail: 0.2, range: Object.freeze([0.85, 1.1]), reliefMm: 0.45, rough: 0.35, chips: Object.freeze({ from: 0.36, to: 0.18, depth: 0.22, low: 0.2, color: Object.freeze([0.3, 0.29, 0.27]), rust: Object.freeze([0.3, 0.19, 0.12]), rustShare: 0.35, roughness: 0.8, lowHeight: 1.2, rustMeters: 0.23, grainMeters: 0.05 }) }),
  seat: glaze({ texture: "plastic_006", meters: 1.6, mean: 0.0024, detail: 0.3, range: Object.freeze([0.85, 1.12]), reliefMm: 0.35, rough: 0.9 }),
  cloth: glaze({ texture: "fabric_062", meters: 0.32, mean: 0.5397, detail: 0.8, range: Object.freeze([0.55, 1.3]), reliefMm: 1.2, rough: 0.3 }),
  limewash: glaze({ texture: "concrete_wall_008", meters: 3, mean: 0.2379, detail: 1.6, range: Object.freeze([0.8, 1.12]), reliefMm: 0.35, rough: 0.3 }),
});

export const SEAT_WEAR = Object.freeze({
  nose: Object.freeze({ width: 0.07, depth: 0.55, breakMeters: 0.35, color: Object.freeze([0.62, 0.6, 0.56]) }),
  joint: Object.freeze({ every: 3.6, width: 0.012, depth: 0.55, fade: Object.freeze([0.02, 0.08]) }),
  seat: Object.freeze({ every: 0.48, depth: 0.22, from: 0.12, fade: Object.freeze([0.01, 0.05]) }),
  touchUp: Object.freeze({ meters: 1.9, from: 0.68, to: 0.74, depth: 0.12 }),
  sheen: Object.freeze({ roughness: 0.5, worn: 0.85, direct: 0.35, indirect: 0.2 }),
});

export const CLOTH_LOOK = Object.freeze({
  see: Object.freeze({ near: 0.55, far: 0.98, fade: Object.freeze([0.15, 0.5]), open: Object.freeze([0.55, 1.05]) }),
  hem: Object.freeze({ width: 0.045, shade: 0.72 }),
  edges: Object.freeze([0.0, 2.6]),
  grommet: Object.freeze({ every: 0.48, radius: 0.012, ring: 0.005, inset: 0.022, color: Object.freeze([0.42, 0.42, 0.4]) }),
  tie: Object.freeze({ length: 0.05, width: 0.006, color: Object.freeze([0.04, 0.04, 0.04]) }),
  fold: Object.freeze({ pitch: 0.75, wobble: 0.9, height: 0.03, sag: 0.04, sagEvery: 3, shade: 0.16, scallopShade: 0.22, scallopReach: 0.18 }),
  rust: Object.freeze({ width: 0.03, length: 0.6, share: 0.45, depth: 0.3, tint: Object.freeze([0.62, 0.48, 0.36]) }),
});

export const BRUSH = Object.freeze({ width: 0.07, length: 1.6, depth: 0.1, drip: Object.freeze({ every: 0.31, length: 0.45, depth: 0.22, from: 0.66 }) });

export const WEATHER = Object.freeze({
  ground: 0,
  luma: Object.freeze([0.2126, 0.7152, 0.0722]),
  fineFade: Object.freeze([0.35, 0.9]),
  roughRange: Object.freeze([0.05, 1]),
  shape: Object.freeze({ bleach: Object.freeze([0.25, 0.85]), bleachLift: 1.06, sideShare: 0.55, edgeMeters: 0.45, edgeShare: 0.6, mask: Object.freeze([0.4, 0.8]), run: Object.freeze([0.5, 0.85]), dustMeters: 0.8, dirtRough: 0.25 }),
  looks: Object.freeze({
    concrete: "masonry",
    fcuStep: "masonry",
    fcuRise: "masonry",
    terrace: "seat",
    terraceShade: "seat",
    brick: "masonry",
    roof: "masonry",
    lattice: "masonry",
    beige: "limewash",
    white: "paintedMetal",
    wallWhite: "masonry",
    wallGrey: "masonry",
    slab: "masonry",
    column: "masonry",
    shutter: "metal",
    blueStep: "seat",
    steel: "metal",
    frameRed: "paintedMetal",
    hurdleBlack: "paintedMetal",
    mat: "cloth",
    wood: "paint",
    cone: "paint",
    sand: "sand",
    rubber: "paint",
    bronze: "metal",
    whitewash: "masonry",
    drumRed: "paintedMetal",
    whiteBrick: "masonry",
    brickRed: "masonry",
    towerCream: "masonry",
    columnGrey: "masonry",
    roofWhite: "masonry",
    rock: "masonry",
    facadeTile: "masonry",
    pinkColumn: "masonry",
    shutterWarm: "metal",
    facadeCream: "masonry",
  }),
  paint: "paint",
  cloth: "cloth",
  rubber: "granular",
  seat: "seat",
  brush: "limewash",
  rubberRoughness: 0.9,
  relief: Object.freeze({ brushed_concrete: 0.35, white_stucco_02: 0.4 }),
});

export const NOISE_TEXTURE = Object.freeze({ size: 256, salt: 17 });
