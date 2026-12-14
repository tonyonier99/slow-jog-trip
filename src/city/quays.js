import { insideRing } from "./planMath.js";
import { deadEnds, offsetPieces, profileOf, reachOf, runsOf } from "./roadProfile.js";
import { addRing, createBoxIndex } from "./spatialIndex.js";
import { cutLine, poolAt, poolLook, STREAM_LOOK } from "./waterPlan.js";
import { WATERSIDE } from "./watersideConfig.js";

const SIDES = Object.freeze([1, -1]);
const shifted = ([x, z], [nx, nz], by) => [x + nx * by, z + nz * by];
const leftOf = ({ dir }) => [-dir[1], dir[0]];
const lengthOf = ({ a, b }) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const middle = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];

function dryWithin(piece, side, inPit) {
  const { probe, reach, clear } = WATERSIDE.quay;
  const normal = leftOf(piece);
  for (let distance = probe; distance <= reach + clear; distance += probe) {
    if (!inPit(...shifted(piece.mid, normal, distance * side))) return distance;
  }
  return Infinity;
}

function hugOf(run, inPit) {
  const { reach, clear, steady, share } = WATERSIDE.quay;
  const [left, right] = SIDES.map((side) => run.map((piece) => dryWithin(piece, side, inPit)));
  const [near, far, side] = middle(left) <= middle(right) ? [left, right, 1] : [right, left, -1];
  const typical = middle(near);
  if (typical > reach || middle(far) < typical + clear) return null;
  const calm = near.filter((distance) => Math.abs(distance - typical) <= steady).length;
  return calm >= near.length * share ? { side, typical, near } : null;
}

function landReach({ typical, near }) {
  const limit = typical + WATERSIDE.quay.wander;
  const close = near.map((distance) => distance <= limit);
  return near.map((distance, index) => {
    if (close[index]) return distance;
    return (close[index - 1] ?? true) && (close[index + 1] ?? true) ? typical : null;
  });
}

function stretchesOf(run, inPit, [deadStart, deadEnd]) {
  const hug = hugOf(run, inPit);
  if (!hug) return [];
  const lands = landReach(hug);
  const paired = run.map((piece, index) => ({ piece, land: lands[index], index }));
  return runsOf(paired, ({ land }) => land !== null).map((stretch) => ({
    side: hug.side,
    pieces: stretch.map(({ piece }) => piece),
    lands: stretch.map(({ land }) => land),
    dead: [deadStart && stretch[0].index === 0, deadEnd && stretch.at(-1).index === run.length - 1],
  }));
}

function mitreOf(before, after) {
  const { mitreFloor, mitreLimit } = WATERSIDE.quay;
  const sum = [before[0] + after[0], before[1] + after[1]];
  const length = Math.hypot(sum[0], sum[1]);
  if (length < mitreFloor) return after;
  const stretch = Math.min(mitreLimit, 2 / length) / length;
  return [sum[0] * stretch, sum[1] * stretch];
}

function railsOf({ side, pieces, lands }, half) {
  const { landLap, endLap } = WATERSIDE.quay;
  const normals = pieces.map(leftOf);
  const last = pieces.length - 1;
  return Array.from({ length: pieces.length + 1 }, (_, index) => {
    const [before, after] = [Math.max(index - 1, 0), Math.min(index, last)];
    const at = index === 0 ? shifted(pieces[0].a, pieces[0].dir, -endLap) : index > last ? shifted(pieces[last].b, pieces[last].dir, endLap) : pieces[index].a;
    const normal = before === after ? normals[after] : mitreOf(normals[before], normals[after]);
    const reach = Math.max(lands[before], lands[after]) + landLap;
    return { land: shifted(at, normal, side * reach), water: shifted(at, normal, -side * half) };
  });
}

function faceEdges({ rail, inward }, look) {
  const pieces = cutLine([rail.land, rail.water], WATERSIDE.quay.probe);
  const length = lengthOf({ a: rail.land, b: rail.water }) / pieces.length;
  return pieces.map(([a, b], index) => ({ ...look, quay: true, a, b, out: inward, start: index * length }));
}

