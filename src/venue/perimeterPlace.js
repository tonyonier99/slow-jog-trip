import { hash } from "../city/planMath.js";
import { GATE, HEDGE, PERIMETER, PERIMETER_TREES, PINE, RACK, SALTS, SHED, SHRUB } from "./perimeterConfig.js";
import { createSpace } from "./perimeterSpace.js";

const QUARTER = Math.PI / 2;
const unit = ([x, z]) => {
  const length = Math.hypot(x, z);
  return [x / length, z / length];
};
const between = ([low, high], share) => low + (high - low) * share;

export function frameAt(track, along, offset) {
  const [x, z] = track.rib(along, offset);
  const [ox, oz] = track.rib(along, offset + 1);
  const out = unit([ox - x, oz - z]);
  const side = [out[1], -out[0]];
  const spot = (lx, lz) => [x + side[0] * lx + out[0] * lz, z + side[1] * lx + out[1] * lz];
  return { x, z, yaw: Math.atan2(out[0], out[1]), out, side, spot };
}

const boxRing = (frame, [width, depth], grow) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sz]) => frame.spot(sx * (width / 2 + grow), sz * (depth / 2 + grow)));

function gateOf(track, spec) {
  const frame = frameAt(track, spec.along, spec.offset);
  const half = spec.width / 2 + GATE.pillar[0] / 2;
  const pillars = [-1, 1].map((sign) => frame.spot(sign * half, 0));
  return { ...spec, x: frame.x, z: frame.z, yaw: frame.yaw, out: frame.out, side: frame.side, pillars, reach: half + GATE.pillar[0] / 2 };
}

function shedOf(track, spec) {
  const frame = frameAt(track, spec.along, spec.offset);
  const [width, , depth] = SHED.size;
  const roof = [width + SHED.eave.side * 2, depth + SHED.eave.front + SHED.eave.back];
  return { x: frame.x, z: frame.z, yaw: frame.yaw, ring: boxRing(frame, [width, depth], 0), roof: boxRing(frame, roof, 0) };
}

function rackOf(track, spec, rackIndex) {
  const frame = frameAt(track, spec.along, spec.offset);
  const slots = Array.from({ length: spec.slots }, (_, index) => (index - (spec.slots - 1) / 2) * RACK.slot);
  const circles = slots.map((lx) => {
    const [x, z] = frame.spot(lx, 0);
    return { x, z, radius: RACK.radius };
  });
  const bikes = slots.flatMap((lx, index) => {
    const seed = rackIndex * spec.slots + index;
    if (hash(seed, SALTS.bike) > RACK.bikeShare) return [];
    const [x, z] = frame.spot(lx + RACK.bikeShift, 0);
    return [{ x, z, yaw: frame.yaw + QUARTER + (hash(seed, SALTS.bikeFlip) < 0.5 ? 0 : Math.PI), tint: RACK.tints[Math.floor(hash(seed, SALTS.bikeTint) * RACK.tints.length)] }];
  });
  return { x: frame.x, z: frame.z, yaw: frame.yaw, slots: spec.slots, circles, bikes };
}

function stationsOf({ from, to }) {
  const count = Math.max(1, Math.round((to - from) / HEDGE.step));
  return Array.from({ length: count + 1 }, (_, index) => from + ((to - from) * index) / count);
}

function splitRuns(flags, points) {
  return flags.reduce((runs, free, index) => {
    if (!free) return [...runs, []];
    const last = runs[runs.length - 1];
    return [...runs.slice(0, -1), [...last, points[index]]];
  }, [[]]).filter((run) => run.length >= HEDGE.minRun);
}

function hedgeRuns(track, spec, space, gates) {
  const points = stationsOf(spec).map((along) => track.rib(along, spec.offset));
  const gap = ([x, z]) => gates.some((gate) => Math.hypot(gate.x - x, gate.z - z) < gate.reach + HEDGE.gateGap);
  return splitRuns(points.map((point) => !gap(point) && !space.blocked(point[0], point[1], HEDGE.clear)), points);
}

function blobsOf(runs) {
  const { blob, width } = HEDGE;
  return runs.flat().map(([x, z], index) => ({
    x,
    z,
    yaw: hash(index, SALTS.blobYaw) * Math.PI * 2,
    scale: between(blob.scale, hash(index, SALTS.blobScale)),
    tint: blob.tints[Math.floor(hash(index, SALTS.blobTint) * blob.tints.length)],
    radius: width / 2,
  }));
}

function shrubsOf(gates, space) {
  return gates.flatMap((gate, gateIndex) =>
    gate.pillars.flatMap(([px, pz], side) =>
      Array.from({ length: SHRUB.clump }, (_, index) => {
        const seed = (gateIndex * 2 + side) * SHRUB.clump + index;
        const turn = hash(seed, SALTS.shrubTurn) * Math.PI * 2;
        const x = px + gate.out[0] * SHRUB.out + Math.cos(turn) * SHRUB.spread;
        const z = pz + gate.out[1] * SHRUB.out + Math.sin(turn) * SHRUB.spread;
        return { x, z, yaw: turn, scale: between(SHRUB.scale, hash(seed, SALTS.shrubScale)), tint: HEDGE.blob.tints[index % HEDGE.blob.tints.length] };
      }).filter(({ x, z }) => !space.blocked(x, z, SHRUB.clear)),
    ),
  );
}

