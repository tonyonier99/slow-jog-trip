import { KINDS, NET, ROAD_CLASSES } from "./trafficConfig.js";
import { directions, mix, turnCurve } from "./routeMath.js";
import { laneTrack, placedAt } from "./laneLine.js";

const TURN_ROOM = 1.4;
const TURN_WIDE = 2.3;

function bendLimit(points, dirs, index, grip) {
  const [a, b] = [dirs[Math.max(0, index - 1)], dirs[Math.min(points.length - 1, index + 1)]];
  const [from, to] = [points[Math.max(0, index - 1)], points[Math.min(points.length - 1, index + 1)]];
  const turned = Math.abs(Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]));
  const span = Math.hypot(to[0] - from[0], to[1] - from[1]);
  return turned < 0.02 ? Infinity : Math.sqrt((grip * span) / turned);
}

function stamped(points, start, extra, grip) {
  const dirs = directions(points);
  let s = start;
  return points.map(([x, z], index) => {
    if (index > 0) s += Math.hypot(x - points[index - 1][0], z - points[index - 1][1]);
    return { x, z, dx: dirs[index][0], dz: dirs[index][1], s, limit: bendLimit(points, dirs, index, grip), ...extra(index) };
  });
}

function lanePoints(lane, room, rider, start, fromIndex = 0) {
  const track = laneTrack(lane, room, rider);
  const [slow, fast] = ROAD_CLASSES[lane.road.class].speed;
  const cruise = Math.min(KINDS[rider.kind].top, mix(slow, fast, rider.haste));
  const line = track.map(({ shift }, index) => placedAt(lane, index, shift)).slice(fromIndex);
  const extra = (index) => {
    const { shift, lo, hi, left, right } = track[index + fromIndex];
    return { lo: lo - shift, hi: hi - shift, left: left - shift, right: right - shift, shift, lane: lane.id, cruise };
  };
  return stamped(line, start, extra, KINDS[rider.kind].turnGrip);
}

const stopGates = (lane, stops, start, offset) => stops.map(({ at, light, phase }) => ({ key: `s${lane.id}`, from: start + at - offset, to: start + at - offset, signal: { light, phase, back: 0 }, stop: true }));

const zoneGates = (lane, zones, start, offset, light) => zones.map(({ from, to, hard }, index) => ({ hard, key: `z${lane.link}:${lane.twin !== null && lane.twin < lane.id ? zones.length - 1 - index : index}`, from: start + from - offset, to: start + to - offset, way: lane.id, end: light && { ...light, at: start + lane.length - offset - light.back } }));
const laneGates = (lane, zones, { stops, end }, start, offset) => [...zoneGates(lane, zones, start, offset, end), ...stopGates(lane, stops, start, offset)];

export function routeOn(lane, room, zones, rider, index, lit) {
  const points = lanePoints(lane, room, rider, 0, index);
  const offset = (index * lane.length) / (lane.points.length - 1);
  return { points, gates: laneGates(lane, zones, lit, 0, offset).filter(({ to }) => to > 0), lane: lane.id };
}

export function extended(route, lane, { room, zones, lit, signal }, rider, node) {
  const tail = route.points.at(-1);
  const ahead = lanePoints(lane, room, rider, 0);
  const [first] = ahead;
  const curve = turnCurve([tail.x, tail.z], [tail.dx, tail.dz], [first.x, first.z], [first.dx, first.dz], { bend: NET.bend, step: NET.turnStep, uTurn: NET.uTurn });
  const turn = stamped(curve, tail.s, () => ({ lo: -TURN_ROOM, hi: TURN_ROOM, left: -TURN_WIDE, right: TURN_WIDE, shift: tail.shift, lane: null, cruise: Math.min(tail.cruise, first.cruise) }), KINDS[rider.kind].turnGrip).slice(1, -1);
  const start = (turn.at(-1) ?? tail).s + Math.hypot(first.x - (turn.at(-1) ?? tail).x, first.z - (turn.at(-1) ?? tail).z);
  const next = ahead.map((point) => ({ ...point, s: point.s + start }));
  const gate = { key: `n${node}`, out: route.lane, into: lane.id, from: tail.s, to: start, curve: curve.filter((_, index) => index % 2 === 0 || index === curve.length - 1), turn: Math.atan2(tail.dx * first.dz - tail.dz * first.dx, tail.dx * first.dx + tail.dz * first.dz), signal };
  return { points: [...route.points, ...turn, ...next], gates: [...route.gates, gate, ...laneGates(lane, zones, lit, start, 0)], lane: lane.id };
}

export function cutBefore(route, gate) {
  return { points: route.points.filter(({ s }) => s <= gate.from), gates: route.gates.filter(({ to }) => to <= gate.from), lane: gate.out };
}

export const endOf = (route) => route.points.at(-1).s;

export function trimmed(route, before) {
  const keep = route.points.findIndex(({ s }) => s >= before);
  if (keep < 24) return route;
  return { ...route, points: route.points.slice(keep), gates: route.gates.filter(({ to }) => to > before) };
}

export function indexAt(route, s) {
  const { points } = route;
  let [low, high] = [0, points.length - 1];
  while (high - low > 1) {
    const middle = (low + high) >> 1;
    if (points[middle].s <= s) low = middle;
    else high = middle;
  }
  return low;
}

export function pointAt(route, s) {
  const index = indexAt(route, s);
  const [a, b] = [route.points[index], route.points[Math.min(route.points.length - 1, index + 1)]];
  const share = b.s === a.s ? 0 : (s - a.s) / (b.s - a.s);
  return { x: mix(a.x, b.x, share), z: mix(a.z, b.z, share), dx: mix(a.dx, b.dx, share), dz: mix(a.dz, b.dz, share), shift: mix(a.shift, b.shift, share) };
}
