import { KINDS, NET, ROOM } from "./trafficConfig.js";
import { clamp, rightOf } from "./routeMath.js";

const EDGE = 0.65;

function baseShift({ road }, kind, inner) {
  const { carriage, lanes, travel } = road.profile;
  const most = carriage / 2 - EDGE;
  const { side } = KINDS[kind];
  if (road.laneShift) return road.laneShift[kind] ?? road.laneShift.car;
  if (road.oneway) return kind === "bike" ? most : Math.min(most, side);
  const perSide = Math.max(1, Math.floor(lanes / 2));
  const width = carriage / 2 / perSide;
  const slot = perSide > 1 && kind === "car" && inner ? 0 : perSide - 1;
  if (kind === "bike") return most;
  return Math.min(kind === "car" ? Infinity : most, (travel ?? width * (slot + 0.5)) + side);
}

function offLine({ road }, kind, wide, shift) {
  if (kind !== "car" || road.oneway || road.profile.travel) return shift;
  return Math.min(shift, Math.max(wide + ROOM.beside, road.profile.carriage / 2 - ROOM.line - wide));
}

const spread = (rows, reach, pick) => rows.map((_, index) => rows.slice(Math.max(0, index - reach), index + reach + 1).reduce((best, row) => pick(best, row)));

const smoothed = (values, reach) => values.map((_, index) => {
  const near = values.slice(Math.max(0, index - reach), index + reach + 1);
  return near.reduce((sum, value) => sum + value, 0) / near.length;
});

export function laneTrack(lane, room, { kind, wide, inner = false, jitter = 0 }) {
  const lows = spread(room.rows.map(({ lo }) => lo), ROOM.ahead, Math.max);
  const highs = spread(room.rows.map(({ hi }) => hi), ROOM.ahead, Math.min);
  const pad = wide + ROOM.kerb;
  const wanted = offLine(lane, kind, wide, baseShift(lane, kind, inner) + jitter);
  const fit = (value, low, high) => (low > high ? (low + high) / 2 : clamp(value, low, high));
  const line = smoothed(lows.map((low, index) => fit(wanted, low + pad, highs[index] - pad)), ROOM.smooth);
  return line.map((shift, index) => {
    const { lo, hi } = room.rows[index];
    const wider = room.wider[index];
    return { shift: fit(shift, lo + pad, hi - pad), lo: Math.min(shift, lo + pad), hi: Math.max(shift, hi - pad), left: Math.min(shift, wider.lo + pad), right: Math.max(shift, wider.hi - pad) };
  });
}

export function squeezes(lane, room, twinRoom, wide) {
  if (!twinRoom) return [];
  const own = laneTrack(lane, room, { kind: "car", wide });
  const other = laneTrack(lane, twinRoom, { kind: "car", wide }).reverse();
  const sums = own.map(({ shift }, index) => shift + other[index].shift);
  const zones = [];
  sums.forEach((sum, index) => {
    if (sum >= wide * 2 + ROOM.squeeze) return;
    const hard = sum < wide + ROOM.hard;
    const at = index * (lane.length / (lane.points.length - 1));
    const last = zones.at(-1);
    if (last && at - last.to <= ROOM.before * 2 + NET.step) zones[zones.length - 1] = { ...last, to: at, hard: last.hard || hard };
    else zones.push({ from: at, to: at, hard });
  });
  return zones.map(({ from, to, hard }) => ({ hard, from: Math.max(0, from - ROOM.before), to: Math.min(lane.length, to + ROOM.before) }));
}

export const placedAt = (lane, index, shift) => {
  const [rx, rz] = rightOf(lane.dirs[index]);
  return [lane.points[index][0] + rx * shift, lane.points[index][1] + rz * shift];
};
