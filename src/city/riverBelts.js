// 規則見 docs/技術規範.md 第 9 節第 56 條。
import { hash, insideRing, openRing } from "./planMath.js";
import { promenadeSpot as spot } from "./promenadePlan.js";
import { BELTS, WOODS } from "./riverDressConfig.js";
import { FURNITURE, OBSTACLES } from "./cityConfig.js";

const AROUND = Object.freeze([[1, 0], [-1, 0], [0, 1], [0, -1]]);
const NOTHING = Object.freeze({ trees: Object.freeze([]), woods: Object.freeze([]), bushes: Object.freeze([]), hedges: Object.freeze([]), palms: Object.freeze([]), obstacles: Object.freeze([]) });

const between = ([low, high], share) => low + (high - low) * share;
const leafOf = (seed) => FURNITURE.leafColors[Math.floor(hash(seed, BELTS.salt + 5) * FURNITURE.leafColors.length)];

function clearAt(ground, [x, z], reach) {
  const { probe, inPit } = ground;
  if (probe.inWater(x, z) || inPit(x, z)) return false;
  return [[0, 0], ...AROUND].every(([dx, dz]) => {
    const [px, pz] = [x + dx * reach.house, z + dz * reach.house];
    const [rx, rz] = [x + dx * reach.road, z + dz * reach.road];
    return !probe.inBuilding(px, pz) && !probe.onRoadSurface(rx, rz) && !inPit(rx, rz);
  });
}

const zoneOf = (piece) => {
  const [x] = spot(piece.frame, piece.length / 2, 0);
  return BELTS.zones.find((zone) => zone.side === piece.side && x >= zone.x[0] && x < zone.x[1]) ?? null;
};

function marksOf(piece, step, salt) {
  const first = Math.ceil(piece.start / step);
  const last = Math.floor((piece.start + piece.length) / step);
  return Array.from({ length: Math.max(0, last - first + 1) }, (_, index) => ({ mark: first + index, s: (first + index) * step - piece.start + (hash(first + index, salt) - 0.5) * step * 0.5 })).filter(({ s }) => s >= 0 && s < piece.length);
}

function treesOf(piece, look, ground) {
  const { step, rows, jitter, pick } = look.trees;
  return rows.flatMap((row, rowIndex) =>
    marksOf(piece, step, BELTS.salt + rowIndex).flatMap(({ mark, s }) => {
      const seed = mark * 7 + rowIndex * 131 + (piece.side === "left" ? 0 : 5003);
      const t = piece.edge + BELTS.from + row + (hash(seed, BELTS.salt + 1) - 0.5) * jitter * 2;
      const at = spot(piece.frame, s + (hash(seed, BELTS.salt + 2) - 0.5) * jitter, t);
      const kind = pick[Math.floor(hash(seed, BELTS.salt + 3) * pick.length)];
      const reach = { house: BELTS.clear.house, road: BELTS.clear.road + BELTS.clear.tree };
      if (!clearAt(ground, at, reach)) return [];
      return [{ x: at[0], z: at[1], scale: between(kind.scale, hash(seed, BELTS.salt + 4)), yaw: hash(seed, BELTS.salt + 6) * Math.PI * 2, tint: leafOf(seed), look: { kit: kind.kit, stake: false, pit: null, face: 0 } }];
    }),
  );
}

function palmsOf(piece, look, ground) {
  if (!look.palms) return [];
  const { step, rows, jitter, pick } = look.palms;
  return rows.flatMap((row, rowIndex) =>
    marksOf(piece, step, BELTS.salt + 20 + rowIndex).flatMap(({ mark, s }) => {
      const seed = mark * 13 + rowIndex * 173 + (piece.side === "left" ? 0 : 9011);
      const at = spot(piece.frame, s + (hash(seed, BELTS.salt + 21) - 0.5) * jitter, piece.edge + BELTS.from + row + (hash(seed, BELTS.salt + 22) - 0.5) * jitter * 2);
      const kind = pick[Math.floor(hash(seed, BELTS.salt + 23) * pick.length)];
      if (!clearAt(ground, at, { house: BELTS.clear.house, road: BELTS.clear.road + BELTS.clear.palm })) return [];
      return [{ x: at[0], z: at[1], kind: kind.kind, variant: 0, scale: between(kind.scale, hash(seed, BELTS.salt + 24)), yaw: hash(seed, BELTS.salt + 25) * Math.PI * 2 }];
    }),
  );
}

function bushesOf(piece, look, ground) {
  const { step, depth, scale } = look.shrubs;
  return marksOf(piece, step, BELTS.salt + 9).flatMap(({ mark, s }) => {
    const seed = mark * 11 + (piece.side === "left" ? 0 : 7001);
    const at = spot(piece.frame, s, piece.edge + BELTS.from + between(depth, hash(seed, BELTS.salt + 10)));
    if (!clearAt(ground, at, { house: BELTS.clear.house, road: BELTS.clear.road })) return [];
    return [{ x: at[0], z: at[1], scale: between(scale, hash(seed, BELTS.salt + 11)), yaw: hash(seed, BELTS.salt + 12) * Math.PI * 2, tint: leafOf(seed + 1) }];
  });
}

