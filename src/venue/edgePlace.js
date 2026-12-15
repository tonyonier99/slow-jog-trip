import { closestOnSegment, segmentsOf } from "../city/planMath.js";
import { EDGE, PALISADE, RAILING, STAND_BACK, WALK } from "./edgeConfig.js";
import { createSpace } from "./perimeterSpace.js";
import { STANDS } from "./venueKitConfig.js";

const circle = (x, z, radius) => ({ x, z, radius });
const lerp = (a, b, share) => [a[0] + (b[0] - a[0]) * share, a[1] + (b[1] - a[1]) * share];

function stations(from, to, step) {
  const count = Math.max(1, Math.round((to - from) / step));
  return Array.from({ length: count + 1 }, (_, index) => from + ((to - from) * index) / count);
}

function splitRuns(points, keep) {
  return points
    .reduce((runs, point) => (keep(point) ? [...runs.slice(0, -1), [...runs[runs.length - 1], point]] : [...runs, []]), [[]])
    .filter((run) => run.length >= RAILING.minPosts);
}

function stopsAlong(points, every, radius) {
  return segmentsOf(points).flatMap(([a, b], index) => {
    const count = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / every));
    return Array.from({ length: count + (index === points.length - 2 ? 1 : 0) }, (_, at) => lerp(a, b, at / count)).map(([x, z]) => circle(x, z, radius));
  });
}

function groundRails(track, specs, space, gates) {
  const open = ([x, z]) => gates.every((gate) => Math.hypot(gate.x - x, gate.z - z) >= gate.reach + RAILING.gateGap) && !space.blocked(x, z, RAILING.radius);
  return specs.flatMap((spec) => splitRuns(stations(spec.from, spec.to, RAILING.postEvery).map((along) => track.rib(along, spec.offset)), open).map((points) => ({ points, lift: spec.lift })));
}

function terraceRails(track, arcs) {
  const { tread, riser } = STANDS.terrace;
  return arcs.map((arc) => ({ points: arc.stations.map((along) => track.rib(along, arc.inner + arc.rows * tread - RAILING.post[0])), lift: arc.rows * riser }));
}

function palisadeOf(track, spec) {
  const [from, to] = [track.world(...spec.from), track.world(...spec.to)];
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const posts = stations(0, length, PALISADE.postEvery).map((at) => lerp(from, to, at / length));
  return { from, to, length, posts, yaw: Math.atan2(-(to[1] - from[1]), to[0] - from[0]) };
}

export function standFrame(stand) {
  const [cos, sin] = [Math.cos(stand.yaw), Math.sin(stand.yaw)];
  return { x: stand.x, z: stand.z, yaw: stand.yaw, spot: (lx, lz) => [stand.x + lx * cos + lz * sin, stand.z - lx * sin + lz * cos] };
}

const localBox = (frame, [x0, x1], [z0, z1]) => [frame.spot(x0, z0), frame.spot(x1, z0), frame.spot(x1, z1), frame.spot(x0, z1)];

function standBackSolids(frame) {
  const { face, wingFace, skin, entry, vending, planters, planter } = STAND_BACK;
  const front = face + skin.proud;
  return [
    localBox(frame, [entry.from, entry.to], [face, front + entry.steps * entry.tread]),
    localBox(frame, [vending.x - vending.size[0] / 2, vending.x + vending.size[0] / 2], [face, front + vending.size[2]]),
    ...planters.map(({ from, to }) => localBox(frame, [from, to], [wingFace, wingFace + planter.depth])),
  ];
}

function shrubsOf(frame) {
  const { wingFace, planters, planter } = STAND_BACK;
  return planters.flatMap(({ from, to }, row) =>
    stations(from + planter.shrubEvery / 2, to - planter.shrubEvery / 2, planter.shrubEvery).map((lx, index) => {
      const [x, z] = frame.spot(lx, wingFace + planter.depth / 2);
      return { x, z, yaw: (index * 2.39 + row) % (Math.PI * 2), scale: planter.shrubScale, tint: planter.tints[index % planter.tints.length] };
    }),
  );
}

