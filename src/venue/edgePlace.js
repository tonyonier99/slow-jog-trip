import { closestOnSegment, hash, insideRing, pointsAlong, segmentsOf } from "../city/planMath.js";
import { EDGE, MESH_FENCE, PALISADE, RAILING, STAND_BACK, STONE_WALL, WALK } from "./edgeConfig.js";
import { createSpace } from "./perimeterSpace.js";
import { ROAD_WALL } from "./roadWallConfig.js";
import { STANDS } from "./venueKitConfig.js";
import { QUALITY } from "../quality.js";
import { YARD_WALLS } from "./meilunStreetside.js";

const MEDIAN_SALT = 67;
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

// 規則見 docs/技術規範.md 第 9 節第 141 條（座椅牆前緣的擋點、椰子樹穴）。
function roadWallStops(palisade) {
  if (!palisade?.roadWall) return [];
  const { back, depth, stop } = ROAD_WALL.seat;
  const shift = back + depth - stop.radius;
  const [ox, oz] = palisade.out;
  const line = (by) => [palisade.from, palisade.to].map(([x, z]) => [x + ox * by, z + oz * by]);
  const { berm } = ROAD_WALL;
  const bermStops = berm ? stopsAlong(line(-(ROAD_WALL.depth / 2 + berm.width - berm.stop)), stop.every, berm.stop) : [];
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

// 規則見 docs/技術規範.md 第 9 節第 197 條（平台、斜坡、西南翼門前台階、東北翼鐵欄都擋得住）。
function standBackSolids(frame) {
  const { face, wingFace, steps, ramp, wing: { door }, fence, planters, planter } = STAND_BACK;
  const reach = steps.deck + ramp.reach;
  const doorHalf = door.size[0] / 2 + door.wall[0] * 1.5;
  return [
    localBox(frame, [-reach, reach], [face, face + steps.podium]),
    localBox(frame, [-steps.half - door.wall[0], steps.half + door.wall[0]], [face, face + steps.podium + steps.count * steps.tread]),
    localBox(frame, [door.x - doorHalf, door.x + doorHalf], [wingFace, wingFace + door.deck + door.level / door.rise * door.tread]),
    localBox(frame, [fence.from, fence.to], [wingFace, fence.z + fence.post]),
    ...planters.map(({ from, to }) => localBox(frame, [from, to], [wingFace, wingFace + planter.depth])),
  ];
}

function shrubsOf(frame) {
  const { wingFace, planters, planter } = STAND_BACK;
  return planters.flatMap(({ from, to, scale = planter.shrubScale }, row) =>
    stations(from + planter.shrubEvery / 2, to - planter.shrubEvery / 2, planter.shrubEvery).map((lx, index) => {
      const [x, z] = frame.spot(lx, wingFace + planter.depth / 2);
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

// 規則見 docs/技術規範.md 第 9 節第 173 條（row.scatter：每株前後左右錯開、大小不一；沒設照舊排成一直線同大小）。
function scattered(row, index, [x, z], at) {
  if (!row.scatter) return [x, z, row.scale];
  const { shift, scale } = row.scatter;
  const seed = index * 1000 + at;
  const [dx, dz] = [(hash(seed, 41) - 0.5) * 2 * shift, (hash(seed, 42) - 0.5) * 2 * shift];
  return [x + dx, z + dz, row.scale * (scale[0] + (scale[1] - scale[0]) * hash(seed, 43))];
}

function rowShrubs(plantings, space, plan) {
  return keptRows(plantings?.shrubs ?? []).flatMap((row, index) =>
    rowPoints(row, space, plantings.shrubClear, plan)
      .map((point, at) => [scattered(row, index, point, at), at])
      .filter(([[x, z]]) => !row.scatter || !space.blocked(x, z, plantings.shrubClear))
      .map(([[x, z, scale], at]) => ({ x, z, yaw: (at * 2.39 + index) % (Math.PI * 2), scale, tint: plantings.tints[at % plantings.tints.length] })),
  );
}

// 規則見 docs/技術規範.md 第 9 節第 108 條（EDGE.walks 的 grates：沿人行道緣石外側、每隔幾公尺一個溝蓋；沒設就不放）。
function gratesAlong(line, every) {
  if (line.length < 2) return [];
  const [a, b] = [line[0], line[line.length - 1]];
  const yaw = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
  return pointsAlong(line, every).map(([x, z]) => ({ x, z, yaw }));
}

const inClip = (clip, holes = []) => ([x, z]) => x >= clip[0] && x <= clip[1] && z >= clip[2] && z <= clip[3] && holes.every(([hx, hz, radius]) => Math.hypot(x - hx, z - hz) > radius);

// 見 docs/技術規範.md 第 9 節第 220 條「順著路的鋪面」：[沿路走幾公尺, 離路中線幾公尺]。
function roadSpots(run, from, to) {
  const alongs = run.reduce((sums, point, index) => [...sums, index === 0 ? 0 : sums[index - 1] + Math.hypot(point[0] - run[index - 1][0], point[1] - run[index - 1][1])], []);
  return alongs.map((along) => [[along, from], [along, to]]);
}

// 見 docs/技術規範.md 第 9 節第 220 條「順著路的鋪面」：meets 的那一段多走一格，跟下一段鋪面接起來；沒設照舊。
function walkRuns(stations, inside, meets) {
  const runs = splitRuns(stations, inside);
  if (!meets) return runs;
  return runs.map((run) => [...run, ...stations.slice(stations.indexOf(run[run.length - 1]) + 1).slice(0, 1)]);
}

function sideWalksOf(specs, plan) {
  return keptRows(specs ?? []).flatMap(({ road, path = null, from, to, clip, holes, tint = null, kerb = true, grates = 0, paving = null, lift = WALK.lift, meets = false }) =>
    (path ? [{ line: path }] : plan.roads.filter((item) => item.name === road))
      .flatMap((item) => walkRuns([...pointsAlong(item.line, WALK.sideStep), item.line[item.line.length - 1]], inClip(clip, holes), meets))
      .map((run) => {
        const [inner, outer] = [offsetLine(run, from), offsetLine(run, to)];
        return { strip: inner.map((point, index) => [point, outer[index]]), spots: roadSpots(run, from, to), kerb: kerb ? inner : [], tint, paving, lift, grates: grates ? gratesAlong(offsetLine(run, from - WALK.grate.inset), grates) : [] };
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
  const solids = frame ? [...standBackSolids(frame), ...(walk ? walk.verges.map(({ ring }) => ring) : [])] : [];
  return Object.freeze({
    rails: [...ground, ...(spec.terraceRails ? terraceRails(track, layout.arcs) : [])],
    palisade,
    palmPits: palmPits(palisade, [...layout.palms, ...layout.coconuts]),
    stand: frame ? { x: frame.x, z: frame.z, yaw: frame.yaw, length: stand.length, centre: stand.centre } : null,
    walk,
    sideWalks: sideWalksOf(spec.walks, plan),
    shrubs: [...(frame ? [...shrubsOf(frame), ...(walk && QUALITY.id === "low" ? vergeShrubs(walk.verges) : [])] : []), ...rowShrubs(spec.plantings, space, plan), ...(walk ? medianShrubs(walk.median, spec.lane.median?.dress?.shrubs, spec.plantings?.tints ?? WALK.verge.tints) : [])],
    trees: [...(walk ? walk.trees : []), ...rowTrees(spec.plantings, space, plan)],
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

function laneOf(road) {
  return { line: road.line, sums: measure(road.line) };
}

function gapTo(lane, [x, z]) {
  return segmentsOf(lane.line).reduce((best, [a, b]) => {
    const [px, pz] = closestOnSegment(x, z, a, b);
    return Math.min(best, Math.hypot(px - x, pz - z));
  }, Infinity);
}

function lanesOf(plan, laneSpec, frame) {
  const found = plan.roads.filter((item) => item.name === laneSpec.name && item.class === laneSpec.class).map(laneOf);
  if (found.length === 0) throw new Error(`場地外緣找不到「${laneSpec.name}」這條路`);
  const ranked = [...found].sort((a, b) => gapTo(a, [frame.x, frame.z]) - gapTo(b, [frame.x, frame.z]));
  return { near: ranked[0], far: ranked[1] ?? null };
}

function offsetter(lane, side) {
  return (at, offset) => {
    const { at: [x, z], dir } = pointAt(lane.line, lane.sums, at);
    return [x - dir[1] * side * offset, z + dir[0] * side * offset];
  };
}

function vergeOf(offsetAt, endMarks, middle) {
  const { reach, clear, depth } = WALK.verge;
  const along = endMarks.map((mark) => [mark, middle + Math.sign(mark - middle) * clear]).map(([a, b]) => [Math.min(a, b), Math.max(a, b)]);
  return along.map(([a, b]) => ({ ring: [offsetAt(a, reach), offsetAt(b, reach), offsetAt(b, reach + depth), offsetAt(a, reach + depth)], line: [offsetAt(a, reach + depth / 2), offsetAt(b, reach + depth / 2)] }));
}

function walkOf(plan, laneSpec, stand, frame, space) {
  const { near, far } = lanesOf(plan, laneSpec, frame);
  const { sums } = near;
  const ends = [-1, 1].map((sign) => frame.spot((sign * stand.length) / 2, STAND_BACK.wingFace));
  const endMarks = ends.map((point) => project(near.line, sums, point));
  const marks = [...endMarks].sort((a, b) => a - b);
  // 見 docs/技術規範.md 第 9 節第 155 條（lane.stretch：人行道兩頭各自延伸幾公尺；lane.capBack：起頭那端緣石轉過去收邊；沒設照舊）。
  const [back, ahead] = laneSpec.stretch ?? [laneSpec.beyond, laneSpec.beyond];
  const [from, to] = [Math.max(0, marks[0] - back), Math.min(sums[sums.length - 1], marks[1] + ahead)];
  const probe = pointAt(near.line, sums, (marks[0] + marks[1]) / 2);
  const toStand = [frame.x - probe.at[0], frame.z - probe.at[1]];
  const side = Math.sign(probe.dir[0] * toStand[1] - probe.dir[1] * toStand[0]) || 1;
  const offsetAt = offsetter(near, side);
  const steps = [...new Set([from, ...sums.filter((sum) => sum > from && sum < to), to])];
  const { edgeFromLane, shoulder, width } = WALK;
  const kerbAt = edgeFromLane + shoulder;
  const strip = steps.map((at) => [offsetAt(at, kerbAt), offsetAt(at, kerbAt + width)]);
  const verge = steps.map((at) => [offsetAt(at, edgeFromLane), offsetAt(at, kerbAt)]);
  const plaza = [ends[0], ends[1], ...[1, 0].map((index) => offsetAt(endMarks[index], kerbAt + width - WALK.plazaReach))];
  const treeReach = QUALITY.id === "low" ? laneSpec.beyond : laneSpec.treesBeyond ?? laneSpec.beyond;
  const median = cutMedian(openedMedian(far ? medianOf(near, far, space, laneSpec.median?.planting, [Math.max(0, marks[0] - treeReach), Math.min(sums[sums.length - 1], marks[1] + treeReach)]) : { rings: [], trees: [] }, laneSpec.open), laneSpec.cuts);
  const verges = vergeOf(offsetAt, endMarks, project(near.line, sums, [frame.x, frame.z]));
  const medianKerbs = laneSpec.medianKerb ? kerbsAround(median.rings) : [];
  const look = laneSpec.median;
  const trees = look?.tree ? median.trees.map(([x, z]) => [x, z, medianScale(look.tree, [x, z]), look.tree.kit, look.tree.squash]) : median.trees;
  const kerb = [...(laneSpec.capBack ? [offsetAt(from, kerbAt + width)] : []), ...steps.map((at) => offsetAt(at, kerbAt))];
  return { strip, shoulder: verge, plaza, kerb, trees, median: median.rings, medianKind: look?.kind ?? WALK.median.kind, medianTree: look?.tree ?? null, opening: median.opening, medianKerbs, verges };
}

// 規則見 docs/技術規範.md 第 9 節第 115 條。
function kerbsAround(rings) {
  const key = ([x, z]) => `${x.toFixed(2)},${z.toFixed(2)}`;
  const [starts, ends] = [new Set(rings.map((ring) => key(ring[0]))), new Set(rings.map((ring) => key(ring[1])))];
  return rings.flatMap((ring) => [
    [ring[0], ring[1]],
    [ring[2], ring[3]],
    ...(ends.has(key(ring[0])) ? [] : [[ring[3], ring[0]]]),
    ...(starts.has(key(ring[1])) ? [] : [[ring[1], ring[2]]]),
  ]);
}

// 第 119 條：跨過開口邊界的分隔島段切成 open.slice 公尺一小段再判斷（沒設 slice 照舊整段）。
function sliceRing(ring, size) {
  const count = Math.max(1, Math.ceil(Math.hypot(ring[1][0] - ring[0][0], ring[1][1] - ring[0][1]) / size));
  return Array.from({ length: count }, (_, k) => [lerp(ring[0], ring[1], k / count), lerp(ring[0], ring[1], (k + 1) / count), lerp(ring[3], ring[2], (k + 1) / count), lerp(ring[3], ring[2], k / count)]);
}

function slicedAcross(rings, open) {
  if (!open.slice) return rings;
  const straddles = (ring) => new Set(ring.map(([x, z]) => insideRing(x, z, open.ring))).size > 1;
  return rings.flatMap((ring) => (straddles(ring) ? sliceRing(ring, open.slice) : [ring]));
}

// 規則見 docs/技術規範.md 第 9 節第 115 條。
const centre = (ring) => ring.reduce(([x, z], [px, pz]) => [x + px / ring.length, z + pz / ring.length], [0, 0]);

// 見 docs/技術規範.md 第 9 節第 152 條（lane.cuts：側街穿過分隔島的地方整段拿掉，不鋪開口；沒設定照舊）。
function cutOnce(kept, cut) {
  const rings = slicedAcross(kept.rings, cut);
  const gone = (ring) => insideRing(...centre(ring), cut.ring);
  // 見 docs/技術規範.md 第 9 節第 214 條「路口」（cut.pave：拿掉的那段鋪柏油；沒設照舊不鋪）。
  const opening = cut.pave && kept.opening ? { ...kept.opening, rings: [...kept.opening.rings, ...rings.filter(gone)] } : kept.opening;
  return { ...kept, opening, rings: rings.filter((ring) => !gone(ring)), trees: kept.trees.filter(([x, z]) => !insideRing(x, z, cut.ring)) };
}

const cutMedian = (median, cuts = []) => cuts.reduce(cutOnce, median);

function openedMedian({ rings: whole, trees }, open) {
  if (!open) return { rings: whole, trees, opening: null };
  const rings = slicedAcross(whole, open);
  const opened = (ring) => insideRing(...centre(ring), open.ring);
  return { rings: rings.filter((ring) => !opened(ring)), trees: trees.filter(([x, z]) => !insideRing(x, z, open.ring)), opening: { rings: rings.filter(opened), hole: open.ring } };
}

// planting 見 docs/技術規範.md 第 9 節第 214 條「第二輪：分隔島」（樹的株距；沒設照 WALK.median.trees）。
function medianOf(near, far, space, planting, [from, to]) {
  const { edge, every, minWidth } = WALK.median;
  const trees = planting ?? WALK.median.trees;
  const total = near.sums[near.sums.length - 1];
  const pairs = stations(0, total, every).map((at) => {
    const keep = at >= from && at <= to;
    const base = pointAt(near.line, near.sums, at).at;
    const across = pointAt(far.line, far.sums, project(far.line, far.sums, base)).at;
    const span = Math.hypot(across[0] - base[0], across[1] - base[1]);
    return { base, across, span, keep };
  });
  const wide = pairs.filter(({ span }) => span - edge * 2 >= minWidth);
  const inset = ({ base, across, span }, share) => lerp(base, across, share / span);
  const rings = wide.slice(1).map((pair, index) => {
    const last = wide[index];
    return [inset(last, edge), inset(pair, edge), inset(pair, pair.span - edge), inset(last, last.span - edge)];
  }).filter((ring, index) => Math.hypot(wide[index + 1].base[0] - wide[index].base[0], wide[index + 1].base[1] - wide[index].base[1]) <= every * 1.5);
  const spots = wide.filter((pair, index) => pair.keep && index % trees.step === 0).map((pair) => inset(pair, pair.span / 2)).filter(([x, z]) => !space.blocked(x, z, trees.clear));
  return { rings, trees: spots };
}

// 規則見 docs/技術規範.md 第 9 節第 134 條（分隔島灌木帶；lane.median.dress.shrubs 沒設就不放）。
function medianShrubs(rings, row, tints) {
  if (!row) return [];
  const inClip = ([x, z]) => x >= row.clip[0] && x <= row.clip[1] && z >= row.clip[2] && z <= row.clip[3];
  const spanOf = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  return rings.flatMap(([a, b, c, d]) => {
    const [from, to, acrossFrom, acrossTo] = row.side === "far" ? [d, c, a, b] : [a, b, d, c];
    const share = row.inset / Math.max(spanOf(from, acrossFrom), row.inset);
    const [start, end] = [lerp(from, acrossFrom, share), lerp(to, acrossTo, share)];
    const count = Math.max(1, Math.round(spanOf(start, end) / row.every));
    return Array.from({ length: count }, (_, index) => lerp(start, end, (index + 0.5) / count));
  }).filter(inClip).map(([x, z], index) => ({ x, z, yaw: (index * 2.39) % (Math.PI * 2), scale: row.scale, tint: tints[index % tints.length] }));
}

// 見 docs/技術規範.md 第 9 節第 214 條「第二輪：分隔島」（tree.scale 給一對數字時每棵大小不同；給單一數字照舊）。
function medianScale({ scale }, [x, z]) {
  if (!Array.isArray(scale)) return scale;
  return scale[0] + (scale[1] - scale[0]) * hash(Math.round(x * 10) + Math.round(z * 10) * 0.37, MEDIAN_SALT);
}

// 規則見 docs/技術規範.md 第 9 節第 129 條（分隔島路樹）。
function medianDressed(points, walk) {
  const look = walk?.medianTree;
  if (!look) return points;
  const onMedian = ([x, z]) => walk.median.some((ring) => insideRing(x, z, ring));
  return points.map((point) => (point.kind === "tree" && onMedian(point.at) ? { ...point, scale: medianScale(look, point.at), kit: look.kit, squash: look.squash } : point));
}

export const withEdgeTrees = (plan, edge) => (edge ? { ...plan, points: [...medianDressed(plan.points, edge.walk), ...edge.trees.map(([x, z, scale, kit, squash]) => ({ kind: "tree", at: [x, z], ...(scale ? { scale } : {}), ...(kit ? { kit } : {}), ...(squash ? { squash } : {}) }))] } : plan);

const withEdgeCourts = (plan, venueId) => (EDGE[venueId]?.courts ? { ...plan, courts: [...plan.courts, ...EDGE[venueId].courts] } : plan);

// 見 docs/技術規範.md 第 9 節第 94 條：EDGE[場地].courts 補上地圖資料沒有的球場；沒設定的場地照舊。
// 見 docs/技術規範.md 第 9 節第 214 條「流暢」（area.fullOnly：流暢畫質不畫這塊；沒設照舊）。
export const withEdgeAreas = (plan, venueId) => withEdgeCourts(EDGE[venueId]?.areas ? { ...plan, areas: [...plan.areas, ...keptRows(EDGE[venueId].areas)] } : plan, venueId);

export const withEdgeGreens = (plan, edge) => (edge?.walk ? { ...plan, areas: [...plan.areas, ...edge.walk.median.map((ring) => ({ kind: edge.walk.medianKind, ring }))] } : plan);
