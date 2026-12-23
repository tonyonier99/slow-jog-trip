// 規則見 docs/技術規範.md 第 9 節第 57 條（位置與樹形）與第 213 條（掃描葉面的羽葉）。
import { hash } from "../city/planMath.js";
import { QUALITY } from "../quality.js";
import { COCONUT_PALM, PALM_ROWS } from "./palmConfig.js";
import { CITY } from "../city/cityConfig.js";
import { PALM_ATLAS } from "./palmLeafConfig.js";
import { bootInto, trunkInto, trunkRadius, trunkShares } from "./fanBark.js";
import { DOWN, GOLDEN, RAD, TAU, add, between, createSink, grid, mix, tube, unit } from "./palmShapes.js";

// 貼圖座標離格邊留一點，才不會取到隔壁。
const ROOT_INSET = 0.0006;
const EDGE = 0.002;
const styleOf = (base) => COCONUT_PALM.styles[base[3]] ?? null;
const inZone = ([x, z], [x0, z0, x1, z1]) => x >= x0 && x <= x1 && z >= z0 && z <= z1;

// 規則見 docs/技術規範.md 第 9 節第 109 條（PALM_ROWS 該場地有 trunk 就改椰子樹幹高度與傾斜，沒設照舊）；trunkZones 見第 173 條。
function trunkSpec(base) {
  const style = styleOf(base);
  if (style) return { ...COCONUT_PALM.trunk, ...style.trunk };
  const rows = PALM_ROWS[CITY.venue];
  const zone = (rows?.trunkZones ?? []).find((item) => inZone(base, item.clip));
  return { ...COCONUT_PALM.trunk, ...(rows?.trunk ?? {}), ...(zone?.trunk ?? {}) };
}

function axisOf(base, seed, spec) {
  const height = between(spec.height, hash(seed, 1));
  const lean = between(spec.lean, hash(seed, 2));
  const heading = hash(seed, 3) * TAU;
  const bow = spec.bow ? between(spec.bow, hash(seed, 4)) : 0;
  const side = heading + Math.PI / 2;
  return (share) => {
    const tilt = lean * Math.sin(share * Math.PI * 0.5);
    const sway = bow * Math.sin(share * Math.PI * 2);
    return [base[0] + Math.cos(heading) * tilt + Math.cos(side) * sway, height * share, base[1] + Math.sin(heading) * tilt + Math.sin(side) * sway];
  };
}

const stemUv = (dry, length) => (around, ring) => [between(PALM_ATLAS.stem.u, around), between(PALM_ATLAS.stem[dry ? "dry" : "green"], ring / length)];

// 冠莖：大王椰子樹幹頂端那段光滑的綠色葉鞘，往上收細。
function shaftInto(sink, top, { length, radius, tint }, topRadius, sides) {
  const shares = [0, 0.18, 0.6, 1];
  const axis = shares.map((share) => add(top, [0, length, 0], share));
  tube(sink, axis, [topRadius * 1.02, radius * 1.12, radius, radius * 0.6], { sides, uvAt: stemUv(false, axis.length - 1), tintAt: () => tint });
  return axis.at(-1);
}

function trunk(sinks, base, seed, { sides, rings }) {
  const style = styleOf(base);
  const spec = trunkSpec(base);
  const axisAt = axisOf(base, seed, spec);
  const shares = trunkShares(rings, spec.foot);
  trunkInto(sinks.trunks, { axis: shares.map(axisAt), radii: shares.map(trunkRadius(spec)), shares, kind: "coconut", look: spec.bark, sides, seed });
  const top = axisAt(1);
  if (style) return shaftInto(sinks.leaves, top, style.shaft, spec.top, sides);
  bootInto(sinks.trunks, top, COCONUT_PALM.heart, spec.top, { sides, seed });
  return add(top, [0, COCONUT_PALM.heart.length, 0], 0.5);
}

function nuts(sink, top, seed) {
  const { count, radius, drop, spread, sides, tints } = COCONUT_PALM.nuts;
  const profile = [[1, 0.05], [0.55, 0.85], [-0.45, 0.9], [-1, 0.05]];
  Array.from({ length: count }, (_, index) => {
    const angle = index * GOLDEN + hash(seed, 9) * TAU;
    const centre = [top[0] + Math.cos(angle) * spread, top[1] - drop - hash(seed + index, 10) * radius * 2, top[2] + Math.sin(angle) * spread];
    const tint = tints[index % tints.length];
    tube(sink, profile.map(([up]) => add(centre, [0, radius * 1.2, 0], up)), profile.map(([, wide]) => radius * wide), { sides, uvAt: stemUv(false, profile.length - 1), tintAt: () => tint });
  });
}

function frondFrame(index, count, seed, crown) {
  const azimuth = index * GOLDEN + hash(seed, 4) * TAU;
  const share = index / Math.max(1, count - 1);
  const elevation = between(crown.elevationDeg, share) * RAD;
  const along = [Math.cos(azimuth) * Math.cos(elevation), Math.sin(elevation), Math.sin(azimuth) * Math.cos(elevation)];
  return { along, share, side: [-Math.sin(azimuth), 0, Math.cos(azimuth)] };
}

