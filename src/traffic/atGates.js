import { JUNCTION, KINDS } from "./trafficConfig.js";
import { asked, dropped, holds, passing } from "./gates.js";
import { pointAt } from "./route.js";
import { SIGNALS } from "./signalConfig.js";
import { colorAt } from "./signals.js";

const SAME_LANE = 2.2;

const exitFree = (car, gate, things) => gate.way !== undefined || !things.some((thing) => {
  if (thing.id === car.id || Math.hypot(thing.vx, thing.vz) > JUNCTION.slowest) return false;
  const out = pointAt(car.route, gate.to + car.half);
  return Math.hypot(thing.x - out.x, thing.z - out.z) < thing.half + car.half + JUNCTION.room && thing.dx * out.dx + thing.dz * out.dz > 0.3;
});

const wantOf = (car, gate) => ({ key: gate.key, request: { id: car.id, from: gate.from, wide: car.wide, ...(gate.way === undefined ? { curve: gate.curve } : { way: gate.way, hard: gate.hard }) } });

function chained(car, list, index) {
  const chain = [list[index]];
  for (let next = index + 1; next < list.length && list[next].way !== undefined && list[next].from - chain.at(-1).to < car.half * 2 + JUNCTION.chain; next += 1) chain.push(list[next]);
  return chain;
}

const queued = (gates, seen, gate, car) => seen.some((item) => !item.person && item.facing > 0.5 && item.ds > 0 && item.ds < gate.from - car.s && Math.abs(item.low + item.high) < SAME_LANE * 2 && !passing(gates, gate, item.id));

function mustStop(car, { from, signal }, now) {
  if (!signal) return false;
  const color = colorAt(signal.light, signal.phase, now);
  const left = from - signal.back - car.s - car.half;
  if (color === "green" || left < SIGNALS.over) return false;
  const brake = color === "red" ? SIGNALS.hard : KINDS[car.kind].brake * SIGNALS.gentle;
  return left > (car.v * car.v) / (2 * brake) - 0.5;
}

function endsAtRed(car, chain, now) {
  const { end, to } = chain.at(-1);
  if (!end || end.at - to > JUNCTION.spill) return false;
  const seconds = (end.at - car.s) / Math.max(car.cruise ?? 0, JUNCTION.slowest);
  return colorAt(end.light, end.phase, now + seconds) !== "green";
}

export function atGates(book, car, things, seen, now) {
  let gates = book;
  const braking = (car.v * car.v) / (2 * KINDS[car.kind].brake) + JUNCTION.ask;
  const list = car.route.gates.filter(({ to }) => to + car.half > car.s);
  const nearGate = list.some(({ from, way }) => way === undefined && from - car.s - car.half < 16 && from - car.s - car.half > -1);
  for (let index = 0; index < list.length; index += 1) {
    const gate = list[index];
    const until = gate.from - car.s - car.half;
    if (until - (gate.signal?.back ?? 0) > braking) break;
    if (mustStop(car, gate, now)) return { gates: dropped(gates, car.id, list.slice(index)), waitAt: gate.from - gate.signal.back, nearGate, red: true };
    if (gate.stop) continue;
    const chain = chained(car, list, index);
    if (!holds(gates, gate.key, { id: car.id, from: gate.from }) && until > 0 && endsAtRed(car, chain, now)) return { gates, waitAt: gate.from, nearGate, red: true };
    if (!queued(gates, seen, gate, car)) gates = asked(gates, chain.map((item) => wantOf(car, item)), now, until < 0 || exitFree(car, gate, things));
    if (!holds(gates, gate.key, { id: car.id, from: gate.from }) && until > -1.5) return { gates, waitAt: gate.from, nearGate, red: false };
  }
  return { gates, waitAt: null, nearGate, red: false };
}
