import { DRIVE, JUNCTION, KINDS } from "./trafficConfig.js";
import { clamp } from "./routeMath.js";
import { indexAt } from "./route.js";

const { person: PERSON, vehicle: VEHICLE, lateral: LATERAL, back: BACK, still: STILL, jam: JAM } = DRIVE;
const PASS_GAIN = 3;
const STUCK_TIGHT = 4;

const sideOf = (car, item) => {
  if (item.person && car.held > PERSON.kerb) return PERSON.least;
  if (item.person) return item.walker || car.held > PERSON.held ? PERSON.tight : PERSON.side;
  return car.stuck > STUCK_TIGHT && car.id < item.id ? VEHICLE.tight : VEHICLE.side;
};

const besideOf = (item) => (item.walker ? -0.06 : item.person ? DRIVE.freeze + 0.01 : VEHICLE.tight);

export const swingOf = (v) => (v < LATERAL.slow ? LATERAL.crawl : LATERAL.rate);
const devAt = (car, goal, ds) => {
  const reach = Math.max(0, ds) * swingOf(car.v) * 0.8 + 0.02;
  return car.dev + clamp(goal - car.dev, -reach, reach);
};

const touches = (car, item, dev, side) => item.low - side < dev + car.wide && item.high + side > dev - car.wide;

const hinders = (car, item) => item.person || item.facing < 0.5 || item.along < car.cruise * 0.75;

const behindMe = (item) => (item.person ? item.gap < -PERSON.passed : item.facing > 0.5 && item.ds < 0);

function firstAhead(car, seen, goal, test = () => true) {
  return seen.filter((item) => !behindMe(item) && test(item) && touches(car, item, devAt(car, goal, item.gap), item.gap > 0 ? sideOf(car, item) : besideOf(item))).reduce((best, item) => (best === null || item.gap < best.gap ? item : best), null);
}

function boundsAhead(car, reach) {
  const { points } = car.route;
  const [from, until] = [indexAt(car.route, car.s), indexAt(car.route, car.s + reach) + 1];
  return points.slice(from, until + 1).reduce((room, { lo, hi, left, right }) => (car.held > PERSON.kerb ? { lo: Math.max(room.lo, left - PERSON.lean), hi: Math.min(room.hi, right + PERSON.lean) } : { lo: Math.max(room.lo, lo), hi: Math.min(room.hi, hi) }), { lo: -Infinity, hi: Infinity });
}

function crossesOver(car, goal) {
  const { shift, oneway } = car.here;
  return !oneway && shift + goal - car.wide < -0.05;
}

const oncoming = (car, seen, goal, block) => {
  const needed = block.rear + VEHICLE.clear;
  const seconds = needed / PERSON.pass;
  return seen.some((item) => !item.person && item.facing < -0.3 && item.rear > 0 && touches(car, item, goal, VEHICLE.side) && item.gap - Math.max(0, -item.along) * seconds < needed);
};

function mayPass(car, block, goal, seen) {
  if (crossesOver(car, goal) && (oncoming(car, seen, goal, block) || (car.nearGate && car.held < PERSON.wait * 2))) return false;
  if (block.person) return !crossesOver(car, goal) && Math.abs(goal) < LATERAL.most ? true : car.held >= PERSON.wait;
  if (block.facing < -0.3 && block.speed < 0.1 && car.stuck > STUCK_TIGHT) return !crossesOver(car, goal);
  if (block.kind === "bike" && block.facing > 0.5) return block.waiting === null && !car.nearGate;
  return car.kind !== "car" && block.facing > 0.5 && block.waiting === null && block.away < LATERAL.least && block.along < 0.3 && car.stuck > STUCK_TIGHT * 2;
}

function chosen(car, seen) {
  const straight = firstAhead(car, seen, 0, (item) => hinders(car, item));
  if (!straight) return { goal: 0, block: null };
  const options = [car.dev, ...seen.flatMap((item) => (hinders(car, item) ? [item.low - car.wide - sideOf(car, item) - 0.05, item.high + car.wide + sideOf(car, item) + 0.05] : []))];
  const { lo, hi } = boundsAhead(car, Math.max(6, straight.rear + 2));
  const fits = options.filter((goal) => goal >= lo - 0.02 && goal <= hi + 0.02 && mayPass(car, straight, goal, seen)).flatMap((goal) => {
    const block = firstAhead(car, seen, goal, (item) => hinders(car, item));
    return !block || block.gap > Math.max(straight.gap, 0) + PASS_GAIN ? [{ goal, block }] : [];
  });
  const best = fits.reduce((least, option) => (least === null || Math.abs(option.goal) < Math.abs(least.goal) ? option : least), null);
  const returns = Math.abs(car.dev) < LATERAL.least || (straight.facing < -0.3 && car.dev < 0);
  return best ?? { goal: returns ? 0 : car.dev, block: straight };
}

function choose(car, seen) {
  const usual = { ...chosen(car, seen), held: car.held };
  if (!usual.block?.person || usual.block.walker) return usual;
  const known = Math.min(usual.block.still - STILL.after, PERSON.kerb + 1);
  const tries = [PERSON.wait, PERSON.held + 0.1, known].filter((held) => held > car.held && held <= known);
  return tries.reduce((found, held) => (found.block?.person ? { ...chosen({ ...car, held }, seen), held } : found), usual);
}

const reachSpeed = (limit, brake, distance) => Math.sqrt(limit * limit + 2 * brake * Math.max(0, distance));

