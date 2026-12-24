import { hash } from "../city/planMath.js";
import { PALM_ROWS } from "./palmConfig.js";
import { QUALITY } from "../quality.js";

const EMPTY = Object.freeze({ coconut: Object.freeze([]), fan: Object.freeze([]) });

function rowSpots({ from, to, count, scale, style, spots }, jitter, salt) {
  if (spots) return spots;
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const [dx, dz] = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
  return Array.from({ length: count }, (_, index) => {
    const share = count > 1 ? index / (count - 1) : 0;
    const [along, across] = [(hash(salt + index, 11) - 0.5) * jitter, (hash(salt + index, 12) - 0.5) * jitter];
    const spot = [from[0] + (to[0] - from[0]) * share + dx * along - dz * across, from[1] + (to[1] - from[1]) * share + dz * along + dx * across, scale];
    return style ? [...spot, style] : spot;
  });
}

const SALTS = Object.freeze({ coconut: 300, fan: 700, row: 50 });

const keptRow = (row, jitter, salt) => (row.fullOnly && QUALITY.id === "low" ? [] : rowSpots(row, jitter, salt));

export function palmRowSpots(venueId) {
  const rows = PALM_ROWS[venueId];
  if (!rows) return EMPTY;
  const spots = (list, salt) => list.flatMap((row, index) => keptRow(row, rows.jitter, salt + index * SALTS.row));
  return { coconut: spots(rows.coconut, SALTS.coconut), fan: spots(rows.fan, SALTS.fan) };
}

export function palmRowOf(venueId, kind, index) {
  const row = PALM_ROWS[venueId]?.[kind]?.[index];
  return row ? keptRow(row, PALM_ROWS[venueId].jitter, SALTS[kind] + index * SALTS.row) : [];
}