// 見 docs/技術規範.md 第 9 節第 94 條：crown.leaf 讓每片葉的寬度、扭轉、枯葉不同；沒設定照舊。
function leafShape(leaf, salt, share) {
  if (!leaf) return { width: 1, twist: 0, dead: false };
  return { width: between(leaf.width, hash(salt, 31)), twist: between(leaf.twistDeg, hash(salt, 32)) * RAD, dead: share >= leaf.dead.from && hash(salt, 36) < leaf.dead.share };
}

// 葉軸：往外伸、尖端越來越垂。
const spineOf = (top, frame, length, droop) => (share) => add(add(top, frame.along, length * share), DOWN, droop * length * share * share);

// 半邊小葉：貼著葉軸微微上揚、往外彎下去；planes 有幾個角度就疊幾層（大王椰子的小葉朝好幾個方向長）。
function halfBlade(sink, spine, look) {
  const { sign, frame, half, raise, crown, tint, dead } = look;
  const { green, dry } = PALM_ATLAS.frond;
  const wide = PALM_ATLAS.frond.half * PALM_ATLAS.frond.used;
  const u = dead ? dry : green;
  const outward = frame.side.map((value) => value * sign);
  const bends = Array.from({ length: crown.cells }, (_, cell) => raise - crown.hang * ((cell + 0.5) / crown.cells) ** 1.3 * 2);
  const steps = bends.reduce((done, bend) => [...done, add(add(done.at(-1), outward, (Math.cos(bend) * half) / crown.cells), [0, 1, 0], (Math.sin(bend) * half) / crown.cells)], [[0, 0, 0]]);
  grid(sink, crown.segments, crown.cells, (row, column) => {
    const share = row / crown.segments;
    const bend = bends[Math.min(column, crown.cells - 1)];
    const facing = unit(add([0, 0.5 + Math.cos(bend), 0], outward, -Math.sin(bend) * 0.8));
    return sink.vertex(add(spine(share), steps[column]), facing, [u + (wide * column) / crown.cells + ROOT_INSET, between([EDGE, 1 - EDGE], share)], tint.map((channel) => channel * between(crown.shade, Math.min(1, share * 2))));
  });
}

function oneFrond(sink, top, frame, crown, salt) {
  const shape = leafShape(crown.leaf, salt, frame.share);
  const length = between(crown.length, hash(salt, 5));
  const droop = shape.dead ? crown.droop * crown.leaf.dead.droop : crown.droop * (0.75 + 0.5 * frame.share);
  const light = 1 - crown.jitter / 2 + crown.jitter * hash(salt, 7);
  const tint = (shape.dead ? crown.deadTint : mix(crown.young, crown.old, frame.share * frame.share)).map((channel) => channel * light);
  const spine = spineOf(top, frame, length, droop);
  const half = length * PALM_ATLAS.frond.half * PALM_ATLAS.frond.used * shape.width;
  const turned = { ...frame, side: [frame.side[0] * Math.cos(shape.twist), Math.sin(shape.twist), frame.side[2] * Math.cos(shape.twist)] };
  crown.planes.forEach((degrees) => [-1, 1].forEach((sign) => halfBlade(sink, spine, { sign, frame: turned, half, raise: degrees * RAD, crown, tint, dead: shape.dead })));
  const axis = Array.from({ length: crown.rachisRings + 1 }, (_, ring) => spine((ring / crown.rachisRings) * 0.94));
  tube(sink, axis, axis.map((_, ring) => crown.rachis * (1 - 0.88 * (ring / crown.rachisRings))), { sides: 3, uvAt: stemUv(shape.dead, crown.rachisRings), tintAt: () => tint.map((channel, at) => channel * crown.rachisTint[at]) });
}

// 規則見 docs/技術規範.md 第 9 節第 91、94 條（PALM_ROWS 該場地有 crownVary 才讓每棵樹冠不同、leaf 才讓每片葉不同，沒設定照舊）。
function variedCrown(crown, seed) {
  const vary = PALM_ROWS[CITY.venue]?.crownVary;
  if (!vary) return crown;
  const scale = between(vary.length, hash(seed, 21));
  const fronds = Math.round(crown.fronds * between(vary.fronds, hash(seed, 22)) / COCONUT_PALM.crown.fronds);
  const elevationDeg = [between(vary.top, hash(seed, 24)), crown.elevationDeg[1]];
  return { ...crown, length: crown.length.map((value) => value * scale), droop: between(vary.droop, hash(seed, 23)), fronds, elevationDeg, leaf: vary.leaf };
}

export function coconutPieces(spots, level = "near") {
  const tier = QUALITY.id === "low" ? "low" : level;
  const detail = COCONUT_PALM.levels[tier];
  return spots.map((base, index) => {
    const sinks = { trunks: createSink(), leaves: createSink() };
    const seed = index + 101;
    const style = styleOf(base);
    const top = trunk(sinks, base, seed, detail);
    if (tier === "near" && style?.nuts !== false) nuts(sinks.leaves, top, seed);
    const plain = { ...COCONUT_PALM.crown, ...detail };
    const crown = style ? { ...plain, ...style.crown, ...(style.levels?.[tier] ?? {}) } : variedCrown(plain, seed);
    Array.from({ length: crown.fronds }, (_, frond) => oneFrond(sinks.leaves, top, frondFrame(frond, crown.fronds, seed + frond, crown), crown, seed * 97 + frond * 13));
    return { root: [base[0], base[1]], ...sinks };
  });
}
