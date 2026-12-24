import { ACTIVE_CITY, CROSSWALK } from "../city/cityConfig.js";
import { STREET_PAINT } from "../venue/streetPaintConfig.js";
import { SIGNALS } from "./signalConfig.js";
import { marksOf, signalPlan } from "./signals.js";

export function citySignals(net, plan, probe) {
  const spots = (kind) => plan.points.filter((point) => point.kind === kind).map(({ at }) => at);
  const crossings = spots("crossing").flatMap((at) => {
    const road = probe.drivableRoadAt(...at);
    return road ? [{ at, dir: road.dir, length: CROSSWALK.length }] : [];
  });
  return signalPlan(net, { points: spots("traffic_signals"), marks: marksOf(STREET_PAINT[ACTIVE_CITY] ?? [], crossings, SIGNALS.crossing), extra: SIGNALS.extra[ACTIVE_CITY] });
}
