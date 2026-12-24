import { MINWU_PORCH_NEAR } from "../venue/minwuStreetConfig.js";
import { CAMPUS_LEVELS } from "./campusMassConfig.js";
import { SCIENCE_NAME, SCIENCE_RING, SCIENCE_TAKES } from "./scienceHallConfig.js";
import { SCIENCE_MODELS } from "./scienceHallModels.js";

const look = (spec) => Object.freeze(spec);

const MEILUN_TEAL = 0x5cd6d4;
const SCIENCE_TONE = 0xebe4d0;

export const NAMED_LOOKS = Object.freeze({
  fengchia: Object.freeze([
    look({ name: SCIENCE_NAME, shop: false, windows: false, clutter: false, corridor: false, tone: SCIENCE_TONE, wall: "white_stucco_02", detail: Object.freeze({ balcony: 0, cooler: 0 }), models: SCIENCE_MODELS }),
    look({ name: "天主教立德中心", tone: 0xf0efea, shop: false, windows: false, clutter: false, corridor: false, detail: Object.freeze({ balcony: 0, cooler: 0 }) }),
  ]),
  meilun: Object.freeze([
    look({
      at: Object.freeze([-118.3, 134.7]),
      within: 6,
      levels: 5,
      detail: Object.freeze({ balcony: 0 }),
      tone: 0xf3f2ee,
      bright: 1,
      lift: 2,
      wall: "white_stucco_02",
      roofBands: Object.freeze([Object.freeze({ color: MEILUN_TEAL, height: 1.15 })]),
      sawtooth: Object.freeze({
        minEdge: 25, every: 4.1, gap: 0.35, from: 2, front: Object.freeze([1.75, 0.7]), slab: 0.2, rail: 1.05, wall: 0.12, color: 0xf4f3ef,
        parapet: Object.freeze({ color: MEILUN_TEAL, height: 1.2, out: 0.15 }),
        band: Object.freeze({ low: 2.55, high: 2.8, out: 0.05, color: 0x6e5038 }),
        grille: Object.freeze({ from: 0.5, t: 0.3, height: 1.35, bar: 0.035, every: 0.22, color: 0x1c1d1e }),
        drip: Object.freeze({ width: 0.4, stain: 0.8, range: Object.freeze([0.15, 0.85]), lift: 0.006 }),
      }),
      roofTower: Object.freeze({ size: Object.freeze([4.5, 7, 4.5]), along: 0.42, color: 0xf0efea, mast: Object.freeze({ width: 0.12, height: 4.5, color: 0x9a9c9e }) }),
      fascia: Object.freeze({ color: MEILUN_TEAL, share: 0.3, low: 2.7, high: 4.4, out: 1.2 }),
      stair: Object.freeze({ color: 0xbf3a78, cap: 0xf3f2ee, width: 3.2, depth: 3.6, rise: 3.6 }),
      porch: Object.freeze({
        color: MEILUN_TEAL, post: 0xf2f1ec, along: 0.5, width: 8.3, depth: 13.5, low: 3.5, high: 4.4, postSize: 1.2, postInset: 0.6, near: MINWU_PORCH_NEAR,
        soffit: Object.freeze({ height: 0.35, inset: 0.25, color: 0xf3f3ef }),
        sign: Object.freeze({ share: 0.62, low: 0.2, high: 0.8, proud: 0.06, color: 0x49bcc4 }),
        plinth: Object.freeze({ height: 0.45, out: 0.5, color: 0xeeeeea }),
      }),
    }),
  ]),
});

export const NAMED_ADDITIONS = Object.freeze({
  fengchia: Object.freeze([Object.freeze({ name: SCIENCE_NAME, use: "university", levels: CAMPUS_LEVELS[SCIENCE_NAME], inPlace: true, takes: SCIENCE_TAKES, ring: SCIENCE_RING })]),
});