function roadLimit(car) {
  const { points } = car.route;
  const spec = KINDS[car.kind];
  let limit = Infinity;
  for (let index = indexAt(car.route, car.s); index < points.length && points[index].s < car.s + DRIVE.horizon; index += 1) {
    const own = Math.min(points[index].cruise, points[index].limit);
    limit = Math.min(limit, reachSpeed(own, spec.brake * 0.6, points[index].s - car.s));
  }
  const left = points.at(-1).s - car.s - car.half;
  return car.ending ? Math.min(limit, reachSpeed(0, spec.brake * 0.6, left - 0.5)) : limit;
}

const gapWanted = (car, item) => {
  if (item.person) return KINDS[car.kind].halt;
  if (item.facing < -0.3) return VEHICLE.oncoming;
  return car.stuck > STUCK_TIGHT && car.id < item.id ? 0.6 : KINDS[car.kind].gap;
};

function followed(car, item) {
  const spec = KINDS[car.kind];
  const wanted = gapWanted(car, item);
  const speed = Math.max(0, item.along);
  const room = item.gap - wanted - Math.max(0, -item.along) * 1.5;
  if (room <= 0) return item.person ? 0 : Math.max(0, speed - 0.4);
  return Math.min(reachSpeed(speed, spec.brake * 0.7, room), speed + room / DRIVE.headway);
}

function besidePeople(car, seen) {
  return seen.filter(({ person, gap, rear }) => person && gap < 7 && rear > 0.4).reduce((limit, item) => {
    const dev = devAt(car, car.goal, item.gap);
    const clear = Math.max(item.low - dev - car.wide, dev - car.wide - item.high);
    if (clear > PERSON.near) return limit;
    const slow = clear < PERSON.side - 0.1 ? PERSON.creep : clear < PERSON.side + 0.1 ? PERSON.pass : PERSON.easy;
    return Math.min(limit, reachSpeed(slow, KINDS[car.kind].brake * 0.6, item.gap - 1));
  }, Infinity);
}

function gateLimit(car) {
  const spec = KINDS[car.kind];
  return car.waitAt === null ? Infinity : reachSpeed(0, spec.brake * 0.7, car.waitAt - JUNCTION.stopShort - car.s - car.half);
}

const yields = (car, other) => ((car.waitAt !== null) === (other.waiting !== null) ? car.id > other.id : car.waitAt !== null);

const inTheWay = (car, seen) => car.waitAt !== null && car.stuck > BACK.after && seen.some((item) => !item.person && item.facing < -0.3 && item.gap > 0 && item.gap < BACK.room && item.frontId === car.id && item.waiting === null && item.stuck > BACK.after);

function backsOff(car, seen) {
  const facing = seen.find((item) => !item.person && item.frontId === car.id && item.id === car.frontId && item.stuck > BACK.after);
  if (facing && car.stuck > BACK.after) return yields(car, facing);
  if (!car.byPerson && seen.some((item) => item.id === car.frontId && item.facing < -0.3 && item.byPerson && item.stuck > BACK.after && item.gap < BACK.room)) return true;
  if (car.jam > JAM.after || (car.v < 0 && car.jam > 0)) return true;
  if (car.stuck < BACK.after && car.v >= 0) return false;
  const pushed = seen.some((item) => !item.person && item.facing > 0.5 && item.gap < BACK.near && item.speed < -0.1);
  if (pushed) return true;
  const person = seen.find((item) => item.person && (!item.walker || (item.gap > 0 && item.gap < BACK.tight)) && item.gap < BACK.room && touches(car, item, 0, PERSON.near));
  if (!person) return false;
  if (car.byPerson && person.speed < 0.3 && person.gap < KINDS[car.kind].halt - BACK.slack && touches(car, person, 0, PERSON.tight)) return true;
  const rival = seen.find((item) => !item.person && item.facing < -0.3 && item.gap > person.gap && item.gap < BACK.room * 2 && item.speed < 0.3 && item.byPerson);
  if (!rival) return false;
  const waits = car.waitAt !== null || rival.waiting === null;
  return waits && (car.waitAt !== null || !car.byPerson || car.id > rival.id);
}

function courtesy(car, seen) {
  const rival = seen.find((item) => !item.person && item.facing < -0.3 && item.byPerson && item.stuck > BACK.after && item.gap > BACK.room - 3);
  return rival ? reachSpeed(0, KINDS[car.kind].brake * 0.7, rival.gap - BACK.room) : Infinity;
}

export function decided(car, seen) {
  const blocking = inTheWay(car, seen) || (car.v < 0 && car.goal === 0 && car.dev < -0.05 && !car.byPerson);
  const { goal, block, held } = blocking ? { ...choose(car, seen), goal: 0 } : choose(car, seen);
  const aimed = { ...car, goal, held };
  const front = firstAhead(aimed, seen, goal);
  const limits = [roadLimit(aimed), gateLimit(aimed), besidePeople(aimed, seen), courtesy(aimed, seen), front ? followed(aimed, front) : Infinity];
  const target = blocking || backsOff(aimed, seen) ? -BACK.speed : Math.min(...limits);
  const byPerson = Boolean((front ?? block)?.person) && (front ?? block).gap < PERSON.reach;
  const nearPerson = seen.some((item) => item.person && item.gap < PERSON.reach + 2 && item.rear > 0 && touches(aimed, item, 0, PERSON.near));
  return { goal, target, byPerson, nearPerson, frontId: front?.id ?? null };
}
