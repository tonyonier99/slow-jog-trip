// 見 docs/技術規範.md 第 9 節第 81 條（roadWidths：指定幾條路的寬度，中心線不動；沒設定的地點原樣）、第 163 條「193 縣道車道寬」、第 169 條「小地圖」、第 187 條「樓前車道」（rule.line：整條中心線換成這幾點，沒設照舊）、第 199 條「步道取捨」（rule.skip：這條路不畫，沒設照舊）。
const SNAP = 0.5;
const near = (point, at) => Math.hypot(point[0] - at[0], point[1] - at[1]) < SNAP;

function widened(road, rules) {
  const rule = rules.find(({ start, next }) => near(road.line[0], start) && near(road.line[1], next));
  if (!rule) return [road];
  if (rule.skip) return [];
  return [{ ...road, ...(rule.width ? { width: rule.width } : {}), ...(rule.laneWidth ? { laneWidth: rule.laneWidth } : {}), ...(rule.line ? { line: rule.line } : {}) }];
}

export const withRoadWidths = (plan, rules) => (rules ? { ...plan, roads: plan.roads.flatMap((road) => widened(road, rules)) } : plan);
