import { DRIVE, KINDS } from "./trafficConfig.js";
import { swingOf } from "./driver.js";
import { depthOf, gapBetween } from "./footprint.js";
import { indexAt, pointAt } from "./route.js";
import { clamp } from "./routeMath.js";

const { lateral: LATERAL, person: PERSON, jam: JAM } = DRIVE;
const LEAN_RATE = 0.9;
const CLEAR = 0.05;
const SAME = 1e-7;
export const KEEP_BEHIND = 14;

const leanedTo = (lean, v, devSpeed, dt) => lean + clamp(devSpeed / Math.max(Math.abs(v), 0.8) - lean, -dt * LEAN_RATE, dt * LEAN_RATE);

const boxOf = (car) => ({ x: car.x, z: car.z, dx: car.dx, dz: car.dz, half: car.half, wide: car.wide });

export function posed(car) {
  const arm = car.half * 0.62;
  const [front, back, middle] = [pointAt(car.route, car.s + arm), pointAt(car.route, car.s - arm), pointAt(car.route, car.s)];
  const [fx, fz] = [front.x - front.dz * car.dev, front.z + front.dx * car.dev];
  const [bx, bz] = [back.x - back.dz * car.dev, back.z + back.dx * car.dev];
  const length = Math.hypot(fx - bx, fz - bz) || 1;
  const [dx, dz] = [(fx - bx) / length - middle.dz * car.lean, (fz - bz) / length + middle.dx * car.lean];
  const unit = Math.hypot(dx, dz);
  return { ...car, x: (fx + bx) / 2, z: (fz + bz) / 2, dx: dx / unit, dz: dz / unit };
}

function rolled(car, dt) {
  const spec = KINDS[car.kind];
  const aim = car.target < 0 && car.s - car.route.points[0].s < KEEP_BEHIND - DRIVE.back.most ? 0 : car.target;
  const v = car.v < aim ? Math.min(aim, car.v + spec.accel * dt) : Math.max(aim, car.v - DRIVE.stopDecel * dt);
  const settled = Math.abs(v) < DRIVE.creep && Math.abs(aim) < DRIVE.creep ? 0 : v;
  const most = Math.min(LATERAL.most, Math.abs(settled) * swingOf(settled));
  const devSpeed = clamp((car.goal - car.dev) * LATERAL.ease, -most, most);
  return posed({ ...car, v: settled, s: car.s + settled * dt, dev: car.dev + devSpeed * dt, devSpeed, lean: car.stiff ? car.lean : leanedTo(car.lean, settled, devSpeed, dt) });
}

function safe(car, next, people, others) {
  const [before, after] = [boxOf(car), boxOf(next)];
  const hitsPerson = people.some((person) => {
    const body = { x: person.x, z: person.z, radius: PERSON.radius + DRIVE.freeze };
    const deep = depthOf(after, body);
    return deep > 0 && deep > depthOf(before, body) + SAME;
  });
  if (hitsPerson) return false;
  const least = car.stuck > DRIVE.back.after ? 0 : CLEAR;
  const closer = (other, gap) => gap < least && gap < gapBetween(before, boxOf(other)) - SAME;
  return !others.some((other) => other.id !== car.id && Math.hypot(other.x - next.x, other.z - next.z) < other.half + next.half + 0.5 && closer(other, gapBetween(after, boxOf(other))));
}

const passed = (car, step, people, others) => (safe(car, step, people, others) ? step : null);

function waysOf(car) {
  const { left, right } = car.route.points[indexAt(car.route, car.s)];
  const aside = (shift) => ({ ...car, goal: clamp(car.dev + shift, left, right) });
  return [car, { ...car, goal: car.dev }, { ...car, goal: car.dev, stiff: true }, ...(car.target > JAM.aim ? [aside(-JAM.aside), aside(JAM.aside)] : [])];
}

export function moved(car, dt, people, others) {
  const next = waysOf(car).reduce((found, way) => found ?? passed(car, { ...rolled(way, dt), goal: car.goal, stiff: false }, people, others), null);
  const base = next ?? { ...car, v: 0, devSpeed: 0 };
  const still = Math.abs(base.v) < 0.3;
  const held = still && car.byPerson ? car.held + dt : car.nearPerson ? car.held : Math.max(0, car.held - dt * 2);
  const jam = next === null && car.target > JAM.aim ? car.jam + dt : Math.max(0, car.jam - dt);
  return { ...base, held, jam, stuck: still && !car.red ? car.stuck + dt : 0, think: car.think - dt, roll: car.roll + base.v * dt, slowing: base.v < car.v - 0.4 * dt || (still && base.v < 0.1) };
}
