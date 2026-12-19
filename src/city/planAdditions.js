import { insideRing } from "./planMath.js";

// 見 docs/技術規範.md 第 9 節第 110 條：從 cityPlan.js 搬出來，讓 tools/build_venue_plan.mjs --map-only 畫小地圖時用同一支。
// 見 docs/技術規範.md 第 9 節第 90、93 條：設 over 的補充外框疊在原本的棟上、不取代任何一棟；設 inPlace 的補充外框佔被取代那棟的位置（後面各棟的序號與外觀不變），沒設照舊加在最後。
// 設 takes（一圈外框）的補充外框改用 takes 判斷取代哪一棟（第 107 條：新外框沒蓋到舊外框第一點時用）；沒設照舊用自己的外框。
// CITY.backdrops：地圖範圍外、取代遠景方塊的真建築（見 docs/技術規範.md 第 9 節第 91 條）；沒設定的地點照舊。
export function withAdditions(plan, additions) {
  const coverOf = ({ ring }) => additions.find((added) => !added.over && insideRing(ring[0][0], ring[0][1], added.takes ?? added.ring));
  const placed = plan.buildings.map((building) => ({ building, cover: coverOf(building) }));
  const kept = placed.reduce((list, { building, cover }) => (!cover ? [...list, building] : cover.inPlace && !list.includes(cover) ? [...list, cover] : list), []);
  return { ...plan, buildings: [...kept, ...additions.filter((added) => !added.inPlace || !kept.includes(added))] };
}

