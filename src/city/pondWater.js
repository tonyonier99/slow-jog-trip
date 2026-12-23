import { CITY } from "./cityConfig.js";
import { pondRingsOf } from "./pondConfig.js";

const closed = (ring) => [...ring, ring[0]];

export function withPondWater(plan) {
  if (!CITY.pondWater) return plan;
  const soft = CITY.pondWater.soft ?? [];
  const ponds = pondRingsOf(CITY.venue).map((ring, index) => ({ kind: "water", name: `${CITY.pondWater.name}${index + 1}`, ring: closed(ring), ...(soft.includes(index) ? { soft: true } : {}) }));
  return { ...plan, areas: [...plan.areas, ...ponds] };
}
