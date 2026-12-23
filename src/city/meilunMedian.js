// 見 docs/技術規範.md 第 9 節第 163 條「民權路分隔島改窄」（更正第 134 條）。
import { NORTH_ROAD_MOVES } from "../venue/meilunStreetside.js";

const point = (x, z) => Object.freeze([x, z]);

const CORE_HALF = 0.3;
const FADE = 0.3;

const NODE_SHIFTS = Object.freeze([
  // 圖邊三個端點往北接，見 docs/技術規範.md 第 9 節第 214 條「第二輪：花中北側」。
  ...NORTH_ROAD_MOVES,
  Object.freeze({ at: point(85.5, -278.5), by: point(2.768, 2.143) }),
  Object.freeze({ at: point(54.5, -238.5), by: point(2.76, 2.152) }),
  Object.freeze({ at: point(-47.5, -108.4), by: point(2.757, 2.157) }),
  Object.freeze({ at: point(-98.8, -42.7), by: point(2.795, 2.107) }),
  Object.freeze({ at: point(-141, 15.3), by: point(2.83, 2.059) }),
]);

const squareAt = ([x, z]) => Object.freeze([point(x - CORE_HALF, z - CORE_HALF), point(x + CORE_HALF, z - CORE_HALF), point(x + CORE_HALF, z + CORE_HALF), point(x - CORE_HALF, z + CORE_HALF)]);

export const MEDIAN_ROAD_MOVES = Object.freeze(NODE_SHIFTS.map(({ at, by }) => Object.freeze({ by, fade: FADE, cores: Object.freeze([squareAt(at)]) })));
