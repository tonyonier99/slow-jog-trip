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
  grime: Object.freeze({ height: 0.7, depth: 0.4, tint: Object.freeze([0.85, 0.78, 0.66]) }),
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
  dust: Object.freeze({ depth: 0.14, color: Object.freeze([0.44, 0.4, 0.34]) }),
  speck: Object.freeze({ meters: 0.025, from: 0.7, to: 0.92, depth: 0.3, tint: Object.freeze([0.72, 0.72, 0.72]) }),
});

const GRANULAR = profile({
  ...PAINT,
  fade: Object.freeze({ meters: 9, depth: 0.3 }),
  dust: Object.freeze({ depth: 0.18, color: Object.freeze([0.3, 0.24, 0.2]) }),
  speck: Object.freeze({ meters: 0.006, from: 0.35, to: 0.75, depth: 0.35, tint: Object.freeze([0.62, 0.6, 0.6]) }),
});

export const WEATHER_PROFILES = Object.freeze({ masonry: MASONRY, paint: PAINT, metal: METAL, cloth: CLOTH, seat: SEAT, granular: GRANULAR });

export const WEATHER = Object.freeze({
  ground: 0,
  luma: Object.freeze([0.2126, 0.7152, 0.0722]),
  fineFade: Object.freeze([0.35, 0.9]),
  roughRange: Object.freeze([0.05, 1]),
  shape: Object.freeze({ bleach: Object.freeze([0.25, 0.85]), bleachLift: 1.06, sideShare: 0.55, edgeMeters: 0.45, edgeShare: 0.6, mask: Object.freeze([0.4, 0.8]), run: Object.freeze([0.5, 0.85]), dustMeters: 0.8, dirtRough: 0.25 }),
  looks: Object.freeze({
    concrete: "masonry",
    terrace: "seat",
    terraceShade: "seat",
    brick: "masonry",
    roof: "masonry",
    lattice: "masonry",
    beige: "masonry",
    white: "paint",
    wallWhite: "masonry",
    wallGrey: "masonry",
    slab: "masonry",
    column: "masonry",
    shutter: "metal",
    blueStep: "seat",
    steel: "metal",
    frameRed: "paint",
    hurdleBlack: "paint",
    mat: "cloth",
    wood: "paint",
    cone: "paint",
    sand: "masonry",
    rubber: "paint",
    bronze: "metal",
    whitewash: "masonry",
    drumRed: "metal",
    whiteBrick: "masonry",
    brickRed: "masonry",
    towerCream: "masonry",
    columnGrey: "masonry",
    roofWhite: "masonry",
    rock: "masonry",
  }),
  paint: "paint",
  cloth: "cloth",
  rubber: "granular",
  seat: "seat",
  rubberRoughness: 0.9,
  relief: Object.freeze({ brushed_concrete: 0.35, white_stucco_02: 0.4 }),
});

export const NOISE_TEXTURE = Object.freeze({ size: 256, salt: 17 });