// 見 docs/技術規範.md 第 9 節第 179 條（trees.skip：框內不種外圍樹；沒設照舊）。
const skipped = (rects = [], x, z) => rects.some(([x0, z0, x1, z1]) => x > x0 && z > z0 && x < x1 && z < z1);

function treesOf(track, spec, space) {
  if (!spec) return [];
  const lap = track.lapOf(0);
  const count = Math.floor(lap / spec.every);
  const spots = spec.rows.flatMap((offset, row) =>
    Array.from({ length: count }, (_, index) => {
      const seed = row * count + index;
      const along = (index + (row % 2) / 2 + (hash(seed, PERIMETER_TREES.salt) - 0.5) * PERIMETER_TREES.alongJitter) * spec.every;
      return track.rib(along, offset + (hash(seed, PERIMETER_TREES.salt + 1) - 0.5) * PERIMETER_TREES.jitter);
    }),
  );
  return spots.filter(([x, z]) => !skipped(spec.skip, x, z)).reduce((kept, [x, z]) => {
    const crowded = kept.some(([kx, kz]) => Math.hypot(kx - x, kz - z) < spec.every * PERIMETER_TREES.crowd);
    return crowded || space.blocked(x, z, PERIMETER_TREES.clear) ? kept : [...kept, [x, z]];
  }, []);
}

const circle = (x, z, radius) => ({ x, z, radius });

function pinesOf(spots, space) {
  return spots
    .filter(([x, z]) => !space.blocked(x, z, PINE.clear))
    .map(([x, z], index) => ({ x, z, yaw: hash(index, PINE.salt) * Math.PI * 2, scale: between(PINE.scale, hash(index, PINE.salt + 1)), tint: PINE.tint }));
}

// 見 docs/技術規範.md 第 9 節第 198 條「外圈綠籬」（shown：只畫框內的綠籬與門柱；沒設照舊全畫）。
const shownIn = (area) => ({ x, z }) => !area || (x > area[0] && z > area[1] && x < area[2] && z < area[3]);

export function perimeterOf(venueId, layout, plan) {
  if (!Object.hasOwn(PERIMETER, venueId)) throw new Error(`沒有「${venueId}」這個場地的外圍設定`);
  const spec = PERIMETER[venueId];
  const { track } = layout;
  const gates = spec.gates.map((item) => gateOf(track, item));
  const shed = spec.shed ? shedOf(track, spec.shed) : null;
  const racks = spec.racks.map((item, index) => rackOf(track, item, index));
  const posts = gates.flatMap((gate) => gate.pillars.map(([x, z]) => circle(x, z, GATE.radius)));
  const built = createSpace(layout, plan).adding({ circles: [...posts, ...racks.flatMap((rack) => rack.circles)], rings: shed ? [shed.roof] : [] });
  const hedges = spec.hedges.flatMap((item) => hedgeRuns(track, item, built, gates));
  const blobs = blobsOf(hedges);
  const shrubs = shrubsOf(gates, built);
  const lanes = gates.map((gate) => circle(gate.x + gate.out[0] * PERIMETER_TREES.gateLane.out, gate.z + gate.out[1] * PERIMETER_TREES.gateLane.out, PERIMETER_TREES.gateLane.radius));
  const planted = built.adding({ circles: [...blobs, ...lanes, ...shrubs.map(({ x, z }) => circle(x, z, SHRUB.radius))] });
  const hedgeStops = blobs.map(({ x, z }) => circle(x, z, HEDGE.width / 2));
  const pines = pinesOf(spec.pines, planted);
  const seen = shownIn(spec.shown);
  return Object.freeze({
    hedges: hedges.flatMap((points) => splitRuns(points.map(([x, z]) => seen({ x, z })), points)),
    blobs: blobs.filter(seen),
    shrubs: shrubs.filter(seen),
    gates: gates.filter(seen),
    shed,
    racks,
    bikes: racks.flatMap((rack) => rack.bikes),
    trees: treesOf(track, spec.trees, planted.adding({ circles: pines.map(({ x, z }) => circle(x, z, PINE.clear)), rings: [] })),
    pines,
    obstacles: [...[...hedgeStops, ...posts].filter(seen), ...racks.flatMap((rack) => rack.circles), ...shrubs.filter(seen).map(({ x, z }) => circle(x, z, SHRUB.radius)), ...pines.map(({ x, z, scale }) => circle(x, z, PINE.radius * scale))],
    solids: shed ? [shed.ring] : [],
  });
}

export const withPerimeterTrees = (plan, perimeter) => ({ ...plan, points: [...plan.points, ...perimeter.trees.map((at) => ({ kind: "tree", at }))] });