function hedgeOf(piece, look, ground) {
  if (!look.hedge) return [];
  const t = piece.edge + BELTS.from + look.hedge.at;
  const ends = [spot(piece.frame, 0, t), spot(piece.frame, piece.length, t)];
  const middle = spot(piece.frame, piece.length / 2, t);
  return clearAt(ground, middle, { house: BELTS.clear.house, road: BELTS.clear.road }) ? [ends] : [];
}

function hedgeStops(runs) {
  return runs.flatMap(([a, b]) => {
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const count = Math.max(1, Math.ceil(length));
    return Array.from({ length: count + 1 }, (_, index) => ({ x: a[0] + ((b[0] - a[0]) * index) / count, z: a[1] + ((b[1] - a[1]) * index) / count, radius: OBSTACLES.bushes }));
  });
}

function woodsOf(plan, ground) {
  const forests = plan.areas.filter((area) => WOODS.kinds.includes(area.kind)).map((area) => openRing(area.ring));
  return forests.flatMap((ring, ringIndex) => {
    const xs = ring.map(([x]) => x);
    const zs = ring.map(([, z]) => z);
    const [x0, z0] = [Math.floor(Math.min(...xs) / WOODS.step), Math.floor(Math.min(...zs) / WOODS.step)];
    const [x1, z1] = [Math.ceil(Math.max(...xs) / WOODS.step), Math.ceil(Math.max(...zs) / WOODS.step)];
    const cells = Array.from({ length: (x1 - x0 + 1) * (z1 - z0 + 1) }, (_, index) => [x0 + (index % (x1 - x0 + 1)), z0 + Math.floor(index / (x1 - x0 + 1))]);
    return cells.flatMap(([i, j]) => {
      const seed = i * 7919 + j * 104729 + ringIndex;
      const at = [(i + 0.5 + (hash(seed, WOODS.salt) - 0.5) * WOODS.jitter * 2) * WOODS.step, (j + 0.5 + (hash(seed, WOODS.salt + 1) - 0.5) * WOODS.jitter * 2) * WOODS.step];
      if (!insideRing(at[0], at[1], ring) || !clearAt(ground, at, { house: BELTS.clear.house, road: BELTS.clear.road + BELTS.clear.tree })) return [];
      const kind = WOODS.pick[Math.floor(hash(seed, WOODS.salt + 2) * WOODS.pick.length)];
      return [{ x: at[0], z: at[1], scale: between(kind.scale, hash(seed, WOODS.salt + 3)), yaw: hash(seed, WOODS.salt + 4) * Math.PI * 2, tint: leafOf(seed), look: { kit: kind.kit, stake: false, pit: null, face: 0 }, seed }];
    });
  });
}

function underWoods(woods, ground) {
  return woods
    .filter(({ seed }) => hash(seed, WOODS.salt + 5) < WOODS.shrubShare)
    .map(({ x, z, seed }) => ({ x: x + (hash(seed, WOODS.salt + 6) - 0.5) * WOODS.step * 0.5, z: z + (hash(seed, WOODS.salt + 7) - 0.5) * WOODS.step * 0.5, scale: between(WOODS.shrubScale, hash(seed, WOODS.salt + 8)), yaw: hash(seed, WOODS.salt + 9) * Math.PI * 2, tint: leafOf(seed + 3) }))
    .filter(({ x, z }) => clearAt(ground, [x, z], { house: BELTS.clear.house, road: BELTS.clear.road }));
}

const asStops = (items, radius) => items.map(({ x, z, scale = 1 }) => ({ x, z, radius: radius * Math.min(scale, BELTS.stopScale) }));

export function planBelts(promenade, plan, probe, inPit) {
  if (!promenade) return NOTHING;
  const ground = { probe, inPit };
  const zoned = promenade.pieces.filter((piece) => piece.edge !== null).map((piece) => ({ piece, zone: zoneOf(piece) })).filter(({ zone }) => zone);
  const pick = (make) => zoned.flatMap(({ piece, zone }) => make(piece, BELTS.kinds[zone.kind], ground));
  const trees = pick(treesOf);
  const woods = woodsOf(plan, ground);
  const bushes = [...pick(bushesOf), ...underWoods(woods, ground)];
  const hedges = pick(hedgeOf);
  const palms = pick(palmsOf);
  const obstacles = [...asStops([...trees, ...woods], OBSTACLES.trees), ...asStops(bushes, OBSTACLES.bushes), ...hedgeStops(hedges), ...palms.map(({ x, z }) => ({ x, z, radius: BELTS.palmStop }))];
  return { trees, woods: woods.map(({ seed, ...item }) => item), bushes, hedges, palms, obstacles };
}
