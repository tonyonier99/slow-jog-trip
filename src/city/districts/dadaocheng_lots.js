import { CITY } from "../cityConfig.js";
import { hash, openRing, ringCenter } from "../planMath.js";
import { PALETTE } from "./dadaocheng_palette.js";

const LOTS = Object.freeze({
  width: 4.8,
  seedStride: Object.freeze([13, 5]),
  dihuaSections: Object.freeze([
    Object.freeze({ fromZ: -47, row: 0.35, weights: Object.freeze({ baroque: 0.3, western: 0.35, modern: 0.23, minnan: 0.12 }) }),
    Object.freeze({ fromZ: -190, row: 0.5, weights: Object.freeze({ baroque: 0.6, western: 0.25, modern: 0.05, minnan: 0.1 }) }),
    Object.freeze({ fromZ: -690, row: 0.35, weights: Object.freeze({ baroque: 0.25, western: 0.35, modern: 0.26, minnan: 0.14 }) }),
    Object.freeze({ fromZ: -Infinity, row: 1, weights: Object.freeze({ baroque: 0.85, western: 0.15 }) }),
  ]),
  row: Object.freeze({ least: 3, accent: 0.45, length: 28, salt: 130, offset: 7919 }),
  dihua: Object.freeze([[-113, -767], [-122, -730], [-128, -630], [-121, -501], [-119, -448], [-108, -339], [-82, -190], [-67, -45], [-51, 95], [-43, 163], [-35, 260], [-24, 304]].map((point) => Object.freeze(point))),
  walls: Object.freeze(["brick_wall_001", "church_bricks_03", "beige_wall_001", "concrete_floor_01"]),
  wallSalt: 4,
  parapets: Object.freeze([0.62, 0.8, 0.95, 1.15, 1.4]),
  gableScale: Object.freeze([0.72, 1.55]),
  noGable: Object.freeze({ western: 0.3, baroque: 0.12 }),
  terrazzoShare: 0.45,
  salts: Object.freeze({ type: 120, arched: 121, gable: 123, row: 124, parapet: 125, scale: 126, flat: 127, trim: 128, crest: 129 }),
  archedShare: 0.5,
});

const GABLES_FOR = Object.freeze({
  baroque: Object.freeze(["arc", "triple", "scroll", "segmental", "arc"]),
  western: Object.freeze(["triangle", "segmental", "stepped", "arc", "triple"]),
  modern: Object.freeze(["stepped"]),
  minnan: Object.freeze([]),
});

const CANDIDATES = Object.freeze({
  brick_wall_001: Object.freeze(["minnan", "baroque", "western"]),
  church_bricks_03: Object.freeze(["baroque", "western", "minnan"]),
  beige_wall_001: Object.freeze(["western", "baroque", "modern"]),
  concrete_floor_01: Object.freeze(["modern", "western", "baroque"]),
});
const OTHER_CANDIDATES = Object.freeze(["modern", "western"]);

const BRICK = Object.freeze({ trim: PALETTE.washWhite, body: PALETTE.brick });
const TRIMS = Object.freeze({
  brick_wall_001: BRICK,
  church_bricks_03: BRICK,
  beige_wall_001: Object.freeze({ trim: PALETTE.cream, body: PALETTE.stucco }),
  concrete_floor_01: Object.freeze({ trim: PALETTE.stucco, body: PALETTE.wash }),
});
const OTHER_TRIM = Object.freeze({ trim: PALETTE.modernTrim, body: PALETTE.modern });

const CRESTS = Object.freeze(["益興號", "金長發", "德記", "勝豐號", "和源", "振榮", "聯發號", "泉成", "慶隆", "福美號", "協茂", "春源", "裕昌", "建隆號"]);

export const trimsOf = (building) => TRIMS[building.wall] ?? OTHER_TRIM;

function trimFor(building, seed) {
  const base = trimsOf(building);
  if (base !== BRICK || hash(seed, LOTS.salts.trim) >= LOTS.terrazzoShare) return base;
  return { ...base, trim: PALETTE.terrazzo };
}

