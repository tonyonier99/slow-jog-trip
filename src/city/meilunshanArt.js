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

export const WALL_ART = Object.freeze({
  pixels: Object.freeze([4096, 1024]),
  anisotropy: 8,
  seed: 140,
  mural: MURAL,
  nameplate: NAMEPLATE,
  nameLength: 6.2,
  grain: 0.5,
});
