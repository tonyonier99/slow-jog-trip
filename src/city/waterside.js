import { surveyQuays } from "./quays.js";
import { deadEnds, junctionCounter, offsetPieces, profileOf, reachOf, runsOf } from "./roadProfile.js";
import { SHORE } from "./cityConfig.js";
import { cutLine, pitTests, poolLook, SAND_LOOK, STREAM_LOOK, surveyWater } from "./waterPlan.js";
import { WATERSIDE } from "./watersideConfig.js";
import { withinLimit } from "./planFrame.js";
import { uprightBanks } from "./riverReaches.js";

const SIDES = Object.freeze([1, -1]);
const AROUND = Object.freeze([[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]]);
const midOf = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const shifted = ([x, z], [nx, nz], by) => [x + nx * by, z + nz * by];
const twiceArea = (ring) => ring.reduce((sum, [x, z], index) => sum + x * ring[(index + 1) % ring.length][1] - ring[(index + 1) % ring.length][0] * z, 0);

function poolEdges(pool) {
  const turn = Math.sign(twiceArea(pool.ring)) || 1;
  const look = poolLook(pool);
  const lengths = pool.ring.map(([x, z], index) => Math.hypot(pool.ring[(index + 1) % pool.ring.length][0] - x, pool.ring[(index + 1) % pool.ring.length][1] - z));
  const starts = lengths.reduce((sums, length) => [...sums, sums.at(-1) + length], [0]);
  return pool.ring.flatMap((a, index) => {
    const b = pool.ring[(index + 1) % pool.ring.length];
    if (lengths[index] === 0) return [];
    const out = [(turn * (b[1] - a[1])) / lengths[index], (-turn * (b[0] - a[0])) / lengths[index]];
    return cutLine([a, b], WATERSIDE.pieceStep).map(([from, to], piece, all) => ({ ...look, a: from, b: to, out, start: starts[index] + (lengths[index] * piece) / all.length }));
  });
}

function streamEdges({ a, b }, half) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (length === 0) return [];
  const dir = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  const left = [-dir[1], dir[0]];
  const look = { ...STREAM_LOOK, start: 0 };
  const sides = SIDES.map((side) => ({ ...look, a: shifted(a, left, side * half), b: shifted(b, left, side * half), out: [left[0] * side, left[1] * side] }));
  const ends = [[a, -1], [b, 1]].map(([point, way]) => ({ ...look, a: shifted(point, left, half), b: shifted(point, left, -half), out: [dir[0] * way, dir[1] * way], joint: point }));
  return [...sides, ...ends];
}

function sortEdges(edges, { inPit, inSea, inSand }, within) {
  const sandy = (mid, out, sea) => inSand(...shifted(mid, out, SHORE.probe)) || (sea && AROUND.some((way) => inSand(...shifted(mid, way, SHORE.bankReach))));
  const tagged = edges
    .map((edge) => ({ edge, mid: midOf(edge.a, edge.b) }))
    .filter(({ mid }) => within(mid[0], mid[1]))
    .filter(({ edge, mid }) => inPit(...shifted(mid, edge.out, -WATERSIDE.probes[0])))
    .map(({ edge, mid }) => ({ edge, mid, beyond: WATERSIDE.probes.map((reach) => shifted(mid, edge.out, reach)) }))
    .map(({ edge, mid, beyond }) => ({ edge, mid, wet: beyond.some(([x, z]) => inPit(x, z)), sea: inSea(...beyond.at(-1)) }));
  return {
    banks: tagged.filter(({ wet }) => !wet).map(({ edge, mid, sea }) => ({ ...edge, sea, ...(sandy(mid, edge.out, sea) ? SAND_LOOK : {}) })),
    seams: tagged.filter(({ wet }) => wet).map(({ edge }) => edge),
  };
}

function straighten(run) {
  const { same, landing } = WATERSIDE.span;
  const beams = run.reduce((found, piece) => {
    const last = found.at(-1);
    const joined = last && Math.abs(last.dir[0] - piece.dir[0]) + Math.abs(last.dir[1] - piece.dir[1]) < same && Math.hypot(last.b[0] - piece.a[0], last.b[1] - piece.a[1]) < same;
    return joined ? [...found.slice(0, -1), { ...last, b: piece.b }] : [...found, { a: piece.a, b: piece.b, dir: piece.dir }];
  }, []);
  return beams.map((beam, index) => ({
    ...beam,
    a: index === 0 ? shifted(beam.a, beam.dir, -landing) : beam.a,
    b: index === beams.length - 1 ? shifted(beam.b, beam.dir, landing) : beam.b,
  }));
}

function spansOf(road, index, inPit, within, joined) {
  const profile = profileOf(road);
  if (!profile?.walkable) return [];
  const runs = runsOf(offsetPieces(road.line, 0, WATERSIDE.span.step), (piece) => inPit(...piece.mid)).filter((run) => run.some(({ mid }) => within(mid[0], mid[1])));
  return runs.map((run) => ({ index, name: road.name ?? null, half: reachOf(profile), beams: straighten(run), gates: [run[0].a, run.at(-1).b], dead: deadEnds(road, run, joined) }));
}

export function surveyWaterside(plan) {
  const water = surveyWater(plan);
  const raw = pitTests(water);
  const limit = plan.size / 2 + WATERSIDE.reach;
  const within = withinLimit(plan, limit);
  const joined = junctionCounter(plan.roads);
  const quays = surveyQuays(plan, water, raw.inPit, within, joined);
  const inPit = (x, z) => raw.inPit(x, z) && !quays.inFill(x, z);
  const edges = [...water.pools.filter((pool) => !pool.sea).flatMap(poolEdges), ...water.streams.filter((stream) => !stream.wash).flatMap((stream) => streamEdges(stream, water.half)), ...quays.edges];
  const sorted = sortEdges(edges, { inPit, inSea: raw.inSea, inSand: raw.inSand }, within);
  const [banks, seams] = [uprightBanks(sorted.banks, plan.reaches), sorted.seams];
  const spans = banks.length > 0 ? plan.roads.flatMap((road, index) => spansOf(road, index, inPit, within, joined)) : [];
  const gates = [...spans.flatMap((span) => span.gates.map((at) => ({ at, half: span.half }))), ...quays.gates];
  const deepest = banks.reduce((most, bank) => Math.max(most, bank.drop), 0);
  return { water, inPit, inFill: quays.inFill, fills: quays.fills, banks, seams, spans, gates, deepest };
}