function quayOf(stretch, half, water) {
  const { side, pieces } = stretch;
  const rails = railsOf(stretch, half);
  const pool = poolAt(water.pools, ...pieces[Math.floor(pieces.length / 2)].mid);
  const look = pool ? poolLook(pool) : STREAM_LOOK;
  const starts = pieces.reduce((sums, piece) => [...sums, sums.at(-1) + lengthOf(piece)], [0]);
  const ends = [
    { rail: rails[0], inward: pieces[0].dir, at: pieces[0].a, dead: stretch.dead[0], look },
    { rail: rails.at(-1), inward: pieces.at(-1).dir.map((value) => -value), at: pieces.at(-1).b, dead: stretch.dead[1], look },
  ];
  return {
    ends,
    fills: pieces.map((_, index) => [rails[index].land, rails[index + 1].land, rails[index + 1].water, rails[index].water]),
    edges: [
      ...pieces.map((piece, index) => ({ ...look, quay: true, a: rails[index].water, b: rails[index + 1].water, out: leftOf(piece).map((value) => value * side), start: starts[index] })),
      ...ends.flatMap((end) => faceEdges(end, look)),
    ],
    gates: ends.filter((end) => !end.dead).map(({ at }) => ({ at, half, quay: true })),
  };
}

function landward(a, b, towards) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const normal = [-(b[1] - a[1]) / length, (b[0] - a[0]) / length];
  return normal[0] * towards[0] + normal[1] * towards[1] >= 0 ? normal : [-normal[0], -normal[1]];
}

function jointsOf(quays) {
  const met = new Map();
  quays.flatMap((quay) => quay.ends).forEach((end) => {
    const key = end.at.map((value) => value.toFixed(WATERSIDE.quay.nodeDigits)).join(",");
    met.set(key, [...(met.get(key) ?? []), end]);
  });
  return [...met.values()].filter((ends) => ends.length === 2).map(([first, second]) => {
    const [a, b] = [first.rail.water, second.rail.water];
    const apart = Math.hypot(b[0] - a[0], b[1] - a[1]) > WATERSIDE.quay.jointFloor;
    const towards = [first.rail.land[0] - a[0] + second.rail.land[0] - b[0], first.rail.land[1] - a[1] + second.rail.land[1] - b[1]];
    return {
      fill: [first.rail.land, a, b, second.rail.land],
      edges: apart ? [{ ...first.look, quay: true, a, b, out: landward(a, b, towards), start: 0 }] : [],
    };
  });
}

function bridged(pieces, wet) {
  const dry = runsOf(pieces.map((piece, index) => ({ piece, index })), ({ index }) => !wet[index]);
  const short = dry.filter((gap) => gap[0].index > 0 && gap.at(-1).index < pieces.length - 1 && gap.reduce((sum, { piece }) => sum + lengthOf(piece), 0) <= WATERSIDE.quay.gap);
  const closed = new Set(short.flatMap((gap) => gap.map(({ index }) => index)));
  return wet.map((flag, index) => flag || closed.has(index));
}

function wetRuns(road, inPit) {
  const pieces = offsetPieces(road.line, 0, WATERSIDE.span.step);
  const kept = bridged(pieces, pieces.map((piece) => inPit(...piece.mid)));
  return runsOf(pieces.map((piece, index) => ({ piece, index })), ({ index }) => kept[index]).map((run) => run.map(({ piece }) => piece));
}

function fillFinder(fills) {
  const index = createBoxIndex(WATERSIDE.indexCell);
  fills.forEach((ring) => addRing(index, ring));
  return (x, z) => index.at(x, z).some((ring) => insideRing(x, z, ring));
}

export function surveyQuays(plan, water, inPit, limit, joined) {
  const within = (run) => run.some(({ mid }) => Math.abs(mid[0]) <= limit && Math.abs(mid[1]) <= limit);
  const quays = plan.roads.flatMap((road) => {
    const profile = profileOf(road);
    if (!profile?.walkable || road.deck) return [];
    const runs = wetRuns(road, inPit).filter(within);
    return runs.flatMap((run) => stretchesOf(run, inPit, deadEnds(road, run, joined))).map((stretch) => quayOf(stretch, reachOf(profile), water));
  });
  const joints = jointsOf(quays);
  const fills = [...quays.flatMap((quay) => quay.fills), ...joints.map((joint) => joint.fill)];
  return { fills, edges: [...quays.flatMap((quay) => quay.edges), ...joints.flatMap((joint) => joint.edges)], gates: quays.flatMap((quay) => quay.gates), inFill: fillFinder(fills) };
}
