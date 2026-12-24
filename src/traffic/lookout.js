import { DRIVE } from "./trafficConfig.js";
import { indexAt } from "./route.js";

function projected(points, from, until, x, z) {
  let best = null;
  let least = Infinity;
  for (let index = from; index <= until; index += 1) {
    const { x: px, z: pz } = points[index];
    const far = (x - px) ** 2 + (z - pz) ** 2;
    if (far < least) [best, least] = [index, far];
  }
  const { x: px, z: pz, dx, dz, s } = points[best];
  return { index: best, s: s + (x - px) * dx + (z - pz) * dz, lat: -(x - px) * dz + (z - pz) * dx, dx, dz };
}

const LATERAL = 6;

function seenAs(car, points, from, until, thing) {
  const spot = projected(points, from, until, thing.x, thing.z);
  if (Math.abs(spot.lat) > LATERAL) return null;
  const heading = thing.person ? 0 : thing.dx * spot.dx + thing.dz * spot.dz;
  const across = thing.person ? 0 : Math.sqrt(Math.max(0, 1 - heading * heading));
  const long = thing.person ? thing.half : Math.abs(heading) * thing.half + across * thing.wide;
  const broad = thing.person ? thing.half : Math.abs(heading) * thing.wide + across * thing.half;
  const ds = spot.s - car.s;
  return { id: thing.id, person: Boolean(thing.person), walker: Boolean(thing.walker), kind: thing.kind, ds, gap: ds - long - car.half, rear: ds + long + car.half, low: spot.lat - broad, high: spot.lat + broad, along: thing.vx * spot.dx + thing.vz * spot.dz, facing: heading, speed: thing.speed ?? Math.hypot(thing.vx, thing.vz), byPerson: thing.byPerson ?? false, frontId: thing.frontId ?? null, waiting: thing.waiting ?? null, stuck: thing.stuck ?? 0, red: thing.red ?? false, still: thing.still ?? 0, away: Math.abs(thing.dev ?? 0) };
}

export function lookout(car, things) {
  const { points } = car.route;
  const from = Math.max(0, indexAt(car.route, car.s - DRIVE.behind));
  const until = Math.min(points.length - 1, indexAt(car.route, car.s + DRIVE.horizon) + 1);
  const reach = DRIVE.horizon + 8;
  return things.flatMap((thing) => {
    if (thing.id === car.id || Math.abs(thing.x - car.x) > reach || Math.abs(thing.z - car.z) > reach) return [];
    const seen = seenAs(car, points, from, until, thing);
    return seen && seen.rear > -0.2 && seen.gap < DRIVE.horizon ? [seen] : [];
  });
}
