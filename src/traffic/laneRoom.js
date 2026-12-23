import { ROOM } from "./trafficConfig.js";
import { rightOf } from "./routeMath.js";

const NONE = Object.freeze({ lo: 1, hi: -1 });

function rowOf(free, [x, z], [rx, rz], half, prefer) {
  const steps = Math.floor((half - ROOM.body) / ROOM.across);
  const open = Array.from({ length: steps * 2 + 1 }, (_, index) => free(x + rx * (index - steps) * ROOM.across, z + rz * (index - steps) * ROOM.across));
  const centre = steps + Math.round(prefer / ROOM.across);
  const start = open.reduce((best, ok, index) => (ok && (best < 0 || Math.abs(index - centre) < Math.abs(best - centre)) ? index : best), -1);
  if (start < 0) return NONE;
  let [low, high] = [start, start];
  while (open[low - 1]) low -= 1;
  while (open[high + 1]) high += 1;
  return { lo: (low - steps) * ROOM.across - ROOM.body, hi: (high - steps) * ROOM.across + ROOM.body };
}

export function roomOf(lane, free) {
  const { carriage } = lane.road.profile;
  const verge = Math.min(ROOM.verge, lane.road.profile.sidewalk);
  const prefer = lane.road.oneway ? 0 : carriage / 4;
  return lane.points.map((point, index) => rowOf(free, point, rightOf(lane.dirs[index]), carriage / 2 + verge, prefer));
}

const widthOf = ({ lo, hi }) => hi - lo;
export const narrowest = (rows) => rows.reduce((least, row) => Math.min(least, widthOf(row)), Infinity);
const withinRoad = ({ lo, hi }, half) => ({ lo: Math.max(lo, -half), hi: Math.min(hi, half) });

function measured(lane, wider) {
  const rows = wider.map((row) => withinRoad(row, lane.road.profile.carriage / 2));
  return Object.freeze({ rows, wider, width: narrowest(rows) });
}

export function createRoomBook(lanes, free) {
  const done = new Map();
  let queue = [];
  let partial = null;
  const step = (budget) => {
    const { lane, rows } = partial ?? { lane: lanes[queue[0]], rows: [] };
    queue = partial ? queue : queue.slice(1);
    const until = rows.length + budget;
    const added = roomOf({ ...lane, points: lane.points.slice(rows.length, until), dirs: lane.dirs.slice(rows.length, until) }, free);
    const all = [...rows, ...added];
    const whole = all.length === lane.points.length;
    if (whole) done.set(lane.id, measured(lane, all));
    partial = whole ? null : { lane, rows: all };
    return added.length;
  };
  return Object.freeze({
    of: (id) => done.get(id) ?? null,
    want(ids) {
      const waiting = new Set([...queue, ...(partial ? [partial.lane.id] : [])]);
      queue = [...queue, ...ids.filter((id) => !done.has(id) && !waiting.has(id))];
    },
    advance(budget) {
      for (let left = budget; left > 0 && (partial || queue.length > 0); ) left -= step(left);
    },
    idle: () => queue.length === 0 && !partial,
  });
}
