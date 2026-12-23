import { hash } from "../city/planMath.js";
import { profileOf } from "../city/roadProfile.js";
import { QUALITY } from "../quality.js";
import { TOWN, TOWNS } from "./vistaTownConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 215 條「天際線」：照設定的街廓排樓與樹，撞到平面圖上的樓、路、可走範圍就不放。
const between = ([low, high], share) => low + (high - low) * share;
const whole = (range, share) => Math.round(between(range, share));
const pick = (items, share) => items[Math.min(items.length - 1, Math.floor(share * items.length))];
const boxOf = (points) => [Math.min(...points.map(([x]) => x)), Math.min(...points.map(([, z]) => z)), Math.max(...points.map(([x]) => x)), Math.max(...points.map(([, z]) => z))];
const grown = ([x0, z0, x1, z1], by) => [x0 - by, z0 - by, x1 + by, z1 + by];
const hits = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
const pieces = (line) => line.slice(1).map((point, index) => [line[index], point]);

const CLEAR = Object.freeze({ building: 3, road: 0.6, step: 12 });

// 樓離人行道外緣、樹離車道邊緣至少 CLEAR.road 公尺。
function roadBoxes(road, { walks }) {
  const profile = profileOf(road);
  if (!profile) return [];
  const reach = profile.carriage / 2 + (walks ? profile.sidewalk : 0) + CLEAR.road;
  return pieces(road.line).flatMap(([a, b]) => {
    const count = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / CLEAR.step));
    const at = (share) => [a[0] + (b[0] - a[0]) * share, a[1] + (b[1] - a[1]) * share];
    return Array.from({ length: count }, (_, index) => grown(boxOf([at(index / count), at((index + 1) / count)]), reach));
  });
}

function blockersOf(plan, walkable, rule) {
  return [...(plan?.buildings ?? []).map(({ ring }) => grown(boxOf(ring), CLEAR.building)), ...(plan?.roads ?? []).flatMap((road) => roadBoxes(road, rule)), ...walkable];
}

// 流暢與省電：遠的街廓（far）與自己有設 lite 的街廓排稀一點。
const liteShare = (zone, lite) => (lite ? (zone.lite ?? 1) * (zone.far ? TOWN.lite.far : 1) : 1);

const footprint = ({ x, z, w, d }) => [x - w / 2, z - d / 2, x + w / 2, z + d / 2];

function rowLots(zone, seed, lite) {
  const [x0, z0, x1, z1] = zone.rect;
  const alongX = zone.axis === "x";
  const [runFrom, runTo, deepFrom, deepTo] = alongX ? [x0, x1, z0, z1] : [z0, z1, x0, x1];
  const lots = [];
  const wider = lite ? TOWN.lite.wider : 1;
  const share = zone.fill * liteShare(zone, lite);
  for (let line = 0, deep = deepFrom; deep + zone.depth <= deepTo; line += 1) {
    const back = line % 2 === 1;
    let nextCross = runFrom + between(zone.cross, hash(seed + line, 11));
    for (let run = runFrom, index = 0; run < runTo; index += 1) {
      const key = seed + line * 131 + index;
      const bays = whole(zone.bays, hash(key, 1)) * wider;
      const width = bays * TOWN.bay * between([0.9, 1.12], hash(key, 2));
      if (run + width > runTo) break;
      const tall = hash(key, 3) < zone.tall;
      const levels = whole(tall ? zone.tallLevels : zone.levels, hash(key, 4));
      const [centreRun, centreDeep] = [run + width / 2, deep + zone.depth / 2 + (hash(key, 5) - 0.5) * 1.6];
      if (hash(key, 6) < share) lots.push({ x: alongX ? centreRun : centreDeep, z: alongX ? centreDeep : centreRun, w: alongX ? width : zone.depth, d: alongX ? zone.depth : width, bays, alongX, levels, style: tall ? pick(["tower", "white", "brown"], hash(key, 7)) : pick(zone.styles, hash(key, 7)), key, tower: false });
      run += width + 0.02;
      if (run > nextCross) {
        run += zone.crossGap;
        nextCross = run + between(zone.cross, hash(key, 12));
      }
    }
    deep += zone.depth + (back ? zone.lane : 1.2);
  }
  return lots;
}

function towerLots(zone, seed, lite) {
  const [x0, z0, x1, z1] = zone.rect;
  const [columns, rows] = [Math.max(1, Math.round((x1 - x0) / zone.cell)), Math.max(1, Math.round((z1 - z0) / zone.cell))];
  const [stepX, stepZ] = [(x1 - x0) / columns, (z1 - z0) / rows];
  return Array.from({ length: columns * rows }, (_, index) => {
    const key = seed + index * 17;
    const alongX = hash(key, 1) < 0.6;
    const bays = whole(zone.bays, hash(key, 2));
    const [long, deep] = [bays * TOWN.bay, between(zone.deep, hash(key, 3))];
    const [w, d] = alongX ? [long, deep] : [deep, long];
    const slack = (step, size) => Math.max(0, step - size - 6);
    const x = x0 + ((index % columns) + 0.5) * stepX + (hash(key, 4) - 0.5) * slack(stepX, w);
    const z = z0 + (Math.floor(index / columns) + 0.5) * stepZ + (hash(key, 5) - 0.5) * slack(stepZ, d);
    return hash(key, 6) < zone.fill * liteShare(zone, lite) ? { x, z, w, d, bays, alongX, levels: whole(zone.levels, hash(key, 7) ** 1.5), style: pick(zone.styles, hash(key, 8)), key, tower: true } : null;
  }).filter(Boolean);
}

