import { CITY, OBSTACLES, ROAD_DETAIL } from "./cityConfig.js";
import { closestOnSegment, distanceToSegment, insideRing, openRing, segmentsOf } from "./planMath.js";
import { profileOf, reachOf } from "./roadProfile.js";
import { addRing, createBoxIndex, insideAny } from "./spatialIndex.js";
import { surveyWater } from "./waterPlan.js";
import { insideConvex } from "./convexClip.js";
import { frameOf } from "./planFrame.js";

const ROAD_RANK = Object.freeze(["walk", "paved", "avenue", "street", "lane", "path"]);
const NEIGHBOURS = Object.freeze([-1, 0, 1].flatMap((dx) => [-1, 0, 1].map((dz) => Object.freeze([dx, dz]))));
const OPEN_KINDS = Object.freeze(["park", "green", "lawn", "sacred", "lot", "forest", "sand"]);
const NO_WATERSIDE = Object.freeze({ spans: Object.freeze([]), inPit: () => false, inFill: () => false });
const createGrid = () => createBoxIndex(CITY.collisionCell);

function addSegments(grid, line, reach, extra) {
  segmentsOf(line).forEach(([a, b]) => {
    const item = { a, b, reach, ...extra };
    grid.add(Math.min(a[0], b[0]) - reach, Math.min(a[1], b[1]) - reach, Math.max(a[0], b[0]) + reach, Math.max(a[1], b[1]) + reach, item);
  });
}

function buildGrids(plan) {
  const solids = createGrid();
  const opens = createGrid();
  const waters = createGrid();
  const rivers = createGrid();
  const roads = createGrid();
  plan.buildings.forEach((building) => addRing(solids, openRing(building.ring)));
  plan.areas.forEach((area) => {
    if (area.kind === "water") addRing(waters, openRing(area.ring));
    if (OPEN_KINDS.includes(area.kind)) addRing(opens, openRing(area.ring));
  });
  const water = surveyWater(plan);
  water.streams.forEach(({ a, b }) => addSegments(rivers, [a, b], water.half, {}));
  plan.roads.forEach((road, index) => {
    const profile = profileOf(road);
    if (!profile?.walkable) return;
    addSegments(roads, road.line, reachOf(profile), { name: road.name, index, kind: road.class, drivable: profile.drivable, carriage: profile.carriage, surface: profile.carriage / 2 + profile.sidewalk });
  });
  return { solids, opens, waters, rivers, roads };
}

function obstacleGrid(obstacles) {
  const index = createBoxIndex(OBSTACLES.cell);
  obstacles.forEach((obstacle) => index.add(obstacle.x, obstacle.z, obstacle.x, obstacle.z, obstacle));
  const around = (x, z) => NEIGHBOURS.flatMap(([dx, dz]) => index.at(x + dx * OBSTACLES.cell, z + dz * OBSTACLES.cell));
  return (x, z, body) => around(x, z).some((obstacle) => Math.hypot(obstacle.x - x, obstacle.z - z) < obstacle.radius + body);
}

const pastPoint = (x, z, [px, pz], [dx, dz]) => (x - px) * dx + (z - pz) * dz;

function spanFinder(spans) {
  const index = createGrid();
  spans.forEach((span) => {
    const last = span.beams.length - 1;
    span.beams.forEach((beam, at) => addSegments(index, [beam.a, beam.b], span.half, { dir: beam.dir, shutFrom: at === 0 && span.dead[0], shutTo: at === last && span.dead[1] }));
  });
  const onDeck = (x, z, item) => !(item.shutFrom && pastPoint(x, z, item.a, item.dir) < 0) && !(item.shutTo && pastPoint(x, z, item.b, item.dir) > 0);
  return (x, z) => index.at(x, z).some((item) => distanceToSegment(x, z, item.a, item.b) <= item.reach && onDeck(x, z, item));
}

export function createLiveObstacles() {
  const tests = new Map();
  function blocked(x, z, body) {
    for (const test of tests.values()) if (test(x, z, body)) return true;
    return false;
  }
  return Object.freeze({ set: (key, obstacles) => tests.set(key, obstacleGrid(obstacles)), delete: (key) => tests.delete(key), blocked });
}

