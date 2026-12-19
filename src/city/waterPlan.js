import { CITY, SHORE } from "./cityConfig.js";
import { distanceToSegment, openRing, ringArea, segmentsOf } from "./planMath.js";
import { BANK, WATERSIDE } from "./watersideConfig.js";

const MIN_RING_POINTS = 3;

function boxOf(ring) {
  const xs = ring.map(([x]) => x);
  const zs = ring.map(([, z]) => z);
  return [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
}

function bandsOf(ring) {
  const bands = new Map();
  ring.forEach((a, index) => {
    const b = ring[(index + 1) % ring.length];
    const [low, high] = [Math.floor(Math.min(a[1], b[1]) / WATERSIDE.band), Math.floor(Math.max(a[1], b[1]) / WATERSIDE.band)];
    for (let band = low; band <= high; band += 1) bands.set(band, [...(bands.get(band) ?? []), [a, b]]);
  });
  return bands;
}

const shapeOf = (ring) => ({ ring, box: boxOf(ring), bands: bandsOf(ring) });
const crosses = (x, z, [[ax, az], [bx, bz]]) => az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax;
const holds = ({ box, bands }, x, z) =>
  x >= box[0] && x <= box[1] && z >= box[2] && z <= box[3] && (bands.get(Math.floor(z / WATERSIDE.band)) ?? []).filter((edge) => crosses(x, z, edge)).length % 2 === 1;
const midOf = ([a, b]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

const POND_LOOK = Object.freeze({ drop: WATERSIDE.pondDrop, run: 0, rail: false, verge: false });
// 見 docs/技術規範.md 第 9 節第 101 條「草坡池岸」：區域設 soft 的水塘，岸邊是草坡直接下水（沿用沙岸的斜坡做法），沒設照舊。
const SOFT_LOOK = Object.freeze({ drop: WATERSIDE.pondDrop, run: WATERSIDE.softBank.run, rail: false, verge: false, sand: true, slope: WATERSIDE.softBank.kind });
const CANAL_LOOK = Object.freeze({ drop: BANK.drop, run: 0, rail: true, verge: false });
const RIVER_LOOK = Object.freeze({ drop: BANK.drop, run: BANK.run, rail: true, verge: true });

export const SAND_LOOK = Object.freeze({ run: SHORE.bankRun, rail: false, verge: false, sand: true });
export const STREAM_LOOK = Object.freeze({ drop: BANK.streamDrop, run: 0, rail: false, verge: false });
export const poolLook = (pool) => (pool.soft ? SOFT_LOOK : pool.pond ? POND_LOOK : pool.narrow ? CANAL_LOOK : RIVER_LOOK);
export const poolAt = (pools, x, z) => pools.find((pool) => !pool.sea && holds(pool, x, z)) ?? null;

const perimeterOf = (ring) => ring.reduce((sum, [x, z], index) => sum + Math.hypot(ring[(index + 1) % ring.length][0] - x, ring[(index + 1) % ring.length][1] - z), 0);
const boxesNear = (a, b, gap) => a.box[0] <= b.box[1] + gap && b.box[0] <= a.box[1] + gap && a.box[2] <= b.box[3] + gap && b.box[2] <= a.box[3] + gap;

function edgesAround({ bands }, z, gap) {
  const [low, high] = [Math.floor((z - gap) / WATERSIDE.band), Math.floor((z + gap) / WATERSIDE.band)];
  return Array.from({ length: high - low + 1 }, (_, step) => bands.get(low + step) ?? []).flat();
}

function touching(a, b) {
  const gap = WATERSIDE.touch;
  const reaches = (from, to) => from.ring.some(([x, z]) => edgesAround(to, z, gap).some(([p, q]) => distanceToSegment(x, z, p, q) <= gap));
  return boxesNear(a, b, gap) && (reaches(a, b) || reaches(b, a));
}

function groupsOf(shapes) {
  const lead = shapes.map((_, index) => index);
  const find = (index) => (lead[index] === index ? index : find(lead[index]));
  shapes.forEach((shape, index) => {
    shapes.slice(0, index).forEach((other, earlier) => {
      if (find(index) !== find(earlier) && touching(shape, other)) lead[find(index)] = find(earlier);
    });
  });
  return shapes.map((_, index) => find(index));
}

function withPonds(pools) {
  const dug = pools.filter((pool) => !pool.sea);
  const groups = groupsOf(dug);
  const total = (group) => dug.reduce((sum, pool, index) => (groups[index] === group ? sum + pool.area : sum), 0);
  const ponds = new Set(dug.filter((_, index) => total(groups[index]) < WATERSIDE.pondArea));
  return pools.map((pool) => ({ ...pool, pond: ponds.has(pool) }));
}

export function cutLine([a, b], step) {
  const count = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
  const at = (index) => [a[0] + ((b[0] - a[0]) * index) / count, a[1] + ((b[1] - a[1]) * index) / count];
  return Array.from({ length: count }, (_, index) => [at(index), at(index + 1)]);
}

function poolOf(area) {
  const ring = openRing(area.ring);
  const size = ringArea(ring);
  return { ...shapeOf(ring), sea: area.name === SHORE.seaName, area: size, narrow: (2 * size) / perimeterOf(ring) < WATERSIDE.canalWidth, soft: Boolean(area.soft) };
}

export function surveyWater(plan) {
  const pools = withPonds(plan.areas.filter((area) => area.kind === "water" && openRing(area.ring).length >= MIN_RING_POINTS).map(poolOf));
  const sands = plan.areas.filter((area) => area.kind === "sand").map((area) => shapeOf(openRing(area.ring)));
  const inPool = (x, z) => pools.some((pool) => holds(pool, x, z));
  const streams = plan.areas
    .filter((area) => area.kind === "riverline")
    .flatMap((area) => segmentsOf(area.ring))
    .flatMap((segment) => cutLine(segment, WATERSIDE.streamStep))
    .filter((piece) => !inPool(...midOf(piece)))
    .map(([a, b]) => ({ a, b, wash: sands.some((sand) => holds(sand, ...midOf([a, b]))) }));
  return { pools, streams, sands, half: CITY.riverHalfWidth };
}

function streamFinder(streams, half) {
  const cell = WATERSIDE.indexCell;
  const cells = new Map();
  const keyOf = (cx, cz) => `${cx},${cz}`;
  streams.forEach((stream) => {
    const [minX, maxX] = [Math.min(stream.a[0], stream.b[0]) - half, Math.max(stream.a[0], stream.b[0]) + half];
    const [minZ, maxZ] = [Math.min(stream.a[1], stream.b[1]) - half, Math.max(stream.a[1], stream.b[1]) + half];
    for (let cx = Math.floor(minX / cell); cx <= Math.floor(maxX / cell); cx += 1) {
      for (let cz = Math.floor(minZ / cell); cz <= Math.floor(maxZ / cell); cz += 1) cells.set(keyOf(cx, cz), [...(cells.get(keyOf(cx, cz)) ?? []), stream]);
    }
  });
  return (x, z) => (cells.get(keyOf(Math.floor(x / cell), Math.floor(z / cell))) ?? []).some(({ a, b }) => distanceToSegment(x, z, a, b) <= half);
}

export function pitTests({ pools, streams, sands, half }) {
  const dug = pools.filter((pool) => !pool.sea);
  const seas = pools.filter((pool) => pool.sea);
  const inStream = streamFinder(streams.filter((stream) => !stream.wash), half);
  return {
    inPit: (x, z) => dug.some((pool) => holds(pool, x, z)) || inStream(x, z),
    inSea: (x, z) => seas.some((pool) => holds(pool, x, z)),
    inSand: (x, z) => sands.some((sand) => holds(sand, x, z)),
  };
}
