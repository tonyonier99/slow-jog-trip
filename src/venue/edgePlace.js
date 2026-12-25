import { hash, pointsAlong, segmentsOf } from "../city/planMath.js";
import { EDGE, MESH_FENCE, PALISADE, RAILING, STAND_BACK, STONE_WALL, WALK } from "./edgeConfig.js";
import { alongOf, spot } from "../city/minquanFrame.js";
import { medianIslands } from "./minquanMedian.js";
import { createSpace } from "./perimeterSpace.js";
import { ROAD_WALL } from "./roadWallConfig.js";
import { profileAt } from "./roadWall.js";
import { STANDS } from "./venueKitConfig.js";
import { QUALITY } from "../quality.js";
import { YARD_WALLS } from "./meilunStreetside.js";
import { standEndSolids } from "./standEnd.js";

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
  return specs.flatMap((spec) => splitRuns(stations(spec.from, spec.to, RAILING.postEvery).map((along) => track.rib(along, spec.offset)), open).map((points) => ({ points, lift: spec.lift, wall: spec.wall ?? null })));
}

function terraceRails(track, arcs) {
  const { tread, riser } = STANDS.terrace;
  return arcs.map((arc) => ({ points: arc.stations.map((along) => track.rib(along, arc.inner + arc.rows * tread - RAILING.post[0])), lift: arc.rows * riser }));
}

function outwardOf(track, from, to, length) {
  const [nx, nz] = [(to[1] - from[1]) / length, -(to[0] - from[0]) / length];
  const [cx, cz] = track.world(0, 0);
  const sign = Math.sign(nx * ((from[0] + to[0]) / 2 - cx) + nz * ((from[1] + to[1]) / 2 - cz)) || 1;
  return [nx * sign, nz * sign];
}

function palisadeOf(track, spec) {
  const [from, to] = [track.world(...spec.from), track.world(...spec.to)];
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const posts = stations(0, length, PALISADE.postEvery).map((at) => lerp(from, to, at / length));
  return { from, to, length, posts, yaw: Math.atan2(-(to[1] - from[1]), to[0] - from[0]), height: spec.height ?? PALISADE.height, roadWall: Boolean(spec.roadWall), out: outwardOf(track, from, to, length) };
}

function roadWallStops(palisade) {
  if (!palisade?.roadWall) return [];
  const { back, depth, stop } = ROAD_WALL.seat;
  const shift = back + depth - stop.radius;
  const [ox, oz] = palisade.out;
  const line = (by) => [palisade.from, palisade.to].map(([x, z]) => [x + ox * by, z + oz * by]);
  const { berm } = ROAD_WALL;
  const toe = (along) => {
    const by = -(ROAD_WALL.depth / 2 + profileAt(berm.widths, along) - berm.stop);
    const [x, z] = lerp(palisade.from, palisade.to, along / palisade.length);
    return circle(x + ox * by, z + oz * by, berm.stop);
  };
  const bermStops = berm ? stations(0, palisade.length, stop.every).map(toe) : [];
  return [...stopsAlong(line(shift), stop.every, stop.radius), ...bermStops];
}

function palmPits(palisade, palms) {
  if (!palisade?.roadWall) return [];
  const [ox, oz] = palisade.out;
  const [dx, dz] = [(palisade.to[0] - palisade.from[0]) / palisade.length, (palisade.to[1] - palisade.from[1]) / palisade.length];
  const offsetOf = ([x, z]) => (x - palisade.from[0]) * ox + (z - palisade.from[1]) * oz;
  const alongOf = ([x, z]) => (x - palisade.from[0]) * dx + (z - palisade.from[1]) * dz;
  return palms.filter((palm) => offsetOf(palm) > 0 && offsetOf(palm) < ROAD_WALL.pit.reach && alongOf(palm) > 0 && alongOf(palm) < palisade.length).map(([x, z]) => ({ x, z, yaw: palisade.yaw }));
}