export function edgeOf(venueId, layout, plan, gates) {
  const spec = EDGE[venueId];
  if (!spec) return null;
  const space = createSpace(layout, plan);
  const { track } = layout;
  const ground = groundRails(track, spec.railings, space, gates);
  const palisade = spec.palisade ? palisadeOf(track, spec.palisade) : null;
  const stand = layout.stands[spec.standBack] ?? null;
  const frame = stand ? standFrame(stand) : null;
  const walk = frame && spec.lane ? walkOf(plan, spec.lane, stand, frame, space) : null;
  const solids = frame ? standBackSolids(frame) : [];
  return Object.freeze({
    rails: [...ground, ...(spec.terraceRails ? terraceRails(track, layout.arcs) : [])],
    palisade,
    stand: frame ? { x: frame.x, z: frame.z, yaw: frame.yaw, length: stand.length, centre: stand.centre } : null,
    walk,
    shrubs: frame ? shrubsOf(frame) : [],
    trees: walk ? walk.trees : [],
    solids,
    obstacles: [...ground.flatMap((run) => stopsAlong(run.points, RAILING.stopEvery, RAILING.radius)), ...(palisade ? stopsAlong([palisade.from, palisade.to], PALISADE.stopEvery, PALISADE.radius) : [])],
  });
}

function measure(line) {
  return line.reduce((sums, point, index) => [...sums, index === 0 ? 0 : sums[index - 1] + Math.hypot(point[0] - line[index - 1][0], point[1] - line[index - 1][1])], []);
}

function project(line, sums, [x, z]) {
  return segmentsOf(line).reduce((best, [a, b], index) => {
    const [px, pz] = closestOnSegment(x, z, a, b);
    const gap = Math.hypot(px - x, pz - z);
    return gap < best.gap ? { gap, at: sums[index] + Math.hypot(px - a[0], pz - a[1]) } : best;
  }, { gap: Infinity, at: 0 }).at;
}

function pointAt(line, sums, at) {
  const index = Math.max(0, Math.min(line.length - 2, sums.findIndex((sum, slot) => slot > 0 && sum >= at) - 1));
  const [a, b] = [line[index], line[index + 1]];
  const length = sums[index + 1] - sums[index];
  const [dx, dz] = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  return { at: lerp(a, b, (at - sums[index]) / length), dir: [dx, dz] };
}

function walkOf(plan, laneSpec, stand, frame, space) {
  const road = plan.roads.find((item) => item.name === laneSpec.name && item.class === laneSpec.class);
  if (!road) throw new Error(`場地外緣找不到「${laneSpec.name}」這條路`);
  const line = road.line;
  const sums = measure(line);
  const ends = [-1, 1].map((sign) => frame.spot((sign * stand.length) / 2, STAND_BACK.wingFace));
  const endMarks = ends.map((point) => project(line, sums, point));
  const marks = [...endMarks].sort((a, b) => a - b);
  const [from, to] = [Math.max(0, marks[0] - laneSpec.beyond), Math.min(sums[sums.length - 1], marks[1] + laneSpec.beyond)];
  const probe = pointAt(line, sums, (marks[0] + marks[1]) / 2);
  const toStand = [frame.x - probe.at[0], frame.z - probe.at[1]];
  const side = Math.sign(probe.dir[0] * toStand[1] - probe.dir[1] * toStand[0]) || 1;
  const offsetAt = (at, offset) => {
    const { at: [x, z], dir } = pointAt(line, sums, at);
    return [x - dir[1] * side * offset, z + dir[0] * side * offset];
  };
  const steps = [...new Set([from, ...sums.filter((sum) => sum > from && sum < to), to])];
  const { edgeFromLane, width, trees } = WALK;
  const strip = steps.map((at) => [offsetAt(at, edgeFromLane), offsetAt(at, edgeFromLane + width)]);
  const plaza = [ends[0], ends[1], ...[1, 0].map((index) => offsetAt(endMarks[index], edgeFromLane + width - WALK.plazaReach))];
  const skip = [marks[0] - trees.frontageGrow, marks[1] + trees.frontageGrow];
  const treeSpots = stations(from, to, trees.every)
    .filter((at) => at < skip[0] || at > skip[1])
    .map((at) => offsetAt(at, trees.offset))
    .filter(([x, z]) => !space.blocked(x, z, trees.clear));
  return { strip, plaza, kerb: steps.map((at) => offsetAt(at, edgeFromLane)), trees: treeSpots };
}

export const withEdgeTrees = (plan, edge) => (edge ? { ...plan, points: [...plan.points, ...edge.trees.map((at) => ({ kind: "tree", at }))] } : plan);
