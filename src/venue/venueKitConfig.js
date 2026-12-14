const look = (tint, roughness = 0.85, metalness = 0) => Object.freeze({ tint, roughness, metalness });
const textured = (texture, tint, meters) => Object.freeze({ texture, tint, meters });

export const VENUE_LOOK = Object.freeze({
  concrete: textured("brushed_concrete", 0xb9b8b0, 3),
  terrace: textured("brushed_concrete", 0xb9c0b6, 3),
  terraceShade: textured("brushed_concrete", 0x8d948b, 3),
  brick: textured("brick_4", 0xe6c2b4, 1.6),
  roof: textured("brushed_concrete", 0xdedcd4, 4),
  lattice: look(0xe9e7e0, 0.7),
  beige: textured("white_stucco_02", 0xf2efe6, 2.5),
  white: look(0xeeede8, 0.6),
  wallWhite: textured("white_stucco_02", 0xe2e0d8, 2.5),
  wallGrey: textured("concrete_wall_008", 0xd6d3ca, 3),
  slab: textured("concrete_slab_wall", 0xc9c6be, 3),
  column: textured("brushed_concrete", 0xb07a62, 3),
  shutter: textured("painted_metal_shutter", 0xd4d8db, 2.2),
  glassDoor: look(0x24303a, 0.15, 0.6),
  window: look(0x2a3238, 0.25, 0.4),
  blueStep: look(0x2f62b0, 0.85),
  steel: look(0x9aa1a6, 0.45, 0.6),
  frameRed: look(0xb8362c, 0.6),
  pad: look(0x2c59a8, 0.8),
  mat: look(0x2a57a5, 0.75),
  wood: look(0x9a7650, 0.8),
  cone: look(0xe2571f, 0.6),
  sand: textured("sand_01", 0xd8c9a4, 2.4),
  rubber: look(0x4a4744, 0.9),
  bronze: look(0x8a5a2c, 0.4, 0.7),
  whitewash: textured("white_stucco_02", 0xcfccc3, 2),
  drumRed: look(0x6b2925, 0.8),
  archDark: look(0x2b2a28, 0.95),
  lamp: Object.freeze({ tint: 0xf4f1e6, roughness: 0.4, metalness: 0, glow: 0.2 }),
  brickRed: textured("brick_wall_001", 0xe07a58, 1.6),
  glassDark: look(0x26333c, 0.18, 0.55),
  windowBand: look(0x66757e, 0.35, 0.25),
  glassBlue: look(0x7f9db0, 0.14, 0.6),
  glassGrey: look(0x56697a, 0.2, 0.5),
  towerCream: look(0xc4a468, 0.9),
  columnGrey: look(0xa7a8a4, 0.8),
  roofWhite: look(0xe9e8e2, 0.7),
  rock: textured("japanese_stone_wall", 0xb4b1aa, 2.2),
});