export function standFrame(stand) {
  const [cos, sin] = [Math.cos(stand.yaw), Math.sin(stand.yaw)];
  return { x: stand.x, z: stand.z, yaw: stand.yaw, spot: (lx, lz) => [stand.x + lx * cos + lz * sin, stand.z - lx * sin + lz * cos] };
}

const localBox = (frame, [x0, x1], [z0, z1]) => [frame.spot(x0, z0), frame.spot(x1, z0), frame.spot(x1, z1), frame.spot(x0, z1)];

function standBackSolids(frame) {
  const { face, wingFace, steps, ramps, wing: { door, stair }, fence, planters, planter } = STAND_BACK;
  const reach = ramps.map(({ side, reach: by }) => side * (steps.deck + by));
  const stairHalf = stair.wide / 2 + stair.cheek;
  return [
    localBox(frame, reach, [face, face + steps.podium]),
    localBox(frame, [-steps.half - 0.3, steps.half + 0.3], [face, face + steps.podium + steps.count * steps.tread]),
    ...stair.xs.map((x) => localBox(frame, [x - stairHalf, x + stairHalf], [wingFace, wingFace + stair.deck + (door.level / stair.rise) * stair.tread])),
    ...standEndSolids().map((ring) => ring.map(([x, z]) => frame.spot(x, z))),
    localBox(frame, [fence.from, fence.to], [wingFace, fence.z + fence.post]),
    ...planters.map(({ from, to }) => localBox(frame, [from, to], [wingFace, wingFace + planter.depth])),
  ];
}

function shrubsOf(frame) {
  const { wingFace, planters, clumps, planter } = STAND_BACK;
  const beds = [...planters.map((bed) => ({ ...bed, out: planter.depth / 2 })), ...clumps.map(([from, to, out, scale]) => ({ from, to, out, scale }))];
  return beds.flatMap(({ from, to, out, scale = planter.shrubScale }, row) =>
    stations(from + planter.shrubEvery / 2, to - planter.shrubEvery / 2, planter.shrubEvery).map((lx, index) => {
      const [x, z] = frame.spot(lx, wingFace + out);
      return { x, z, yaw: (index * 2.39 + row) % (Math.PI * 2), scale, tint: planter.tints[index % planter.tints.length] };
    }),
  );
}

function vergeShrubs(verges) {
  const { shrubEvery, shrubScale, tints } = WALK.verge;
  return verges.flatMap(({ line: [a, b] }, row) => {
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return stations(shrubEvery / 2, length - shrubEvery / 2, shrubEvery).map((at, index) => {
      const [x, z] = lerp(a, b, at / length);
      return { x, z, yaw: (index * 2.39 + row) % (Math.PI * 2), scale: shrubScale, tint: tints[index % tints.length] };
    });
  });
}

export function offsetLine(line, by) {
  return line.map((point, index) => {
    const [a, b] = [line[Math.max(0, index - 1)], line[Math.min(line.length - 1, index + 1)]];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [point[0] - ((b[1] - a[1]) / length) * by, point[1] + ((b[0] - a[0]) / length) * by];
  });
}

function rowLine(row, plan) {
  if (row.road) return offsetLine(plan.roads.find((road) => road.name === row.road)?.line ?? [], row.offset ?? 0);
  return [row.from, row.to];
}

function rowPoints(row, space, clear, plan) {
  const line = rowLine(row, plan).filter(([x, z]) => !row.clip || (x >= row.clip[0] && x <= row.clip[1] && z >= row.clip[2] && z <= row.clip[3]));
  return line.length < 2 ? [] : pointsAlong(line, row.every).filter(([x, z]) => !space.blocked(x, z, clear));
}

const keptRows = (rows) => rows.filter((row) => (QUALITY.id === "low" ? !row.fullOnly : !row.lowOnly));
const rowTrees = (plantings, space, plan) => keptRows(plantings?.trees ?? []).flatMap((row) => rowPoints(row, space, plantings.treeClear, plan).map(([x, z]) => [x, z, row.scale ?? null, row.kit ?? null, null, row.pit ?? null]));