function weightedPick(weights, candidates, roll) {
  const total = candidates.reduce((sum, type) => sum + (weights[type] ?? 0), 0);
  if (total <= 0) return candidates[0];
  let left = roll * total;
  return candidates.find((type) => (left -= weights[type] ?? 0) < 0) ?? candidates[candidates.length - 1];
}

const sectionAt = (z) => LOTS.dihuaSections.find((section) => z >= section.fromZ);

function streetX(z) {
  const line = LOTS.dihua;
  const index = line.findIndex(([, lz]) => lz >= z);
  if (index <= 0) return line[Math.max(index, 0)][0];
  const [[x0, z0], [x1, z1]] = [line[index - 1], line[index]];
  return x0 + ((x1 - x0) * (z - z0)) / (z1 - z0);
}

function groupAt([x, z]) {
  const side = x > streetX(z) ? 1 : 0;
  const seed = LOTS.row.offset + Math.floor(z / LOTS.row.length) * 2 + side;
  return { seed, row: hash(seed, LOTS.row.salt) < sectionAt(z).row };
}

export function wallFor(source, index) {
  const group = groupAt(ringCenter(openRing(source.ring)));
  const roll = group.row ? hash(group.seed, LOTS.wallSalt) : hash(index, LOTS.wallSalt);
  return LOTS.walls[Math.floor(roll * LOTS.walls.length)];
}
const pickOf = (list, seed, salt) => list[Math.floor(hash(seed, salt) * list.length)];

function gableFor(type, seed) {
  const kinds = GABLES_FOR[type];
  if (!kinds.length || hash(seed, LOTS.salts.flat) < (LOTS.noGable[type] ?? 0)) return null;
  return pickOf(kinds, seed, LOTS.salts.gable);
}

export function lotSpans(edge, arcade) {
  const width = arcade ? CITY.arcade.spacing : LOTS.width;
  const count = Math.max(1, Math.round(edge.length / width));
  return Array.from({ length: count }, (_, index) => ({ from: (edge.length * index) / count, to: (edge.length * (index + 1)) / count }));
}

function facadeOf(building, seed, weights, crestSeed = seed) {
  const type = weightedPick(weights, CANDIDATES[building.wall] ?? OTHER_CANDIDATES, hash(seed, LOTS.salts.type));
  const [low, high] = LOTS.gableScale;
  return {
    type,
    gable: gableFor(type, seed),
    parapet: pickOf(LOTS.parapets, seed, LOTS.salts.parapet),
    crownScale: low + (high - low) * hash(seed, LOTS.salts.scale),
    arched: hash(seed, LOTS.salts.arched) < LOTS.archedShare,
    crest: pickOf(CRESTS, crestSeed, LOTS.salts.crest),
    ...trimFor(building, seed),
  };
}

function accented(facade, index, count) {
  if (count % 2 === 0 || index !== (count - 1) / 2) return facade;
  return { ...facade, gable: facade.gable ?? "segmental", crownScale: facade.crownScale + LOTS.row.accent, parapet: facade.parapet + LOTS.row.accent / 2 };
}

function sharedSeed(building, baseSeed, count) {
  const group = groupAt(building.center);
  if (group.row) return group.seed;
  return count >= LOTS.row.least && hash(baseSeed, LOTS.salts.row) < sectionAt(building.center[1]).row ? baseSeed : null;
}

export function planLots(building, edge, edgeIndex, arcade) {
  const { weights } = sectionAt(building.center[1]);
  const spans = lotSpans(edge, arcade);
  const baseSeed = building.index * LOTS.seedStride[0] + edgeIndex * LOTS.seedStride[1];
  const shared = sharedSeed(building, baseSeed, spans.length);
  return spans.map((span, lotIndex) => {
    const seed = baseSeed + lotIndex;
    const facade = shared === null ? facadeOf(building, seed, weights) : accented(facadeOf(building, shared, weights, seed), lotIndex, spans.length);
    return { span, seed, facade };
  });
}
