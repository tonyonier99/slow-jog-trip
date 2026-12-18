import { beam, box, metricGrid } from "../city/landmarkParts.js";
import { GYM_DECK, GYM_DRUM, GYM_STAIR } from "./campusLookConfig.js";
import { drumLevels } from "./gymDrum.js";

const range = (count) => Array.from({ length: Math.max(0, count) }, (_, index) => index);

export function stairPlan(fit, at) {
  const { clear, end, off, lane, gap, tread, risers, landing } = GYM_STAIR;
  const side = Math.sign(at[0]) || 1;
  const far = fit.width / 2 - end;
  const start = far - landing - risers * tread;
  const inner = [at[1] + off, at[1] + off + lane];
  const outer = [inner[1] + gap, inner[1] + gap + lane];
  return { side, dz: at[1], near: Math.abs(at[0]) + GYM_DRUM.radius + clear, start, turn: far - landing, far, inner, outer, edge: fit.width / 2 };
}

function railLine([ax, ay, az], [bx, by, bz], facing) {
  const { rail, stringer, material } = GYM_STAIR;
  const lift = stringer[1] / 2;
  const count = Math.max(1, Math.floor(Math.hypot(bx - ax, bz - az) / rail.postEvery));
  return [
    beam(material, [ax, ay, az], [bx, by, bz], stringer),
    metricGrid(rail.material, [[[ax, ay + lift, az], [bx, by + lift, bz]], [[ax, ay + rail.height, az], [bx, by + rail.height, bz]]], facing),
    beam(rail.capMaterial, [ax, ay + rail.height, az], [bx, by + rail.height, bz], [rail.cap, rail.cap]),
    ...range(count + 1).map((index) => index / count).map((share) => box(rail.capMaterial, [rail.post, rail.height - lift, rail.post], [ax + (bx - ax) * share, ay + (by - ay) * share + lift, az + (bz - az) * share])),
  ];
}

const railRun = (plan, [uA, yA], [uB, yB], z) => railLine([plan.side * uA, yA, z], [plan.side * uB, yB, z], [0, 0, 1]);

function flight(plan, [from, dir], [low, high], [z0, z1], rails) {
  const { tread, risers, waist, material } = GYM_STAIR;
  const step = (high - low) / risers;
  const mid = (z0 + z1) / 2;
  const at = (u) => plan.side * u;
  const steps = range(risers).map((index) => box(material, [tread, step, z1 - z0], [at(from + dir * (index + 0.5) * tread), low + index * step, mid]));
  const top = from + dir * risers * tread;
  return [
    ...steps,
    beam(material, [at(from), low - waist / 2, mid], [at(top), high - waist / 2, mid], [z1 - z0, waist]),
    ...rails.flatMap((z) => railRun(plan, [from, low + step], [top, high], z)),
  ];
}

function landing(plan, mid) {
  const { landing: deep, waist, material } = GYM_STAIR;
  const [z0, z1] = [plan.inner[0], plan.outer[1]];
  const x = plan.side * plan.far;
  return [
    box(material, [deep, waist, z1 - z0], [plan.side * (plan.turn + deep / 2), mid - waist, (z0 + z1) / 2]),
    ...railRun(plan, [plan.turn, mid], [plan.far, mid], z1),
    ...railLine([x, mid, z0], [x, mid, z1], [plan.side, 0, 0]),
  ];
}

function crossing(plan, y) {
  const { landing: deep, waist, material } = GYM_STAIR;
  const [z0, z1] = [plan.inner[0], plan.outer[1]];
  return [box(material, [deep, waist, z1 - z0], [plan.side * (plan.start - deep / 2), y - waist, (z0 + z1) / 2])];
}

function storeyRun(plan, [low, high], index) {
  const mid = (low + high) / 2;
  return [
    ...(index > 0 ? crossing(plan, low) : []),
    ...flight(plan, [plan.start, 1], [low, mid], plan.outer, [plan.outer[1], plan.outer[0]]),
    ...landing(plan, mid),
    ...flight(plan, [plan.turn, -1], [mid, high], plan.inner, [plan.inner[1]]),
  ];
}

const stairTops = () => [0, ...GYM_STAIR.storeys.map((level) => drumLevels()[level])];

// 見 docs/技術規範.md 第 9 節第 74 條。
export function gymStair(fit, at) {
  const plan = stairPlan(fit, at);
  const tops = stairTops();
  return tops.slice(1).flatMap((high, index) => storeyRun(plan, [tops[index], high], index));
}

export function deckRuns(fit, at) {
  const plan = stairPlan(fit, at);
  const reached = GYM_STAIR.storeys.length;
  return GYM_DECK.levels.map((level, index) => ({ y: drumLevels()[level], from: plan.near - GYM_DECK.into, to: index < reached ? plan.start : plan.edge, plan }));
}

export function gymDecks(fit, at) {
  const { out, slab, planter, rail, slabMaterial, planterMaterial } = GYM_DECK;
  return deckRuns(fit, at).flatMap(({ y, from, to, plan }) => {
    const [x0, x1] = [plan.side * from, plan.side * to];
    const length = Math.abs(x1 - x0);
    const centre = (x0 + x1) / 2;
    const lip = plan.dz + out - planter.width / 2;
    const top = y + planter.height;
    return [
      box(slabMaterial, [length, slab, out], [centre, y - slab, plan.dz + out / 2]),
      box(planterMaterial, [length, planter.height, planter.width], [centre, y - slab / 2, lip]),
      metricGrid(GYM_STAIR.rail.material, [[[x0, top, plan.dz + out], [x1, top, plan.dz + out]], [[x0, top + rail, plan.dz + out], [x1, top + rail, plan.dz + out]]], [0, 0, 1]),
      beam(GYM_STAIR.rail.capMaterial, [x0, top + rail, plan.dz + out], [x1, top + rail, plan.dz + out], [GYM_STAIR.rail.cap, GYM_STAIR.rail.cap]),
    ];
  });
}
