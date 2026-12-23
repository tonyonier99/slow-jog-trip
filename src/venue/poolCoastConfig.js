// 見 docs/技術規範.md 第 9 節第 171 條「第三輪：游泳館臨海岸路面」（棚簷高由 H13 反推約 6.3～7.8 公尺，其餘推測）。
export const POOL_COAST = Object.freeze({
  front: 14,
  eave: 6.2,
  rise: 2.6,
  out: 0.9,
  roof: "poolGreen",
  film: Object.freeze({ height: 1.6, every: 1.45, material: "poolFilm" }),
  trim: Object.freeze({ rib: 0.07, bar: 0.22, material: "poolGreen" }),
  wall: Object.freeze({ height: 2.3, thick: 0.2, set: 0.6, material: "stoneBeige" }),
  back: Object.freeze({ set: 5.2, material: "poolDark" }),
  column: Object.freeze({ every: 5.8, width: 0.22, material: "poolDark" }),
  net: Object.freeze({ levels: Object.freeze([3.2, 4.2, 5.2]), thick: 0.035, material: "pipeGrey" }),
});
