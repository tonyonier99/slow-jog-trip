// 規則見 docs/技術規範.md 第 9 節第 59 條（立體遠山：真實地形做山體）。

export const TERRAIN = Object.freeze({
  ring: Object.freeze({ near: 300, far: 575, from: 450, to: 60000 }),
  grids: Object.freeze({
    high: Object.freeze({ stepDeg: 1.25, rings: 40, sectors: 8 }),
    low: Object.freeze({ stepDeg: 2, rings: 24, sectors: 1 }),
  }),
  radialSamples: 4,
  earthRadius: 6371000,
  refraction: 0.13,
  hideBelowDeg: -0.5,
  reanchor: 350,
  flatWithin: 1500,
  sectorMargin: 6,
  layer: -20,
  look: Object.freeze({
    forest: 0x1f4219,
    forestDeep: 0x10300f,
    rock: 0x77735f,
    alpine: 0x6d7059,
    steep: Object.freeze([0.42, 0.28]),
    alpineFrom: Object.freeze([2500, 3300]),
    tone: 0.62,
    patchMeters: 700,
    relief: 1.7,
    sky: 0.45,
  }),
  canopy: Object.freeze({ meters: Object.freeze([110, 31]), mix: Object.freeze([0.6, 0.4]), depth: 0.42, fade: Object.freeze([0.4, 1.2]) }),
  haze: Object.freeze({ meters: 45000, most: 0.85, tint: 0x8ea6c0, tintShare: 0.6, dim: 0.62, foot: 0, footRise: 260 }),
  clouds: Object.freeze({ from: 1700, mid: 2200, to: 2900, meters: 2200, fine: 2.6, mix: Object.freeze([0.65, 0.35]), cover: 0.7, soft: 0.1, amount: 0, gain: 1.3 }),
});
