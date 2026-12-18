import { CITY } from "./cityConfig.js";
import { pondRingsOf } from "./pondConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 74 條。
const closed = (ring) => [...ring, ring[0]];

export function withPondWater(plan) {
  if (!CITY.pondWater) return plan;
  const ponds = pondRingsOf(CITY.venue).map((ring, index) => ({ kind: "water", name: `${CITY.pondWater.name}${index + 1}`, ring: closed(ring) }));
  return { ...plan, areas: [...plan.areas, ...ponds] };
}