// 順序就是貼圖疊 trees 那一格由左到右、由上到下的四種。
export const TREE_KITS = Object.freeze(["round", "spread", "banyan", "canopy"]);

function treeSpots(zone, seed, lite) {
  const [x0, z0, x1, z1] = zone.rect;
  const [columns, rows] = [Math.max(1, Math.floor((x1 - x0) / zone.every)), Math.max(1, Math.floor((z1 - z0) / zone.every))];
  const share = zone.fill * (lite ? TOWN.lite.trees : 1) * liteShare(zone, lite);
  return Array.from({ length: columns * rows }, (_, index) => {
    const key = seed + index * 7;
    if (hash(key, 1) >= share) return null;
    const x = x0 + ((index % columns) + 0.5 + (hash(key, 2) - 0.5) * 0.7) * ((x1 - x0) / columns);
    const z = z0 + (Math.floor(index / columns) + 0.5 + (hash(key, 3) - 0.5) * 0.7) * ((z1 - z0) / rows);
    return { x, z, size: between(zone.size, hash(key, 4)), key, kit: zone.kits ? pick(zone.kits, hash(key, 71)) : TREE_KITS[Math.floor(hash(key, 71) * TREE_KITS.length)], pit: zone.pit ?? null };
  }).filter(Boolean);
}

const SEED_STEP = 9173;
const MAKERS = Object.freeze({ rows: rowLots, towers: towerLots });

export function townPlan(venueId, plan, { lite = false, walkable = [] } = {}) {
  const spec = TOWNS[venueId];
  if (!spec) return null;
  const clearOf = (blockers) => (box) => !blockers.some((blocker) => hits(box, blocker));
  const free = clearOf(blockersOf(plan, walkable, { walks: true }));
  const zones = spec.zones.map((zone, index) => ({ zone, seed: (index + 1) * SEED_STEP }));
  const ofKind = (kind) => spec.zones.filter((zone) => zone.kind === kind);
  const half = (plan?.size ?? 0) / 2;
  const away = ({ x, z }) => Math.max(Math.abs(x), Math.abs(z)) - half;
  const lots = zones.flatMap(({ zone, seed }) => (MAKERS[zone.kind]?.(zone, seed, lite) ?? []).filter((item) => free(footprint(item)))).map((lot) => ({ ...lot, detail: TOWN.detail.filter((reach) => away(lot) < reach).length })).filter((lot) => lite || lot.tower || lot.detail === TOWN.detail.length || hash(lot.key, 9) < TOWN.behind);
  const rooted = clearOf([...blockersOf(plan, [], { walks: false }), ...lots.map(footprint)]);
  const trees = zones.flatMap(({ zone, seed }) => (zone.kind === "trees" ? treeSpots(zone, seed, lite) : [])).filter(({ x, z }) => rooted([x - 0.5, z - 0.5, x + 0.5, z + 0.5])).map((tree) => ({ ...tree, near: away(tree) < TOWN.nearTrees }));
  return Object.freeze({ lots, trees, grounds: ofKind("lawn").map((ground) => (lite ? { ...ground, rim: false } : ground)), aprons: lite ? [] : ofKind("aprons").flatMap((zone) => apronStrips(zone, plan)), streets: ofKind("street"), fences: ofKind("fence"), bays: ofKind("bays") });
}

// 平面圖上的樓牆腳外一圈水泥：每條邊往兩側各 reach 公尺，裡面那半在樓底下。
const EDGE_MIN = 2;
function apronStrips({ rect, reach, layer, tone }, plan) {
  const inside = (ring) => hits(boxOf(ring), rect);
  return (plan?.buildings ?? []).filter(({ ring }) => inside(ring)).flatMap(({ ring }) => ring.map((a, index) => [a, ring[(index + 1) % ring.length]])).flatMap(([[ax, az], [bx, bz]]) => {
    const long = Math.hypot(bx - ax, bz - az);
    if (long < EDGE_MIN) return [];
    const [dx, dz] = [((bx - ax) / long) * reach, ((bz - az) / long) * reach];
    return [{ layer, tone, corners: [[ax - dx - dz, az - dz + dx], [bx + dx - dz, bz + dz + dx], [bx + dx + dz, bz + dz - dx], [ax - dx + dz, az - dz - dx]] }];
  });
}

// 在地圖範圍內走得到的樓與樹要擋人。
const TRUNK = 0.4;
export function townBlocks(venueId, plan, walkable) {
  const town = townPlan(venueId, plan, { lite: QUALITY.id === "low", walkable });
  const half = plan.size / 2;
  const near = ([x0, z0, x1, z1]) => x0 < half && x1 > -half && z0 < half && z1 > -half;
  const rings = [...(town?.lots ?? []).map(footprint), ...(town?.fences ?? []).map(({ rect }) => rect)].filter(near).map(([x0, z0, x1, z1]) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]);
  const stops = (town?.trees ?? []).filter((tree) => !tree.near && near([tree.x, tree.z, tree.x, tree.z])).map(({ x, z }) => ({ x, z, radius: TRUNK }));
  return Object.freeze({ rings, stops });
}

// 走得到的範圍附近的樹不用平面樹片，交給一般行道樹（cityPlan.js 的 withTownTrees）；高度照樹種原本的高度換算。
export function nearTownTrees(venueId, plan, walkable) {
  const town = townPlan(venueId, plan, { lite: QUALITY.id === "low", walkable });
  return (town?.trees ?? []).filter(({ near }) => near).map(({ x, z, size, kit, pit }) => ({ kind: "tree", at: [x, z], kit, scale: size / TOWN.kitHeights[kit], ...(pit ? { pit } : {}) }));
}
