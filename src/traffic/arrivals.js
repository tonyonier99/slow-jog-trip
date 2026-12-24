import { distanceToSegment } from "../city/planMath.js";
import { ROAD_CLASSES, STAGE } from "./trafficConfig.js";
import { endOf, routeOn } from "./route.js";
import { mix, passesBy } from "./routeMath.js";

export function nearLanes(lanes, player) {
  return lanes.filter(({ points }) => points.some(([x, z], index) => index % 4 === 0 && Math.hypot(x - player.x, z - player.z) < STAGE.to) || distanceToSegment(player.x, player.z, points[0], points.at(-1)) < 8);
}

function weightedLane(around, player, roll) {
  const { within, enter } = STAGE.close;
  const weights = around.map((lane) => lane.length * ROAD_CLASSES[lane.road.class].share * (passesBy(lane.points, player, within) ? enter : 1));
  let left = roll * weights.reduce((sum, value) => sum + value, 0);
  return around[weights.findIndex((value) => (left -= value) <= 0)] ?? null;
}

function openSpot(lane, index, { player, people, seen }, cars, half) {
  const [x, z] = lane.points[index];
  const far = Math.hypot(x - player.x, z - player.z);
  if (far < STAGE.from || far > STAGE.to) return false;
  if (far < STAGE.out + half && [-2, 0, 2].some((step) => seen(...(lane.points[index + step] ?? lane.points[index])))) return false;
  const { apart } = ROAD_CLASSES[lane.road.class];
  if (cars.some((car) => Math.hypot(car.x - x, car.z - z) < apart + half)) return false;
  return !people.some((person) => Math.hypot(person.x - x, person.z - z) < half + 5);
}

export function newcomer({ rider, slot, id, cars, around, random, setting, roomOf, zonesOf, litOf }) {
  for (let attempt = 0; attempt < STAGE.tries && around.length > 0; attempt += 1) {
    const lane = weightedLane(around, setting.player, random());
    const index = 3 + Math.floor(random() * Math.max(1, lane.points.length - 8));
    const [x, z] = lane.points[index] ?? lane.points[0];
    const toward = (setting.player.x - x) * lane.dirs[index]?.[0] + (setting.player.z - z) * lane.dirs[index]?.[1] > 0;
    if (index > lane.points.length - 3 || (!toward && random() < 0.7) || !openSpot(lane, index, setting, cars, rider.half)) continue;
    const route = routeOn(lane, roomOf(lane.id), zonesOf(lane), rider, index - 3, litOf(lane.id));
    if (route.gates.some(({ from, to, stop }) => !stop && from - rider.half < route.points[3].s && to + rider.half > route.points[3].s)) continue;
    const [slow, fast] = ROAD_CLASSES[lane.road.class].speed;
    const cruise = mix(slow, fast, rider.haste) * 0.85;
    return { ...rider, rider, slot, id, route, s: route.points[3].s, dev: 0, devSpeed: 0, lean: 0, goal: 0, v: Math.min(cruise, route.points[3].cruise), target: cruise, held: 0, jam: 0, stuck: 0, think: 0, roll: 0, waitAt: null, nearGate: false, red: false, byPerson: false, nearPerson: false, frontId: null, ending: false, slowing: false };
  }
  return null;
}

export function leaves(car, { player, seen, shut }) {
  const far = Math.hypot(car.x - player.x, car.z - player.z);
  if (far > STAGE.gone || shut) return true;
  if (far < STAGE.from) return false;
  const over = car.ending && endOf(car.route) - car.s < car.half + 2;
  if (over && far > STAGE.out) return true;
  return (over || car.stuck > STAGE.stuck || far > STAGE.to) && !seen(car.x, car.z);
}