const NO_LIVE = Object.freeze({ blocked: () => false });

export function withObstacles(collision, obstacles, live = NO_LIVE) {
  const fixed = obstacleGrid(obstacles);
  const isClear = (point) => collision.isWalkable(point) && !fixed(point.x, point.z, CITY.bodyRadius);
  const isWalkable = (point) => isClear(point) && !live.blocked(point.x, point.z, CITY.bodyRadius);
  const resolveMove = (from, to) => {
    const allowed = live.blocked(from.x, from.z, CITY.bodyRadius) ? isClear : isWalkable;
    return [to, { x: to.x, z: from.z }, { x: from.x, z: to.z }].find(allowed) ?? from;
  };
  return Object.freeze({ ...collision, isWalkable, resolveMove, ...trunkProbe(collision, obstacles) });
}

// 見 docs/技術規範.md 第 9 節第 156 條「鏡頭避樹幹」：CITY.cameraTrunks 為真時 probe 多一個 inTrunk（樹幹碰撞半徑內）給第三人稱鏡頭用；沒設照舊。
function trunkProbe(collision, obstacles) {
  if (CITY.cameraTrunks !== true) return {};
  const trunks = obstacleGrid(obstacles.filter((obstacle) => obstacle.trunk));
  const before = collision.probe.inTrunk;
  return { probe: Object.freeze({ ...collision.probe, inTrunk: (x, z) => trunks(x, z, 0) || (before ? before(x, z) : false) }) };
}

export function withSolids(collision, rings) {
  if (rings.length === 0) return collision;
  const inside = insideAny(rings, CITY.collisionCell, insideRing);
  const isWalkable = (point) => collision.isWalkable(point) && !inside(point.x, point.z);
  const resolveMove = (from, to) => [to, { x: to.x, z: from.z }, { x: from.x, z: to.z }].find(isWalkable) ?? from;
  const probe = Object.freeze({ ...collision.probe, inBuilding: (x, z) => collision.probe.inBuilding(x, z) || inside(x, z) });
  return Object.freeze({ ...collision, isWalkable, resolveMove, probe });
}

// 見 docs/技術規範.md 第 9 節第 164 條「文華路可站」：CITY.walkBeyond 列出的矩形 [x0, z0, x1, z1] 雖在地圖邊緣外也算可走；沒設照舊。
const WALK_BEYOND = CITY.walkBeyond ?? Object.freeze([]);
const inWalkBeyond = (x, z) => WALK_BEYOND.some(([x0, z0, x1, z1]) => x >= x0 && x <= x1 && z >= z0 && z <= z1);

