import { REC_HALL } from "./recHallConfig.js";

// 見 docs/技術規範.md 第 9 節第 177 條「育樂館專屬建模」（座標換算與樹位；不可匯入三維零件，cities.js 載入時就要用）。
export function worldOf({ at, yaw }) {
  const [cos, sin] = [Math.cos(yaw), Math.sin(yaw)];
  return ([x, z]) => [at[0] + x * cos + z * sin, at[1] - x * sin + z * cos];
}

export function recHallTrees() {
  const world = worldOf(REC_HALL.spot);
  const beds = REC_HALL.bedTrees.map(({ s, t, ...spec }) => Object.freeze({ ...spec, at: Object.freeze(world([-t, s])) }));
  const { trees, kit, scales, dim } = REC_HALL.rings;
  return [...beds, ...trees.map(({ at }, index) => Object.freeze({ at, kit, scale: scales[index], dim }))];
}
