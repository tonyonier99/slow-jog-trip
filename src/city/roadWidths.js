const SNAP = 0.5;
const near = (point, at) => Math.hypot(point[0] - at[0], point[1] - at[1]) < SNAP;

function widened(road, rules) {
  const rule = rules.find(({ start, next }) => near(road.line[0], start) && near(road.line[1], next));
  if (!rule) return [road];
  if (rule.skip) return [];
  return [{ ...road, ...(rule.oneway ? { oneway: true, lanes: rule.lanes } : {}), ...(rule.width ? { width: rule.width } : {}), ...(rule.laneWidth ? { laneWidth: rule.laneWidth } : {}), ...(rule.travel ? { travel: rule.travel } : {}), ...(rule.line ? { line: rule.line } : {}), ...(rule.noPaint ? { noPaint: true } : {}), ...(rule.laneShift ? { laneShift: rule.laneShift } : {}) }];
}

export const withRoadWidths = (plan, rules) => (rules ? { ...plan, roads: plan.roads.flatMap((road) => widened(road, rules)) } : plan);