export const NET = Object.freeze({ color: 0xf2f2ee, opacity: 0.28 });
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
    roof: Object.freeze({ back: 12.8, front: 13.6, overhang: 3, thick: 0.4, ribEvery: 3, rib: Object.freeze([0.35, 0.9]) }),
    columns: Object.freeze({ every: 7.5, size: 0.7 }),
    banner: Object.freeze({ width: 14, height: 2.4, lift: 9.4 }),
  }),
  county: Object.freeze({
    riser: 0.45,
    base: 3.2,
    back: 4.3,
    bands: Object.freeze([0xc99a26, 0xc66a56, 0xa32620]),
    windows: Object.freeze({ every: 2.6, size: 0.5, lift: 2.2 }),
    centre: Object.freeze({ floors: 3, floorHeight: 3.4, depth: 12 }),
    roof: Object.freeze({ height: 13.2, thick: 0.9, span: 32, depth: 15, overhang: 4 }),
    columns: Object.freeze({ size: 1, inset: 1.5 }),
    stairs: Object.freeze({ width: 4, run: 5 }),
    banner: Object.freeze({ width: 10, height: 1.6, lift: 7.2 }),
  }),
  terrace: Object.freeze({ tread: 0.75, riser: 0.38, gap: 1.5, stepMeters: 2.5 }),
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
  smallGoal: Object.freeze({ width: 3, height: 2, depth: 1.2, tube: 0.04, radius: 0.4 }),
  rugbyPosts: Object.freeze({ gap: 5.6, height: 9, bar: 3, tube: 0.07, pad: Object.freeze([0.45, 1.8]), radius: 0.4 }),
  hurdle: Object.freeze({ width: 1.2, height: 0.914, foot: 0.7, tube: 0.02, board: Object.freeze([0.07, 0.02]), radius: 0.3 }),
  shotCircle: Object.freeze({ radius: 1.0675, rim: 0.06, lift: 0.035, board: Object.freeze([1.21, 0.1, 0.112]) }),
  longJump: Object.freeze({ runway: 40, width: 1.22, pit: Object.freeze([9, 2.75]), board: 0.2, lift: 0.036, frame: 0.1 }),
  highJump: Object.freeze({ mat: Object.freeze([5, 0.6, 3]), standard: 2.3, bar: 1.4, gap: 4.04, radius: 2.4 }),
  bars: Object.freeze({ gap: 1.6, heights: Object.freeze([2, 2.3]), tube: 0.045, radius: 0.2 }),
  bench: Object.freeze({ length: 1.8, seat: 0.45, depth: 0.4, back: 0.85, plank: 0.05, radius: 0.5 }),
  cone: Object.freeze({ radius: 0.13, height: 0.3 }),
  lightPole: Object.freeze({ height: 20, radius: 0.45, glowShare: 1 }),
  flagpole: Object.freeze({ height: 11, tube: 0.06, radius: 0.2 }),
  blocks: Object.freeze({ rail: Object.freeze([0.1, 0.04, 0.9]), pedal: Object.freeze([0.12, 0.14, 0.18]), gap: 0.4 }),
  cauldron: Object.freeze({
    base: Object.freeze([14, 4.6]),
    top: Object.freeze([3.4, 3.4]),
    height: 3.6,
    drum: Object.freeze({ radius: 0.85, height: 2.6, band: Object.freeze([0.92, 0.16]), bands: 3 }),
    bowl: Object.freeze([[0.25, 0], [0.5, 0.28], [1.35, 0.62], [1.75, 0.95], [1.6, 1.02]]),
    arches: Object.freeze([Object.freeze({ at: 2.7, width: 0.9, height: 1.9 }), Object.freeze({ at: 4.5, width: 0.8, height: 1.15 })]),
    steps: Object.freeze({ count: 12, width: 1.8, proud: 0.12 }),
    rail: Object.freeze({ height: 0.95, bar: 0.05, posts: 5 }),
    radius: 4,
  }),
});

export const SURROUNDS = Object.freeze({
  courts: Object.freeze({ lift: 0.026, colors: Object.freeze({ basketball: 0x3f8a66, tennis: 0x3b6ea8, volleyball: 0xb86a50, handball: 0x3f8a66, multi: 0x7d9a68 }) }),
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

export const FLOODS = Object.freeze({ color: 0xfff1d6, intensity: 170, reach: 260, decay: 1 });

export const PALM = Object.freeze({
  trunk: Object.freeze({ height: Object.freeze([9, 12.5]), base: 0.24, top: 0.11, bulge: 0.15, color: 0x8b8474 }),
  crown: Object.freeze({ fronds: 13, length: Object.freeze([3.4, 4.3]), droop: 1.15, rise: 0.8, leaflets: 26, leaflet: Object.freeze([0.95, 0.055]), sag: 0.55, color: 0x4c7a3a, sheath: Object.freeze([0.2, 1.3]), sheathColor: 0x7f9a54 }),
  radius: 0.3,
});
