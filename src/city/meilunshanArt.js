const pair = (a, b) => Object.freeze([a, b]);
const spot = (x, h, size) => Object.freeze({ x, h, size });

const MURAL = Object.freeze({
  period: 26,
  wallHeight: 2.3,
  tiles: 0.5,
  tileSize: 0.21,
  grout: Object.freeze({ color: 0xc4c6c4, mix: 0.75 }),
  ground: 0x4c5256,
  blotch: Object.freeze({ count: 70, size: pair(0.02, 0.07), shades: Object.freeze([0x43494d, 0x585f63, 0x50575b]), alpha: 0.55 }),
  topBand: Object.freeze({ from: 0.93, color: 0xe2e0d8 }),
  waves: Object.freeze([
    Object.freeze({ level: 0.3, swing: 0.05, length: 0.23, phase: 0.1, fill: 0xe9e8e1, edge: 0xf2f1ea, edgeWidth: 0.05 }),
    Object.freeze({ level: 0.22, swing: 0.028, length: 0.31, phase: 0.55, fill: 0xebeae3, edge: 0xf7f6f0, edgeWidth: 0.02 }),
    Object.freeze({ level: 0.09, swing: 0.03, length: 0.11, phase: 0.3, fill: 0xd6e2e6, edge: 0xffffff, edgeWidth: 0.02 }),
  ]),
  curls: Object.freeze({ every: 0.085, radius: 0.045, width: 0.012, color: 0xf7f6f0, at: 0.31 }),
  figures: Object.freeze([]),
  birds: Object.freeze({
    colors: Object.freeze([0xf4f3ee, 0x9cc3d6, 0xdfe9ee]),
    width: 0.012,
    flock: Object.freeze([spot(0.32, 0.72, 0.03), spot(0.36, 0.8, 0.022), spot(0.4, 0.68, 0.026), spot(0.44, 0.78, 0.018), spot(0.47, 0.7, 0.02), spot(0.08, 0.82, 0.024), spot(0.11, 0.74, 0.017), spot(0.78, 0.76, 0.03), spot(0.83, 0.85, 0.021), spot(0.87, 0.71, 0.025), spot(0.92, 0.8, 0.018), spot(0.55, 0.86, 0.016)]),
  }),
});

const NAMEPLATE = Object.freeze({
  gain: 0.8,
  wallHeight: 1.2,
  ground: 0xe7e5de,
  text: "美崙山公園",
  ink: 0x5a3d28,
  plaque: 0xd9d1bf,
  font: '"PingFang TC", "Heiti TC", "Noto Sans CJK TC", sans-serif',
  weight: 800,
  span: pair(0.24, 0.76),
  middle: 0.52,
  size: 0.38,
  wave: Object.freeze({ level: 0.14, swing: 0.035, length: 0.09, fill: 0x9bbfd3 }),
  trees: Object.freeze({ color: 0x3f74b0, trunk: 0x5c6b78, at: Object.freeze([0.07, 0.15, 0.85, 0.93]), crown: 0.11, top: 0.62, trunkWidth: 0.012 }),
});

