// 規則見 docs/技術規範.md 第 9 節第 220 條「椰子樹腳的草」（H05、H13、D09～D14：沒有框，路緣旁一塊塊長條草地，邊緣參差、外圍露土；尺寸推測）。
export const GRASS_PATCH = Object.freeze({
  // half 沿路、wide 橫向（公尺，含參差的邊）。
  plaza: Object.freeze({ half: 2.0, wide: 0.85, lift: 0.07 }),
  road: Object.freeze({ half: 1.7, wide: 0.8, lift: 0.07 }),
  grass: Object.freeze({ texture: "grass_004", tint: 0x8a9c56, meters: 1.3, roughness: 0.95 }),
  soil: 0x6d5a45,
  broad: 0.45,
  fine: 0.09,
  ragged: 0.42,
  soilBand: 0.16,
  soft: 0.03,
  patchy: Object.freeze([0.62, 0.8]),
});
