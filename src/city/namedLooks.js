// 出處：docs/技術規範.md 第 9 節第 25、29、30、32、60 條（操場周邊建築照實景照片）。
import { ELEC_MODELS } from "./campusModelConfig.js";
const look = (spec) => Object.freeze(spec);

const FENGCHIA_BRICK = 0x9b4b3b;
const FENGCHIA_TEAL = 0x2f9c8c;
const FENGCHIA_WHITE = 0xe6e5df;
const FENGCHIA_MAROON = 0x7a3a30;
const FENGCHIA_STRIPED = 0xb87260;
const FENGCHIA_CREAM_LINE = 0xe0d2bd;
const MEILUN_TEAL = 0x4fc4c4;

export const NAMED_LOOKS = Object.freeze({
  fengchia: Object.freeze([
    look({ name: "人文社會館", shop: false, tone: FENGCHIA_WHITE, window: Object.freeze({ wide: 0.86, tall: 0.5 }), spandrels: Object.freeze({ storeys: Object.freeze([0, 1, 2]), color: FENGCHIA_BRICK, share: 0.32, out: 0.06 }) }),
    look({ name: "電子通訊館", shop: false, tone: FENGCHIA_STRIPED, window: Object.freeze({ wide: 0.62, tall: 0.5 }), spandrels: Object.freeze({ storeys: Object.freeze([0, 1, 2, 3, 4, 5]), color: FENGCHIA_CREAM_LINE, share: 0.08, out: 0.03 }), models: ELEC_MODELS }),
    look({ name: "資訊電機館", shop: false, levels: 8, tone: 0xdcdcd7, window: Object.freeze({ wide: 0.92, tall: 0.46 }) }),
    look({
      name: "理學大樓",
      shop: false,
      levels: 5,
      tone: 0xebe4d0,
      wall: "white_stucco_02",
      corridor: true,
      corridorAt: Object.freeze([-119, -17.2]),
      railSlots: Object.freeze({ color: FENGCHIA_TEAL, every: 0.95, width: 0.55, low: 0.5, high: 0.72, proud: 0.015 }),
      panels: Object.freeze({ color: FENGCHIA_TEAL, low: 0.28, high: 0.78, out: 0.04, every: 3.2, share: 0.55 }),
      spandrels: Object.freeze({ storeys: Object.freeze([0, 1, 2, 3, 4, 5]), color: FENGCHIA_MAROON, share: 0.15, out: 0.08, away: true }),
      stairCore: Object.freeze({ at: Object.freeze([-101.5, -17.5]), color: 0x8f918d, width: 5.4, back: 4.2, out: 2.1, above: 1.4, beyond: 0.35, opening: Object.freeze({ color: 0x25292c, size: Object.freeze([0.8, 1.1]), at: 0.3, across: 0.7, sill: 1.6, proud: 0.03 }) }),
      eave: Object.freeze({ out: 0.9, thick: 0.28, color: 0xe9e8e2 }),
      posts: Object.freeze({ every: 7.2, size: 0.38, color: 0xeeede8 }),
      drips: Object.freeze({ every: 2.6, width: 0.55, length: 1.2, stain: 0.64, spread: Object.freeze([0.5, 1.5]), lift: 0.006 }),
    }),
    look({ name: "天主教立德中心", levels: 1, tone: 0xf0efea, colonnade: Object.freeze({ infill: FENGCHIA_BRICK, column: 0xf2f1ec, height: 2.9, every: 4.2, width: 0.5, out: 0.25, sill: 0.9 }) }),
  ]),
  meilun: Object.freeze([
    look({
      at: Object.freeze([-118.3, 134.7]),
      within: 6,
      levels: 6,
      tone: 0xf3f2ee,
      wall: "white_stucco_02",
      roofBands: Object.freeze([Object.freeze({ color: MEILUN_TEAL, height: 1.15 })]),
      sawtooth: Object.freeze({
        minEdge: 25, every: 4.1, gap: 0.35, from: 1, front: Object.freeze([0.7, 1.75]), slab: 0.2, rail: 1.05, wall: 0.12, color: 0xf4f3ef,
        parapet: Object.freeze({ color: MEILUN_TEAL, height: 1.2, out: 0.15 }),
        band: Object.freeze({ low: 2.55, high: 2.8, out: 0.05, color: 0x6e5038 }),
        grille: Object.freeze({ from: 0.5, t: 0.3, height: 1.35, bar: 0.035, every: 0.22, color: 0x1c1d1e }),
        drip: Object.freeze({ width: 0.4, stain: 0.8, range: Object.freeze([0.15, 0.85]), lift: 0.006 }),
      }),
      pilasters: Object.freeze({ every: 4.1, width: 0.3, out: 1.85, above: 0.1, color: 0xf6f5f1 }),
      roofTower: Object.freeze({ size: Object.freeze([4.5, 7, 4.5]), along: 0.42, color: 0xf0efea, mast: Object.freeze({ width: 0.12, height: 4.5, color: 0x9a9c9e }) }),
      fascia: Object.freeze({ color: MEILUN_TEAL, share: 0.3, low: 2.7, high: 4.4, out: 1.2 }),
      stair: Object.freeze({ color: 0xbf3a78, cap: 0xf3f2ee, width: 3.2, depth: 3.6, rise: 3.6 }),
      porch: Object.freeze({
        color: MEILUN_TEAL, post: 0xf2f1ec, along: 0.5, width: 10, depth: 7.5, low: 3.4, high: 4.9, postSize: 1.2, postInset: 0.6, near: Object.freeze([-112, 103]),
        soffit: Object.freeze({ height: 0.35, inset: 0.25, color: 0xf3f3ef }),
        sign: Object.freeze({ share: 0.62, low: 0.2, high: 0.8, proud: 0.06, color: 0xe6f7f5 }),
        plinth: Object.freeze({ height: 0.45, out: 0.5, color: 0xeeeeea }),
      }),
    }),
  ]),
});
