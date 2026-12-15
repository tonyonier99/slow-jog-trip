// 出處：docs/技術規範.md 第 9 節（操場周邊建築照實景照片）。
const look = (spec) => Object.freeze(spec);

const FENGCHIA_BRICK = 0x9b4b3b;
const FENGCHIA_TEAL = 0x2f9c8c;
const FENGCHIA_WHITE = 0xe6e5df;
const FENGCHIA_MAROON = 0x7a3a30;

export const NAMED_LOOKS = Object.freeze({
  fengchia: Object.freeze([
    look({ name: "人文社會館", tone: FENGCHIA_WHITE, window: Object.freeze({ wide: 0.86, tall: 0.5 }), spandrels: Object.freeze({ storeys: Object.freeze([0, 1, 2]), color: FENGCHIA_BRICK, share: 0.32, out: 0.06 }) }),
    look({ name: "電子通訊館", tone: FENGCHIA_WHITE, window: Object.freeze({ wide: 0.86, tall: 0.5 }), spandrels: Object.freeze({ storeys: Object.freeze([0, 1]), color: FENGCHIA_BRICK, share: 0.32, out: 0.06 }) }),
    look({ name: "資訊電機館", levels: 8, tone: 0xdcdcd7, window: Object.freeze({ wide: 0.92, tall: 0.46 }) }),
    look({
      name: "理學大樓",
      tone: 0xebeae4,
      wall: "white_stucco_02",
      corridor: true,
      corridorFacing: true,
      panels: Object.freeze({ color: FENGCHIA_TEAL, low: 0.28, high: 0.78, out: 0.04, every: 3.2, share: 0.55 }),
      spandrels: Object.freeze({ storeys: Object.freeze([0, 1, 2, 3, 4, 5]), color: FENGCHIA_MAROON, share: 0.26, out: 0.08, away: true }),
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
      corridor: true,
      roofBands: Object.freeze([Object.freeze({ color: 0x45bfa8, height: 1.15 })]),
      pilasters: Object.freeze({ every: 4.2, width: 0.4, out: 0.45, deepFacing: 1.75, above: 0.45, color: 0xf6f5f1 }),
      roofTower: Object.freeze({ size: Object.freeze([4.5, 7, 4.5]), along: 0.42, color: 0xf0efea, mast: Object.freeze({ width: 0.12, height: 4.5, color: 0x9a9c9e }) }),
      fascia: Object.freeze({ color: 0x45bfa8, share: 0.3, low: 2.9, high: 3.6, out: 1.2 }),
      stair: Object.freeze({ color: 0xc23a5c, cap: 0xf3f2ee, width: 3.2, depth: 3.6, rise: 3.6 }),
    }),
  ]),
});
