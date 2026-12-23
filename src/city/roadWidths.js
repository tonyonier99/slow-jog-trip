const SNAP = 0.5;
const near = (point, at) => Math.hypot(point[0] - at[0], point[1] - at[1]) < SNAP;

function widened(road, rules) {
  const rule = rules.find(({ start, next }) => near(road.line[0], start) && near(road.line[1], next));
  if (!rule) return [road];
  if (rule.skip) return [];
  return [{ ...road, ...(rule.width ? { width: rule.width } : {}), ...(rule.laneWidth ? { laneWidth: rule.laneWidth } : {}), ...(rule.line ? { line: rule.line } : {}) }];
}

export const withRoadWidths = (plan, rules) => (rules ? { ...plan, roads: plan.roads.flatMap((road) => widened(road, rules)) } : plan);
