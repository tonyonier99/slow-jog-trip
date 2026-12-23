import { distanceToSegment, segmentsOf } from "./planMath.js";
import { profileOf } from "./roadProfile.js";
import { CHAT, LANE, PARTIES, POP, YIELD } from "./partyConfig.js";
import { PEDESTRIANS } from "../config.js";

const SIDES = Object.freeze([-1, 1]);
const TURN = 2 * Math.PI;
const pickFrom = (list) => list[Math.floor(Math.random() * list.length)];
const between = ([from, to]) => from + Math.random() * (to - from);
const clamp = (value, limit) => Math.max(-limit, Math.min(limit, value));
const eased = (from, to, step) => from + clamp(to - from, step);
const angleTo = (from, to) => ((((to - from + Math.PI) % TURN) + TURN) % TURN) - Math.PI;

export function walkways(plan) {
  return plan.roads.flatMap((road) => {
    const profile = profileOf(road);
    if (!profile) return [];
    const paved = profile.sidewalk > 0;
    const offset = paved ? profile.carriage / 2 + profile.sidewalk / 2 : Math.max(0, profile.carriage / 2 - PEDESTRIANS.edgeInset);
    return segmentsOf(road.line)
      .filter(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]) >= PEDESTRIANS.minSegment)
      .map(([a, b]) => ({ a, b, offset, half: paved ? profile.sidewalk / 2 : LANE.half }));
  });
}

export const waysAround = (ways, player, reach) => ways.filter(({ a, b }) => distanceToSegment(player.x, player.z, a, b) <= reach);

export function partyKinds(count, seated) {
  const { order, sizes } = PARTIES;
  const kinds = [];
  for (let left = count, index = 0; left > 0; index += 1) {
    const wanted = order[index % order.length];
    const kind = (wanted === "sit" && !seated) || sizes[wanted] > left ? "walk" : wanted;
    kinds.push(kind);
    left -= sizes[kind];
  }
  return kinds;
}

const popsIn = (x, z, player, sight, fresh) => !fresh && Math.hypot(x - player.x, z - player.z) < POP.within && sight.bodySeen({ x, y: 0, z });

function seatRoute(seats, { player, crowd, sight, fresh }) {
  const free = seats.filter((seat) => {
    const far = Math.hypot(seat.x - player.x, seat.z - player.z);
    return far <= crowd.spawnFar && (fresh || far >= crowd.spawnNear) && !popsIn(seat.x, seat.z, player, sight, fresh);
  });
  return free.length === 0 ? null : { seat: pickFrom(free) };
}

function wayRoute(kind, { ways, player, probe, crowd, sight, fresh, busy }) {
  for (let attempt = 0; attempt < crowd.tries && ways.length > 0; attempt += 1) {
    const way = pickFrom(ways);
    const length = Math.hypot(way.b[0] - way.a[0], way.b[1] - way.a[1]);
    const dir = [(way.b[0] - way.a[0]) / length, (way.b[1] - way.a[1]) / length];
    const side = pickFrom(SIDES);
    const from = [way.a[0] - dir[1] * way.offset * side, way.a[1] + dir[0] * way.offset * side];
    const at = Math.random() * length;
    const [x, z] = [from[0] + dir[0] * at, from[1] + dir[1] * at];
    const far = Math.hypot(x - player.x, z - player.z);
    if (far < crowd.spawnNear || far > crowd.spawnFar || probe.inBuilding(x, z) || probe.inWater(x, z) || popsIn(x, z, player, sight, fresh)) continue;
    const room = Math.max(0, (way.half ?? LANE.half) - LANE.margin);
    const heading = pickFrom(SIDES);
    const still = PARTIES.still.includes(kind);
    if (still && busy?.(x, z)) continue;
    const keep = still ? side * room : clamp(between(LANE.keep), room);
    return { from, dir, length, at, heading, room, keep, still, lat: still ? keep : heading * keep, yaw: Math.atan2(dir[0] * heading, dir[1] * heading), twist: between([-CHAT.twist, CHAT.twist]) };
  }
  return null;
}

export const findRoute = ({ kind, seats }, setting) => (kind === "sit" ? seatRoute(seats, setting) : wayRoute(kind, setting));

export const spotOf = (route) => (route.seat ? route.seat : { x: route.from[0] + route.dir[0] * route.at - route.dir[1] * route.lat, z: route.from[1] + route.dir[1] * route.at + route.dir[0] * route.lat });

function sidestep(route, player) {
  const { x, z } = spotOf(route);
  const [dx, dz] = [player.x - x, player.z - z];
  const ahead = (dx * route.dir[0] + dz * route.dir[1]) * route.heading;
  const across = -dx * route.dir[1] + dz * route.dir[0];
  if (ahead < 0 || ahead > YIELD.within || Math.abs(across) > YIELD.side) return 0;
  return across > 0 ? -YIELD.shift : YIELD.shift;
}

export function walked(route, pace, player, dt, blocks = null) {
  if (route.seat || route.still) return route;
  const facing = Math.atan2(route.dir[0] * route.heading, route.dir[1] * route.heading);
  const off = angleTo(route.yaw, facing);
  const { x, z } = spotOf(route);
  const step = route.heading * YIELD.car;
  const beside = blocks !== null && blocks(x, z);
  const held = blocks !== null && !beside && blocks(x + route.dir[0] * step, z + route.dir[1] * step);
  const next = held ? route.at : route.at + route.heading * pace * Math.max(0, Math.cos(off)) * dt;
  const heldFor = held ? (route.heldFor ?? 0) + dt : 0;
  const turned = next < 0 || next > route.length || heldFor > YIELD.patience;
  const wanted = clamp(route.heading * route.keep + sidestep(route, player), route.room + YIELD.shift / 2);
  const after = {
    ...route,
    heldFor: turned ? 0 : heldFor,
    heading: turned ? -route.heading : route.heading,
    at: Math.max(0, Math.min(route.length, next)),
    lat: eased(route.lat, wanted, LANE.shiftPerSecond * dt),
    yaw: route.yaw + clamp(off, LANE.turnPerSecond * dt),
  };
  const spot = spotOf(after);
  return blocks !== null && !beside && blocks(spot.x, spot.z) ? { ...after, at: route.at, lat: route.lat } : after;
}

function abreast(route, index) {
  const wide = route.room >= LANE.abreastFrom - LANE.margin;
  const side = index === 0 ? -1 : 1;
  return wide ? { across: (side * LANE.abreast) / 2, along: 0 } : { across: 0, along: -index * LANE.trail };
}

export function placeOf(kind, route, index) {
  if (route.seat) return route.seat;
  const { x, z } = spotOf(route);
  const at = (ux, uz, shift, yaw) => ({ x: x + ux * shift, z: z + uz * shift, yaw });
  if (kind === "chat") {
    const end = index === 0 ? 1 : -1;
    return at(route.dir[0], route.dir[1], (end * CHAT.apart) / 2, Math.atan2(-end * route.dir[0], -end * route.dir[1]) + route.twist * end);
  }
  if (kind === "wait") return at(0, 0, 0, Math.atan2(route.dir[1] * Math.sign(route.keep), -route.dir[0] * Math.sign(route.keep)) + route.twist);
  if (kind === "walk") return at(0, 0, 0, route.yaw);
  const { across, along } = abreast(route, index);
  const [fx, fz] = [Math.sin(route.yaw), Math.cos(route.yaw)];
  return { x: x - fz * across + fx * along, z: z + fx * across + fz * along, yaw: route.yaw };
}
