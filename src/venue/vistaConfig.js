const range = (spec) => Object.freeze(spec);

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
  gully: Object.freeze({ wide: 16, tall: 60, contrast: 0.32 }),
  taperDeg: 10,
  base: -6,
  clouds: Object.freeze({ meters: 42, squash: 1.7, cover: 0.6, soft: 0.18, low: 0.55, high: 1.08, inset: 10, bright: 1.3, opacity: 0.95, fadeDeg: 25 }),
  city: Object.freeze({ windows: 0.35 }),
});

export const VISTAS = Object.freeze({
  meilun: Object.freeze({
    ranges: Object.freeze([
      range({ from: 184, to: 358, radius: 545, depth: 34, height: Object.freeze([0.11, 0.29]), crestMeters: 260, color: 0x24383a, haze: 0.3, seed: 3, clouds: true }),
      range({ from: 192, to: 350, radius: 470, depth: 40, height: Object.freeze([0.06, 0.16]), crestMeters: 150, color: 0x1d3322, haze: 0.14, seed: 11, clouds: false }),
      range({ from: 286, to: 336, radius: 390, depth: 34, height: Object.freeze([0.04, 0.075]), crestMeters: 70, color: 0x1a2f17, haze: 0.06, seed: 23, clouds: false }),
    ]),
    city: null,
  }),
  fengchia: Object.freeze({
    ranges: Object.freeze([
      range({ from: 40, to: 150, radius: 575, depth: 20, height: Object.freeze([0.025, 0.05]), crestMeters: 160, color: 0x6a7f78, haze: 0.72, seed: 5, clouds: false }),
    ]),
    city: Object.freeze({
      rings: Object.freeze([
        Object.freeze({ radius: 470, levels: Object.freeze([12, 28]), width: Object.freeze([16, 30]), depth: 16, gap: Object.freeze([6, 26]), haze: 0.32, seed: 7, color: 0x8f918e }),
        Object.freeze({ radius: 545, levels: Object.freeze([8, 22]), width: Object.freeze([20, 44]), depth: 18, gap: Object.freeze([2, 14]), haze: 0.46, seed: 19, color: 0x878b8b }),
      ]),
      levelHeight: 3.1,
      tones: Object.freeze([1, 0.9, 1.08, 0.84, 0.96]),
    }),
  }),
});
