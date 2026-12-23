// 出處：docs/技術規範.md 第 9 節第 25、29、30、32、60、79、80 條（操場周邊建築照實景照片；人文、電通、資電三棟搬到 campusHallLooks.js）。
import { CAMPUS_LEVELS } from "./campusMassConfig.js";
import { SCIENCE_NAME, SCIENCE_RING, SCIENCE_TAKES } from "./scienceHallConfig.js";
import { SCIENCE_MODELS } from "./scienceHallModels.js";

const look = (spec) => Object.freeze(spec);

const MEILUN_TEAL = 0x4fc4c4;
const SCIENCE_TONE = 0xebe4d0;

export const NAMED_LOOKS = Object.freeze({
  fengchia: Object.freeze([
    // 見 docs/技術規範.md 第 9 節第 183 條「第二輪」：立面全部由 scienceHallModels.js 畫，關掉畫上去的窗、窗框、陽台、冷氣。
    look({ name: SCIENCE_NAME, shop: false, windows: false, clutter: false, corridor: false, tone: SCIENCE_TONE, wall: "white_stucco_02", detail: Object.freeze({ balcony: 0, cooler: 0 }), models: SCIENCE_MODELS }),
    // 見 docs/技術規範.md 第 9 節第 198 條「立德中心」：東面由 venue/fieldYard.js 畫，關掉畫上去的窗與紅磚柱廊。
    look({ name: "天主教立德中心", tone: 0xf0efea, shop: false, windows: false, clutter: false, corridor: false, detail: Object.freeze({ balcony: 0, cooler: 0 }) }),
  ]),
  meilun: Object.freeze([
    look({
      at: Object.freeze([-118.3, 134.7]),
      within: 6,
      levels: 6,
      tone: 0xf3f2ee,
      bright: 1,
      lift: 2,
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

// 見 docs/技術規範.md 第 9 節第 183 條「第二輪」：佔原本那棟的位置（takes 認 OSM 外框第一點）。
export const NAMED_ADDITIONS = Object.freeze({
  fengchia: Object.freeze([Object.freeze({ name: SCIENCE_NAME, use: "university", levels: CAMPUS_LEVELS[SCIENCE_NAME], inPlace: true, takes: SCIENCE_TAKES, ring: SCIENCE_RING })]),
});