function scattered(row, index, [x, z], at) {
  if (!row.scatter) return [x, z, row.scale];
  const { shift, scale } = row.scatter;
  const seed = index * 1000 + at;
  const [dx, dz] = [(hash(seed, 41) - 0.5) * 2 * shift, (hash(seed, 42) - 0.5) * 2 * shift];
  return [x + dx, z + dz, row.scale * (scale[0] + (scale[1] - scale[0]) * hash(seed, 43))];
}

const pickTint = (tints, at) => tints[at % tints.length];

function rowShrubs(plantings, space, plan) {
  return keptRows(plantings?.shrubs ?? []).flatMap((row, index) =>
    rowPoints(row, space, plantings.shrubClear, plan)
      .map((point, at) => [scattered(row, index, point, at), at])
      .filter(([[x, z]]) => !row.scatter || !space.blocked(x, z, plantings.shrubClear))
      .map(([[x, z, scale], at]) => ({ x, z, yaw: (at * 2.39 + index) % (Math.PI * 2), scale, tint: pickTint(row.tints ?? plantings.tints, at), ...(row.dim ? { dim: row.dim } : {}) })),
  );
}

function gratesAlong(line, spec) {
  if (line.length < 2) return [];
  const { every, pair = 0, wide = null } = typeof spec === "number" ? { every: spec } : spec;
  const [a, b] = [line[0], line[line.length - 1]];
  const yaw = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
  const [dx, dz] = [Math.cos(yaw), -Math.sin(yaw)];
  const shifts = pair ? [-pair / 2, pair / 2] : [0];
  return pointsAlong(line, every).flatMap(([x, z]) => shifts.map((by) => ({ x: x + dx * by, z: z + dz * by, yaw, wide })));
}

const inClip = (clip, holes = []) => ([x, z]) => x >= clip[0] && x <= clip[1] && z >= clip[2] && z <= clip[3] && holes.every(([hx, hz, radius]) => Math.hypot(x - hx, z - hz) > radius);

function roadSpots(run, from, to, across = null) {
  const alongs = run.reduce((sums, point, index) => [...sums, index === 0 ? 0 : sums[index - 1] + Math.hypot(point[0] - run[index - 1][0], point[1] - run[index - 1][1])], []);
  return alongs.map((along) => (across ? [[from * across, along], [to * across, along]] : [[along, from], [along, to]]));
}

function walkRuns(stations, inside, meets) {
  const runs = splitRuns(stations, inside);
  if (!meets) return runs;
  return runs.map((run) => [...run, ...stations.slice(stations.indexOf(run[run.length - 1]) + 1).slice(0, 1)]);
}