const area = (color, top, bottom) => Object.freeze({ color, top: Object.freeze(top), bottom: Object.freeze(bottom) });
const TONES = Object.freeze({ slate: 0x4a525d, mint: 0x9db5ad, teal: 0x7d9c98, blue: 0x8496cc, peach: 0xd6bb9d, rock: 0x87918e, dark: 0x4d5659, white: 0xe6e3dc });
const SHORE = Object.freeze({
  gain: 0.78,
  from: 61.06,
  length: 70.78,
  parts: 2,
  pad: 1,
  wallHeight: 2.2,
  ground: 0xdedad1,
  areas: Object.freeze([
    area(TONES.mint, [[0.0, 0.66], [5.33, 0.58], [11.75, 0.49], [17.73, 0.33], [21.76, 0.27], [26.27, 0.33], [32.28, 0.2]], [[0.0, 0.62], [5.33, 0.44], [11.75, 0.34], [17.73, 0.2], [21.76, 0.03], [26.27, 0], [32.28, 0]]),
    area(TONES.slate, [[-12.6, 0.97], [-9.4, 0.96], [-7.23, 0.84], [-1.33, 0.68], [1.33, 0.6], [4.93, 0.47], [9.25, 0.41], [13.0, 0.35], [16.55, 0.18], [21.0, 0]], [[-12.6, -0.1], [21.0, -0.1]]),
    area(TONES.white, [[-13, 0.36], [-9.4, 0.34], [-7, 0.17], [-4.6, 0]], [[-13, -0.1], [-4.6, -0.1]]),
    area(TONES.blue, [[8.0, 0.47], [13.0, 0.53], [16.9, 0.56], [21.0, 0.59], [23.86, 0.57], [26.72, 0.5]], [[8.0, 0.45], [13.0, 0.42], [16.9, 0.4], [21.0, 0.4], [23.86, 0.43], [26.72, 0.49]]),
    area(TONES.peach, [[22.81, 1.1], [23.56, 0.72], [25.06, 0.64], [27.17, 0.62], [29.27, 1.1], [36, 1.1], [44, 1.1], [52, 1.1], [56.5, 1.1], [59, 1.1]], [[22.81, 1.0], [23.56, 0.6], [25.36, 0.3], [28.5, 0.24], [32.3, 0.12], [40, 0.12], [46, 0.6], [52, 0.8], [56.5, 0.86], [59, 1.0]]),
    area(TONES.peach, [[23.26, 1.1], [32.28, 1.1]], [[23.26, 0.7], [27.17, 0.56], [32.28, 0.5]]),
    area(TONES.mint, [[25.36, 1.1], [28.67, 1.1]], [[25.36, 0.98], [26.87, 0.72], [28.67, 0.96]]),
    area(TONES.rock, [[31.38, 0.84], [32.88, 1.1], [38.89, 1.1], [40.1, 0.86]], [[31.38, 0.8], [32.58, 0.6], [34.68, 0.48], [37.09, 0.4], [40.1, 0.8]]),
    area(TONES.white, [[27.17, 0.3], [30.17, 0.42], [33.78, 0.46], [38.29, 0.36], [42, 0.42], [47, 0.66], [52, 0.8], [57, 1.1], [61, 1.1]], [[27.17, 0.28], [30.17, 0.16], [33.78, 0.14], [38.29, 0.06], [42, 0.12], [47, 0.36], [52, 0.42], [57, 0.52], [61, 0.58]]),
    area(TONES.dark, [[35.29, 0.9], [38.29, 0.98], [41.9, 0.78], [45.8, 0.74], [49, 0.62]], [[35.29, 0.88], [38.29, 0.72], [41.9, 0.6], [45.8, 0.64], [49, 0.6]]),
    area(TONES.slate, [[45, 0.04], [50.5, 0.17], [56, 0.1], [58.5, -0.05]], [[45, -0.1], [58.5, -0.1]]),
    area(TONES.dark, [[40.5, 0.1], [44, 0.3], [48, 0.4], [50.5, 0.43], [56, 0.56], [61.1, 0.63]], [[40.5, 0.06], [44, 0.1], [48, 0.2], [50.5, 0.22], [56, 0.33], [61.1, 0.42]]),
    area(TONES.teal, [[48.5, 0.2], [50.5, 0.23], [56, 0.34], [61.1, 0.43]], [[48.5, 0.19], [50.5, 0.16], [56, 0.09], [58.5, -0.05], [61.1, -0.1]]),
  ]),
  chips: Object.freeze({ count: 5200, size: pair(0.008, 0.022), shades: Object.freeze([0xf4f2ec, 0x9a9c98, 0xc8c2b4, 0x6f7678]), alpha: 0.42 }),
  gulls: Object.freeze({
    ink: Object.freeze({ color: 0x5a5b58, alpha: 0.85, width: 0.018, rise: 0.42 }),
    birds: Object.freeze([Object.freeze({ at: pair(21.3, 0.72), span: 1.6, tilt: -0.1 }), Object.freeze({ at: pair(23.1, 0.74), span: 1.25, tilt: 0.08 })]),
  }),
  shards: Object.freeze({ size: 0.028, depth: 0.22, pale: 0.24, mix: 0.6, blotch: 0.05, wash: 0.3 }),
  tiles: Object.freeze({ size: 0.055, share: 0.8, below: pair(0.12, 0.2) }),
});

export const WALL_ART = Object.freeze({
  pixels: Object.freeze({ high: Object.freeze([4096, 2048]), low: Object.freeze([2048, 1024]) }),
  rows: 4,
  shore: SHORE,
  anisotropy: 8,
  seed: 140,
  mural: MURAL,
  nameplate: NAMEPLATE,
  nameLength: 6.2,
  grain: 0.5,
});
