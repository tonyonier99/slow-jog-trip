// 規則見 docs/技術規範.md 第 9 節第 59 條（檳榔、香蕉的外形；葉片圖見 palmFrondConfig.js）。

export const FARM_PALMS = Object.freeze({
  range: 90,
  kinds: Object.freeze({
    areca: Object.freeze({
      card: "frond",
      seeds: Object.freeze([3]),
      stem: Object.freeze({ height: 9, base: 0.12, top: 0.09, lean: 0.35, sides: 5, rings: 6, color: 0xb8b8ae, scar: 0.82, uvV: 0.02 }),
      crown: Object.freeze({ fronds: 8, length: Object.freeze([2.4, 3.0]), elevationDeg: Object.freeze([62, -12]), droop: 0.42, hang: 0.45, segments: 4, jitter: 0.12 }),
    }),
    banana: Object.freeze({
      card: "banana",
      seeds: Object.freeze([5]),
      stem: Object.freeze({ height: 2.1, base: 0.15, top: 0.1, lean: 0.05, sides: 6, rings: 3, color: 0x9aa070, scar: 0.9, uvV: 0.015 }),
      crown: Object.freeze({ fronds: 8, length: Object.freeze([1.9, 2.5]), elevationDeg: Object.freeze([68, 5]), droop: 0.38, hang: 0.12, segments: 4, jitter: 0.16 }),
    }),
  }),
});
