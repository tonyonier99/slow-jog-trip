import { hash } from "../city/planMath.js";
import { PALM_ROWS } from "./palmConfig.js";
import { QUALITY } from "../quality.js";

// 規則見 docs/技術規範.md 第 9 節第 57 條。
const EMPTY = Object.freeze({ coconut: Object.freeze([]), fan: Object.freeze([]) });

function rowSpots({ from, to, count, scale }, jitter, salt) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const [dx, dz] = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
  return Array.from({ length: count }, (_, index) => {
    const share = count > 1 ? index / (count - 1) : 0;
    const [along, across] = [(hash(salt + index, 11) - 0.5) * jitter, (hash(salt + index, 12) - 0.5) * jitter];
    return [from[0] + (to[0] - from[0]) * share + dx * along - dz * across, from[1] + (to[1] - from[1]) * share + dz * along + dx * across, scale];
  });
}

export function palmRowSpots(venueId) {
  const rows = PALM_ROWS[venueId];
  if (!rows) return EMPTY;
  const spots = (list, salt) => list.flatMap((row, index) => (row.fullOnly && QUALITY.id === "low" ? [] : rowSpots(row, rows.jitter, salt + index * 50)));
  return { coconut: spots(rows.coconut, 300), fan: spots(rows.fan, 700) };
}
