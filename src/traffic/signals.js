import { closestOnSegment } from "../city/planMath.js";
import { SIGNALS, TIMING } from "./signalConfig.js";
import { rightOf } from "./routeMath.js";

const REST = TIMING.yellow + TIMING.clear;
export const CYCLE = TIMING.green[0] + TIMING.green[1] + REST * 2;
const gap = ([ax, az], [bx, bz]) => Math.hypot(ax - bx, az - bz);

export function colorAt({ offset }, phase, time) {
  const start = phase === 0 ? 0 : TIMING.green[0] + REST;
  const since = (((time + offset - start) % CYCLE) + CYCLE) % CYCLE;
  if (since < TIMING.green[phase]) return "green";
  return since < TIMING.green[phase] + TIMING.yellow ? "yellow" : "red";
}

export const phaseOf = ({ axis }, [dx, dz]) => (Math.abs(axis[0] * dx + axis[1] * dz) > SIGNALS.aligned ? 0 : 1);

function arrivalsOf(lanes) {
  const nodes = new Map();
  lanes.forEach((lane) => nodes.set(lane.to, [...(nodes.get(lane.to) ?? []), lane]));
  return [...nodes].map(([node, arriving]) => ({ node, arriving })).filter(({ arriving }) => arriving.length > 1);
}

function nearest(nodes, point) {
  const ranked = nodes.map((item) => ({ item, away: Math.min(...item.arriving.map(({ points }) => gap(points.at(-1), point))) }));
  const best = ranked.reduce((least, one) => (least === null || one.away < least.away ? one : least), null);
  return best && best.away < SIGNALS.near ? best.item : null;
}

function controllerOf({ node, arriving }, index) {
  const [main] = [...arriving].sort((a, b) => SIGNALS.rank[b.road.class] - SIGNALS.rank[a.road.class] || b.road.profile.carriage - a.road.profile.carriage || a.id - b.id);
  const ends = arriving.map(({ points }) => points.at(-1));
  return Object.freeze({ node, axis: main.dirs.at(-1), offset: (index * TIMING.stagger) % CYCLE, at: [0, 1].map((axis) => ends.reduce((sum, end) => sum + end[axis], 0) / ends.length) });
}

function crossingAt([ax, az], [bx, bz], { from, to }) {
  const [ux, uz, vx, vz] = [bx - ax, bz - az, to[0] - from[0], to[1] - from[1]];
  const cross = ux * vz - uz * vx;
  if (Math.abs(cross) < 1e-6) return null;
  const share = ((from[0] - ax) * vz - (from[1] - az) * vx) / cross;
  const along = ((from[0] - ax) * uz - (from[1] - az) * ux) / cross;
  return share >= 0 && share <= 1 && along >= 0 && along <= 1 ? share : null;
}

function stopOf(lane, marks) {
  const step = lane.length / (lane.points.length - 1);
  const side = lane.road.oneway ? 0 : lane.road.profile.carriage / 4;
  const track = lane.points.map(([x, z], index) => rightOf(lane.dirs[index]).map((value, axis) => [x, z][axis] + value * side));
  const first = Math.max(0, Math.floor((lane.length - SIGNALS.back) / step));
  const hits = track.slice(first, -1).flatMap((from, index) => marks.flatMap((mark) => {
    const share = crossingAt(from, track[first + index + 1], mark);
    return share === null ? [] : [(first + index + share) * step - mark.before];
  }));
  return Math.max(0, Math.min(lane.length, ...hits));
}

function midStop({ road, at }, lanes) {
  const spots = lanes.filter((lane) => lane.road.name === road).flatMap((lane) => lane.points.slice(1).map((to, index) => {
    const near = closestOnSegment(...at, lane.points[index], to);
    return { lane, away: gap(near, at), s: (index * lane.length) / (lane.points.length - 1) + gap(lane.points[index], near) };
  }));
  return spots.reduce((best, spot) => (spot.away < best.away ? spot : best));
}

export function marksOf(paint, points, { reach, before }) {
  const painted = paint.filter(({ kind, width, tone }) => kind === "zebra" || (kind === "line" && width === 0.4 && !tone)).map(({ kind, from, to, width }) => ({ from, to, before: kind === "zebra" ? width / 2 + before : 0 }));
  return [...painted, ...points.map(({ at: [x, z], dir: [dx, dz], length }) => ({ from: [x - dz * reach, z + dx * reach], to: [x + dz * reach, z - dx * reach], before: length / 2 + before }))];
}

export function signalPlan({ lanes }, { points, marks = [], extra = {} }) {
  const nodes = arrivalsOf(lanes);
  const wanted = [...points, ...(extra.points ?? [])].map((point) => nearest(nodes, point)).filter(Boolean);
  const lights = [...new Set(wanted)].map(controllerOf);
  const gates = new Map(lights.flatMap((light) => lanes.filter(({ to }) => to === light.node).map((lane) => [lane.id, Object.freeze({ light, phase: phaseOf(light, lane.dirs.at(-1)), back: lane.length - stopOf(lane, marks) })])));
  const closest = (at) => lights.reduce((best, light) => (best === null || gap(light.at, at) < gap(best.at, at) ? light : best), null);
  const mid = (extra.stops ?? []).map((stop) => ({ ...midStop(stop, lanes), light: closest(stop.follows) }));
  const stops = new Map(mid.map(({ lane, s, light }) => [lane.id, [Object.freeze({ light, phase: phaseOf(light, lane.dirs.at(-1)), at: s })]]));
  return Object.freeze({ lights, closest, gateOf: (id) => gates.get(id) ?? null, stopsOf: (id) => stops.get(id) ?? [] });
}

export const NO_SIGNALS = Object.freeze({ lights: Object.freeze([]), closest: () => null, gateOf: () => null, stopsOf: () => [] });
