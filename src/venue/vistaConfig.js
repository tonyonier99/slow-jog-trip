const range = (spec) => Object.freeze(spec);
const at = (x, z) => Object.freeze([x, z]);

export const VISTA = Object.freeze({
  stepDeg: 0.4,
  rows: 10,
  crestAt: 0.62,
  backDrop: 0.35,
  octaves: 4,
  swell: Object.freeze({ low: 0.6, every: 6 }),
  spur: Object.freeze({ meters: 55, share: 0.6, shade: 0.45, rows: 0.7 }),
  patch: Object.freeze({ meters: 30, low: 0.78, high: 1.18, rows: 3.1 }),
  rock: Object.freeze({ from: 0.78, color: 0x7d8a7a, share: 0.35 }),
  footMist: Object.freeze({ rise: 0.3, add: 0.22 }),
  gully: Object.freeze({ wide: 16, tall: 60, contrast: 0.32, mix: Object.freeze([0.6, 0.4]), fine: 3, shift: 5.3, lift: 0.5 }),
  canopy: Object.freeze({ meters: 5.5, mix: Object.freeze([0.65, 0.35]), fine: 2.7, shift: 1.3, fade: Object.freeze([0.35, 0.9]) }),
  taperDeg: 10,
  base: -6,
  clouds: Object.freeze({
    meters: 58, squash: 1.2, cover: 0.6, soft: 0.22, low: 0.72, high: 1.5, inset: 10, bright: 1.3, opacity: 0.95, fadeDeg: 25,
    octaves: Object.freeze([Object.freeze({ weight: 0.6, scale: 1, shift: 0 }), Object.freeze({ weight: 0.3, scale: 2.3, shift: 7.1 }), Object.freeze({ weight: 0.1, scale: 5.1, shift: 3.7 })]),
    envelope: Object.freeze({ rise: 0.35, fall: Object.freeze([0.55, 1]) }),
    body: 0.25,
    ragged: Object.freeze({ depth: 0.3, meters: 38, shift: 0.5 }),
    cluster: Object.freeze({ meters: 170, from: 0.38, to: 0.7, shift: 3.1 }),
    underside: 0.82,
  }),
  city: Object.freeze({ windows: 0.35, band: Object.freeze([0.3, 0.4, 0.75, 0.85]), fade: Object.freeze([0.25, 0.5]) }),
  fringeGrid: Object.freeze({ columns: 3.1, cols: Object.freeze([0.16, 0.22, 0.78, 0.84]), slab: 0.08, slabLift: 0.14, windows: 0.55 }),
});

export const VISTAS = Object.freeze({
  meilun: Object.freeze({
    terrainRanges: Object.freeze([]),
    ranges: Object.freeze([
      range({ from: 184, to: 358, radius: 545, depth: 34, height: Object.freeze([0.12, 0.31]), crestMeters: 210, octaves: 6, sharp: 1.6, rows: 22, spurShare: 0.75, spurMeters: 40, canopy: 0.16, color: 0x26394a, haze: 0.17, seed: 3, clouds: true }),
      range({ from: 192, to: 350, radius: 470, depth: 40, height: Object.freeze([0.06, 0.16]), crestMeters: 150, octaves: 5, sharp: 1.4, rows: 16, canopy: 0.26, color: 0x1e3326, haze: 0.09, seed: 11, clouds: false }),
      range({ from: 286, to: 336, radius: 390, depth: 34, height: Object.freeze([0.04, 0.075]), crestMeters: 70, sharp: 1.2, rows: 12, canopy: 0.32, color: 0x1a2f17, haze: 0.06, seed: 23, clouds: false }),
    ]),
    city: Object.freeze({
      rings: Object.freeze([
      ]),
      levelHeight: 3.1,
      tones: Object.freeze([1, 0.92, 1.06, 0.86, 0.97]),
    }),
    fringe: Object.freeze({
      rows: Object.freeze([
        Object.freeze({ from: at(-350, -350), to: at(350, -350), cuts: Object.freeze([-348, at(-297, 0.15), at(-245.3, 0.71), at(-222.8, -1.44), at(-140.5, 0.78), at(-86.2, -1.31), at(-31.7, 0.77), at(5.1, 0.8), at(55, 0.77), at(96.5, 0.8), 145.2, 163.8, 182.3, at(283.1, 0.82), 322.5]) }),
        Object.freeze({ from: at(-350, -60), to: at(-350, -350), cuts: Object.freeze([at(-84.1, 1.33), at(-114.5, -0.32), -270.8, at(-301.7, -0.16)]) }),
        Object.freeze({ from: at(140, -385), to: at(192, -385), cuts: Object.freeze([at(125, 0.8)]) }),
      ]),
      layers: Object.freeze([
        Object.freeze({ offset: 12, cut: 5, depth: 12, asBuildings: true, levels: Object.freeze([2, 5]), lean: 1.4, width: Object.freeze([7, 16]), gap: Object.freeze([0.4, 2.5]), seed: 61, color: 0xb9b4a8, crown: Object.freeze({ share: 0.3, shrink: 0.55, levels: Object.freeze([1, 1]) }) }),
        Object.freeze({ offset: 52, cut: 4, depth: 14, asBuildings: true, levels: Object.freeze([3, 8]), lean: 1.6, width: Object.freeze([9, 20]), gap: Object.freeze([0.5, 4]), seed: 83, color: 0xaeaca4, crown: Object.freeze({ share: 0.25, shrink: 0.5, levels: Object.freeze([1, 2]) }) }),
      ]),
      saltStep: 997,
      base: -0.5,
      haze: 0.22,
    }),
  }),
  fengchia: Object.freeze({
    ranges: Object.freeze([
      range({ from: 40, to: 150, radius: 575, depth: 20, height: Object.freeze([0.025, 0.05]), crestMeters: 160, color: 0x6a7f78, haze: 0.72, seed: 5, clouds: false, lite: Object.freeze({ rows: 3, stepDeg: 1 }) }),
    ]),
    city: Object.freeze({
      // 見第 215 條「天際線」：三圈跟著鏡頭走的方塊換成 vistaTownConfig.js 的街廓。
      rings: Object.freeze([
      ]),
      levelHeight: 3.1,
      tones: Object.freeze([1, 0.8, 1.14, 0.7, 0.94, 1.08, 0.86, 1.2]),
    }),
  }),
});