function sideWalksOf(specs, plan) {
  return keptRows(specs ?? []).flatMap(({ road, path = null, from, to, clip, holes, tint = null, kerb = true, grates = 0, paving = null, lift = WALK.lift, meets = false, stone = null }) =>
    (path ? [{ line: path }] : plan.roads.filter((item) => item.name === road))
      .flatMap((item) => walkRuns([...pointsAlong(item.line, WALK.sideStep), item.line[item.line.length - 1]], inClip(clip, holes), meets))
      .map((run) => {
        const [inner, outer] = [offsetLine(run, from), offsetLine(run, to)];
        return { strip: inner.map((point, index) => [point, outer[index]]), spots: roadSpots(run, from, to, paving?.across), kerb: kerb && !stone ? inner : [], stone: stone ? { line: inner, side: Math.sign(to - from), spec: stone } : null, tint, paving, lift, grates: grates ? gratesAlong(offsetLine(run, from - WALK.grate.inset), grates) : [] };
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
  const walk = frame && spec.lane ? walkOf(spec.lane, stand, frame) : null;
  const solids = frame ? [...standBackSolids(frame), ...(walk ? walk.verges.map(({ ring }) => ring) : [])] : [];
  return Object.freeze({
    rails: [...ground, ...(spec.terraceRails ? terraceRails(track, layout.arcs.filter((arc) => !arc.deck)) : [])],
    palisade,
    palmPits: palmPits(palisade, [...layout.palms, ...layout.coconuts]),
    stand: frame ? { x: frame.x, z: frame.z, yaw: frame.yaw, length: stand.length, centre: stand.centre } : null,
    walk,
    sideWalks: sideWalksOf(spec.walks, plan),
    shrubs: [...(frame ? [...shrubsOf(frame), ...(walk && QUALITY.id === "low" ? vergeShrubs(walk.verges) : [])] : []), ...rowShrubs(spec.plantings, space, plan)],
    trees: rowTrees(spec.plantings, space, plan),
    bikePaths: spec.bikePath ? plan.roads.filter((road) => road.name === spec.bikePath.name).map((road) => road.line) : [],
    solids,
    stoneWalls: spec.stoneWalls ?? [],
    yardWalls: keptRows(spec.yardWalls ?? []),
    drives: spec.drives ?? [],
    kerbGaps: spec.kerbGaps ?? [],
    obstacles: [
      ...ground.flatMap((run) => stopsAlong(run.points, RAILING.stopEvery, RAILING.radius)),
      ...(palisade ? stopsAlong([palisade.from, palisade.to], PALISADE.stopEvery, PALISADE.radius) : []),
      ...roadWallStops(palisade),
      ...(spec.stoneWalls ?? []).flatMap(({ line }) => stopsAlong(line, STONE_WALL.stopEvery, STONE_WALL.radius)),
      ...keptRows(spec.yardWalls ?? []).flatMap(({ line, kind }) => stopsAlong(line, YARD_WALLS[kind].stopEvery, YARD_WALLS[kind].radius)),
      ...(spec.meshFences ?? []).flatMap(({ lines }) => lines.flatMap((line) => stopsAlong(line, MESH_FENCE.stopEvery, MESH_FENCE.radius))),
    ],
  });
}

function walkOf({ islands, openings, section, beds, reach, kind, plaza, trees, lampFoot }, stand, frame) {
  const { rings, noses, grounds, kerbs } = medianIslands(islands, section);
  const ends = [-1, 1].map((sign) => frame.spot((sign * stand.length) / 2, STAND_BACK.wingFace));
  const strip = [reach[0], reach[1]].map((a) => [spot(a, section.kerb), spot(a, section.kerb + WALK.width)]);
  const front = ends.map((point) => spot(alongOf(point)[0], section.kerb + plaza)).reverse();
  return {
    strip,
    plaza: [...ends, ...front],
    kerb: strip.map(([inner]) => inner),
    median: rings,
    grounds: grounds.map((ground) => ({ kind, ...ground })),
    opening: { rings: openings, hole: null },
    medianKerbs: kerbs,
    medianStone: section.stone,
    lampFoot,
    trees,
    verges: beds.map(bedOf),
  };
}

const middleOf = (a, b) => lerp(a, b, 0.5);
const bedOf = (ring) => ({ ring, line: [middleOf(ring[0], ring[3]), middleOf(ring[1], ring[2])], depth: Math.hypot(ring[3][0] - ring[0][0], ring[3][1] - ring[0][1]) });

export const withEdgeTrees = (plan, edge) => (edge ? { ...plan, points: [...plan.points, ...edge.trees.map(([x, z, scale, kit, squash]) => ({ kind: "tree", at: [x, z], ...(scale ? { scale } : {}), ...(kit ? { kit } : {}), ...(squash ? { squash } : {}) }))] } : plan);

const withEdgeCourts = (plan, venueId) => (EDGE[venueId]?.courts ? { ...plan, courts: [...plan.courts, ...EDGE[venueId].courts] } : plan);

export const withEdgeAreas = (plan, venueId) => withEdgeCourts(EDGE[venueId]?.areas ? { ...plan, areas: [...plan.areas, ...keptRows(EDGE[venueId].areas)] } : plan, venueId);

export const withEdgeGreens = (plan, edge) => (edge?.walk ? { ...plan, areas: [...plan.areas, ...edge.walk.grounds] } : plan);