export function createCityCollision(plan, waterside = NO_WATERSIDE) {
  const { solids, opens, waters, rivers, roads } = buildGrids(plan);
  const limit = plan.size / 2 - CITY.edgeMargin;
  const own = frameOf(plan).own;
  const beyondEdge = own ? (x, z) => !insideConvex(own, [x, z]) : (x, z) => Math.abs(x) > limit || Math.abs(z) > limit;
  const outside = (x, z) => beyondEdge(x, z) && !inWalkBeyond(x, z);
  const near = (grid, x, z) => grid.at(x, z).filter((item) => distanceToSegment(x, z, item.a, item.b) <= item.reach);
  const onRoad = (x, z) => near(roads, x, z).length > 0;
  const onSpan = spanFinder(waterside.spans);
  const inWater = (x, z) => (near(rivers, x, z).length > 0 || waters.at(x, z).some((ring) => insideRing(x, z, ring))) && !waterside.inFill(x, z);
  const crossable = (x, z) => (waterside.inPit(x, z) ? onSpan(x, z) : onRoad(x, z));

  function pointFree(x, z) {
    if (outside(x, z)) return false;
    if (solids.at(x, z).some((ring) => insideRing(x, z, ring))) return false;
    return !inWater(x, z) || crossable(x, z);
  }

  const radius = CITY.bodyRadius;
  const isWalkable = ({ x, z }) =>
    pointFree(x, z) && pointFree(x + radius, z) && pointFree(x - radius, z) && pointFree(x, z + radius) && pointFree(x, z - radius);

  function resolveMove(from, to) {
    const options = [to, { x: to.x, z: from.z }, { x: from.x, z: to.z }];
    return options.find(isWalkable) ?? from;
  }

  function streetNameAt(x, z) {
    const named = near(roads, x, z).filter((item) => item.name);
    return named.length > 0 ? named[0].name : "";
  }

  const inBuilding = (x, z) => solids.at(x, z).some((ring) => insideRing(x, z, ring));
  const solidCount = (x, z) => solids.at(x, z).filter((ring) => insideRing(x, z, ring)).length;
  const inCarriageway = (x, z, exceptIndex = -1) =>
    roads.at(x, z).some((item) => item.drivable && item.index !== exceptIndex && distanceToSegment(x, z, item.a, item.b) <= item.carriage / 2 - ROAD_DETAIL.carriagewayInset);

  function drivableRoadAt(x, z) {
    const found = near(roads, x, z).filter((item) => item.drivable);
    if (found.length === 0) return null;
    const best = found.reduce((a, b) => (distanceToSegment(x, z, a.a, a.b) <= distanceToSegment(x, z, b.a, b.b) ? a : b));
    const length = Math.hypot(best.b[0] - best.a[0], best.b[1] - best.a[1]) || 1;
    return { index: best.index, carriage: best.carriage, dir: [(best.b[0] - best.a[0]) / length, (best.b[1] - best.a[1]) / length] };
  }

  function roadKindAt(x, z) {
    const found = near(roads, x, z);
    return ROAD_RANK.find((kind) => found.some((item) => item.kind === kind)) ?? null;
  }

  function offFootway(x, z, clear) {
    const item = roads.at(x, z).find((road) => !road.drivable && distanceToSegment(x, z, road.a, road.b) < clear);
    if (!item) return [x, z];
    const [cx, cz] = closestOnSegment(x, z, item.a, item.b);
    const away = Math.hypot(x - cx, z - cz);
    const length = Math.hypot(item.b[0] - item.a[0], item.b[1] - item.a[1]) || 1;
    const [nx, nz] = away > 0 ? [(x - cx) / away, (z - cz) / away] : [-(item.b[1] - item.a[1]) / length, (item.b[0] - item.a[0]) / length];
    return [cx + nx * clear, cz + nz * clear];
  }

  const centreGap = (x, z) => roads.at(x, z).reduce((nearest, item) => Math.min(nearest, distanceToSegment(x, z, item.a, item.b)), Infinity);
  const onRoadSurface = (x, z) => roads.at(x, z).some((item) => distanceToSegment(x, z, item.a, item.b) <= item.surface + ROAD_DETAIL.carriagewayInset);
  const inOpenArea = (x, z) => opens.at(x, z).some((ring) => insideRing(x, z, ring));

  const laneGap = (x, z) => roads.at(x, z).reduce((nearest, item) => Math.min(nearest, distanceToSegment(x, z, item.a, item.b) - item.carriage / 2), Infinity);
  const probe = Object.freeze({ inBuilding, inCarriageway, inWater, drivableRoadAt, roadKindAt, streetNameAt, onRoadSurface, onDeck: onSpan, inOpenArea, offFootway, centreGap, laneGap, solidCount });
  return Object.freeze({ isWalkable, resolveMove, streetNameAt, probe });
}

export function findStart(plan, collision) {
  const candidates = plan.roads
    .filter((road) => CITY.startRoadClasses.includes(road.class) && road.line.length > 1)
    .map((road) => ({ from: road.line[0], to: road.line[1] }))
    .filter(({ from }) => collision.isWalkable({ x: from[0], z: from[1] }))
    .sort((a, b) => Math.hypot(...a.from) - Math.hypot(...b.from));
  if (candidates.length === 0) throw new Error("平面圖裡找不到可以起跑的路");
  const { from, to } = candidates[0];
  return { x: from[0], z: from[1], yaw: Math.atan2(-(to[0] - from[0]), -(to[1] - from[1])) };
}
