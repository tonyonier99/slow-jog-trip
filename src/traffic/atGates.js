import { JUNCTION, KINDS } from "./trafficConfig.js";
import { asked, holds } from "./gates.js";
import { pointAt } from "./route.js";

const SAME_LANE = 2.2;

const exitFree = (car, gate, things) => gate.way !== undefined || !things.some((thing) => {
  if (thing.id === car.id || Math.hypot(thing.vx, thing.vz) > JUNCTION.slowest) return false;
  const out = pointAt(car.route, gate.to + car.half);
  return Math.hypot(thing.x - out.x, thing.z - out.z) < thing.half + car.half + JUNCTION.room && thing.dx * out.dx + thing.dz * out.dz > 0.3;
});

const wantOf = (car, gate) => ({ key: gate.key, request: { id: car.id, wide: car.wide, ...(gate.way === undefined ? { curve: gate.curve } : { way: gate.way, hard: gate.hard }) } });

function chained(car, list, index) {
  const chain = [list[index]];
  for (let next = index + 1; next < list.length && list[next].way !== undefined && list[next].from - chain.at(-1).to < car.half * 2 + JUNCTION.chain; next += 1) chain.push(list[next]);
  return chain;
}

const queued = (gates, seen, gate, car) => seen.some((item) => !item.person && item.facing > 0.5 && item.ds > 0 && item.ds < gate.from - car.s && Math.abs(item.low + item.high) < SAME_LANE * 2 && !holds(gates, gate.key, item.id));

export function atGates(book, car, things, seen, now) {
  let gates = book;
  const braking = (car.v * car.v) / (2 * KINDS[car.kind].brake) + JUNCTION.ask;
  const list = car.route.gates.filter(({ to }) => to + car.half > car.s);
  const nearGate = list.some(({ from, way }) => way === undefined && from - car.s - car.half < 16 && from - car.s - car.half > -1);
  for (let index = 0; index < list.length; index += 1) {
    const gate = list[index];
    const until = gate.from - car.s - car.half;
    if (until > braking) break;
    if (!queued(gates, seen, gate, car)) gates = asked(gates, chained(car, list, index).map((item) => wantOf(car, item)), now, until < 0 || exitFree(car, gate, things));
    if (!holds(gates, gate.key, car.id) && until > -1.5) return { gates, waitAt: gate.from, nearGate };
  }
  return { gates, waitAt: null, nearGate };
}
