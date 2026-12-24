import { DRIVE, JUNCTION, KINDS, ROOM, STAGE, TRAFFIC } from "./trafficConfig.js";
import { leaves, nearLanes, newcomer } from "./arrivals.js";
import { atGates } from "./atGates.js";
import { decided } from "./driver.js";
import { gateBook, released } from "./gates.js";
import { squeezes } from "./laneLine.js";
import { createRoomBook } from "./laneRoom.js";
import { lookout } from "./lookout.js";
import { KEEP_BEHIND, moved, posed } from "./motion.js";
import { pickNext } from "./nextRoad.js";
import { cutBefore, endOf, extended, indexAt, trimmed } from "./route.js";
import { seeded } from "./routeMath.js";
import { NO_SIGNALS } from "./signals.js";
import { stoodStill } from "./stillness.js";

const { person: PERSON } = DRIVE;
const EXTEND_WITHIN = 60;
const WIDE_CAR = 0.92;

const asThing = (car) => ({ id: car.id, kind: car.kind, x: car.x, z: car.z, dx: car.dx, dz: car.dz, vx: car.dx * car.v, vz: car.dz * car.v, half: car.half, wide: car.wide, waiting: car.waitAt, stuck: car.stuck, dev: car.dev, speed: car.v, byPerson: car.byPerson, frontId: car.frontId, red: car.red });
const asPerson = (person, index, spots) => ({ id: -1 - index, person: true, x: person.x, z: person.z, vx: person.vx ?? 0, vz: person.vz ?? 0, half: PERSON.radius, walker: Boolean(person.walker), still: spots[index].still });

const keeps = (car, { from, to }) => to + car.half > car.s && !(car.stuck > DRIVE.back.after && car.s + car.half < from);
const claimsOf = (cars) => cars.flatMap((car) => car.route.gates.filter((gate) => keeps(car, gate)).map(({ key, from }) => `${key}|${car.id}|${from}`));

const allMoved = (cars, dt, people) => cars.reduce((done, car, index) => [...done, moved(car, dt, people, [...done, ...cars.slice(index)])], []);

function laneBook(net, free) {
  const book = createRoomBook(net.lanes, free);
  const zoned = new Map();
  let closed = () => false;
  const roomReady = (lane) => book.of(lane.id) !== null && (lane.twin === null || book.of(lane.twin) !== null);
  const shut = (id) => closed(net.lanes[id].road.name);
  const usable = (id, width) => !shut(id) && roomReady(net.lanes[id]) && book.of(id).width >= width;
  const zonesOf = (lane) => {
    if (!zoned.has(lane.id)) zoned.set(lane.id, lane.twin === null ? [] : squeezes(lane, book.of(lane.id), book.of(lane.twin), WIDE_CAR));
    return zoned.get(lane.id);
  };
  return { book, usable, zonesOf, shut, setClosed: (test) => { closed = test; } };
}

function rethought(car, map, player) {
  const gate = car.stuck > JUNCTION.reroute && car.waitAt !== null ? car.route.gates.find(({ out, from }) => out !== undefined && from > car.s + car.half && from - car.s - car.half < JUNCTION.ask) : null;
  if (!gate) return car;
  const cut = { ...car, route: cutBefore(car.route, gate) };
  return pickNext(cut, map.net, map.usable, player, 0, gate.into) ? lengthened(cut, player, map, gate.into) : car;
}

function lengthened(car, player, { net, book, zonesOf, usable, random, signals, litOf }, avoid = null) {
  if (endOf(car.route) - car.s > EXTEND_WITHIN) return car;
  const next = pickNext(car, net, usable, player, random(), avoid);
  if (!next) return { ...car, ending: true };
  return { ...car, ending: false, route: extended(trimmed(car.route, car.s - KEEP_BEHIND), next, { room: book.of(next.id), zones: zonesOf(next), lit: litOf(next.id), signal: signals.gateOf(car.route.lane) }, car.rider, net.lanes[car.route.lane].to) };
}

function thought(car, things, { net, gates, now }) {
  const seen = lookout(car, things);
  const { gates: asking, waitAt, nearGate, red } = atGates(gates, car, things, seen, now);
  const { points } = car.route;
  const at = points[indexAt(car.route, car.s)];
  const here = { shift: at.shift, oneway: at.lane !== null && net.lanes[at.lane].road.oneway };
  const informed = { ...car, waitAt, nearGate, here, cruise: at.cruise };
  const plan = decided(informed, seen);
  const behindRed = seen.some((item) => item.id === plan.frontId && item.red && item.facing > 0.5);
  return { gates: asking, car: { ...informed, ...plan, red: red || behindRed, think: DRIVE.thinkSeconds } };
}

function welcomed({ id, cars, around, slots, setting }, { book, zonesOf, usable, random, litOf }) {
  const slot = slots.findIndex((_, index) => !cars.some((car) => car.slot === index));
  if (slot < 0) return null;
  const rider = { ...slots[slot], haste: random(), jitter: (random() - 0.5) * 0.3, inner: random() < 0.5 };
  return newcomer({ rider, slot, id, cars, around: around.filter((lane) => usable(lane.id, KINDS[rider.kind].needs)), random, setting, roomOf: book.of, zonesOf, litOf });
}

export function createTraffic({ roads: { net }, free, slots, seed = TRAFFIC.seed, signals = NO_SIGNALS }) {
  const map = { net, random: seeded(seed), signals, litOf: (id) => ({ stops: signals.stopsOf(id), end: signals.gateOf(id) }), ...laneBook(net, free) };
  const { book } = map;
  let gates = gateBook();
  let cars = [];
  let around = [];
  let now = 0;
  let sinceArrival = 0;
  let spots = [];
  let nextId = 1;

  function considered(car, player, things) {
    if (car.think > 0) return car;
    const next = thought(lengthened(rethought(car, map, player), player, map), things, { net, gates, now });
    gates = next.gates;
    return next.car;
  }

  function admit(setting) {
    sinceArrival = 0;
    const car = welcomed({ id: nextId, cars, around, slots, setting }, map);
    nextId += car ? 1 : 0;
    cars = car ? [...cars, posed(car)] : cars;
  }

  return Object.freeze({
    prime: () => book.advance(ROOM.primed),
    look(player) {
      around = nearLanes(net.lanes, player);
      book.want(around.flatMap(({ id, twin }) => (twin === null ? [id] : [id, twin])));
    },
    setClosed: map.setClosed,
    step(dt, { player, people, seen }) {
      now += dt;
      sinceArrival += dt;
      book.advance(ROOM.perFrame);
      if (sinceArrival >= STAGE.every) admit({ player, people, seen });
      spots = stoodStill(spots, people, dt);
      const things = [...people.map((person, index) => asPerson(person, index, spots)), ...cars.map(asThing)];
      cars = allMoved(cars.map((car) => considered(car, player, things)), dt, people).filter((car) => !leaves(car, { player, seen, shut: map.shut(car.route.lane) }));
      gates = released(gates, claimsOf(cars));
      return cars;
    },
    cars: () => cars, gates: () => gates,
    now: () => now,
    wait(dt) { now += dt; },
    ready: () => book.idle(),
  });
}
