import { ACTIVE_CITY } from "./cityConfig.js";
import { MARKET } from "./nightMarketConfig.js";
import { cleanRing, distanceToSegment, hash, ringCenter, segmentsOf } from "./planMath.js";

// 規則見 docs/技術規範.md 第 9 節第 60 條。這個檔不引入 three，檢查與平面圖都能用。
export const MARKET_LOOK = MARKET[ACTIVE_CITY] ?? null;

const JOIN = 1.5;
const MIN_EDGE = 1.5;
const POST_STOP = 0.15;

const linesOf = (roads, names) => roads.filter((road) => names.includes(road.name)).map((road) => road.line);
const nearLines = (x, z, lines, reach) => lines.some((line) => segmentsOf(line).some(([a, b]) => distanceToSegment(x, z, a, b) <= reach));

function isShed(building, lines, sheds) {
  if (building.use !== sheds.use || Number(building.levels ?? 1) > sheds.maxLevels) return false;
  const [x, z] = ringCenter(building.ring);
  return nearLines(x, z, lines, sheds.reach);
}

export function withoutMarketSheds(plan, market = MARKET_LOOK) {
  if (!market) return { plan, sheds: [] };
  const lines = linesOf(plan.roads, market.streets);
  const ordered = plan.buildings.map((building, order) => ({ ...building, order: building.order ?? order }));
  const sheds = ordered.filter((building) => isShed(building, lines, market.sheds));
  return { plan: { ...plan, buildings: ordered.filter((building) => !sheds.includes(building)) }, sheds };
}

function junctionsOf(roads, names) {
  const own = linesOf(roads, names);
  return roads
    .filter((road) => !names.includes(road.name))
    .flatMap((road) => road.line)
    .filter(([x, z]) => nearLines(x, z, own, JOIN));
}

const nearJunction = (x, z, junctions, clear) => junctions.some(([jx, jz]) => Math.hypot(jx - x, jz - z) < clear);

function placement(spot, probe, walkable, stall) {
  const reach = stall.lineClear + stall.radius;
  const ahead = [spot.x + spot.out[0] * reach, spot.z + spot.out[1] * reach];
  const sides = [-1, 1].map((side) => [spot.x + spot.along[0] * side * stall.radius, spot.z + spot.along[1] * side * stall.radius]);
  const points = [[spot.x, spot.z], ...sides];
  if (points.some(([x, z]) => probe.inBuilding(x, z) || probe.inWater(x, z))) return null;
  if (points.every(([x, z]) => !walkable({ x, z }))) return { ...spot, solid: false };
  return [...points, ahead].every(([x, z]) => walkable({ x, z })) ? { ...spot, solid: true } : null;
}

function streetFacing(edge, lines, names, market) {
  const ahead = [edge.mid[0] + edge.normal[0] * market.facing.probe, edge.mid[1] + edge.normal[1] * market.facing.probe];
  return names.find((name, index) => {
    const own = lines[index];
    const near = own.some((line) => segmentsOf(line).some(([a, b]) => distanceToSegment(edge.mid[0], edge.mid[1], a, b) <= market.facing.reach));
    const closer = own.some((line) => segmentsOf(line).some(([a, b]) => distanceToSegment(ahead[0], ahead[1], a, b) < distanceToSegment(edge.mid[0], edge.mid[1], a, b)));
    return near && closer;
  }) ?? null;
}

export function marketEdges(buildings, roads, probe, market = MARKET_LOOK) {
  if (!market) return [];
  const lines = market.streets.map((name) => linesOf(roads, [name]));
  // 見 docs/技術規範.md 第 9 節第 164 條「夜市招牌」。
  return buildings.filter((building) => building.named?.marketFront !== false).flatMap((building) =>
    building.edges.flatMap((edge, edgeIndex) => {
      if (edge.length < market.facing.minEdge) return [];
      const street = edge.street && market.streets.includes(edge.street) && edge.faces ? edge.street : streetFacing(edge, lines, market.streets, market);
      const clear = !probe.inBuilding(edge.mid[0] + edge.normal[0] * market.facing.clear, edge.mid[1] + edge.normal[1] * market.facing.clear);
      return street && clear ? [{ building, edge, edgeIndex, street }] : [];
    }),
  );
}

const crowded = (spot, taken, radius) => taken.some((item) => Math.hypot(item.x - spot.x, item.z - spot.z) < item.radius + radius);

function facadeGap(probe, point, side, facing) {
  for (let gap = facing.step; gap <= facing.reach; gap += facing.step) {
    if (probe.inBuilding(point[0] + side[0] * gap, point[1] + side[1] * gap)) return gap;
  }
  return null;
}

function lineSpots(line, street, probe, market) {
  const { stall, facing } = market;
  return segmentsOf(line).flatMap(([a, b], segment) => {
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const dir = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
    return Array.from({ length: Math.floor(length / stall.every) }, (_, slot) => {
      const centre = [a[0] + dir[0] * (slot + 0.5) * stall.every, a[1] + dir[1] * (slot + 0.5) * stall.every];
      return [-1, 1].flatMap((hand) => {
        const side = [-dir[1] * hand, dir[0] * hand];
        const salt = Math.round(centre[0] * 13 + centre[1] * 7) * 2 + (hand > 0 ? 1 : 0) + segment;
        const gap = facadeGap(probe, centre, side, facing);
        const back = gap === null ? null : gap - stall.out[0] - hash(salt, 201) * (stall.out[1] - stall.out[0]);
        if (back === null || back < stall.keep) return [];
        const along = hand > 0 ? dir : [-dir[0], -dir[1]];
        return [{ salt, slot, x: centre[0] + side[0] * back, z: centre[1] + side[1] * back, along, out: [-side[0], -side[1]], kind: stall.kinds[Math.floor(hash(salt, 202) * stall.kinds.length)], street }];
      });
    });
  }).flat();
}

const BACK_MATCH = 0.5;
const keptOut = (spot, zones) => zones.some(({ rect: [x0, z0, x1, z1], back }) =>
  spot.x > x0 && spot.x < x1 && spot.z > z0 && spot.z < z1 && -(spot.out[0] * back[0] + spot.out[1] * back[1]) > BACK_MATCH);

const inAreas = (spot, areas) => areas.some(([x0, z0, x1, z1]) => spot.x > x0 && spot.x < x1 && spot.z > z0 && spot.z < z1);

// 見 docs/技術規範.md 第 9 節第 172 條「攤車」、第 202 條。
export function stallSpots(roads, probe, walkable, taken, market = MARKET_LOOK) {
  if (!market) return [];
  const { stall } = market;
  const junctions = junctionsOf(roads, market.streets);
  return roads
    .filter((road) => market.stallStreets.includes(road.name) && !road.noStalls)
    .flatMap((road) => lineSpots(road.line, road.name, probe, market))
    .filter((spot) => spot.slot % stall.gapEvery !== stall.gapEvery - 1)
    .filter((spot) => inAreas(spot, market.stallAreas) && !keptOut(spot, market.stallKeepOut ?? []))
    .filter((spot) => !nearJunction(spot.x, spot.z, junctions, stall.junctionClear))
    .filter((spot) => !crowded(spot, taken, stall.radius * stall.overlap))
    .map((spot) => placement(spot, probe, walkable, stall))
    .filter(Boolean);
}

export function stallObstacles(spots, market = MARKET_LOOK) {
  if (!market) return [];
  const { radius, pair } = market.stall;
  return spots.filter(({ solid }) => solid).flatMap(({ x, z, along }) => [-1, 1].map((side) => ({ x: x + along[0] * side * radius * pair, z: z + along[1] * side * radius * pair, radius })));
}

export function stallGlows(spots, market = MARKET_LOOK) {
  if (!market) return [];
  const { every, height, share } = market.light.lamps;
  return spots.filter((_, index) => index % every === 0).map(({ x, z }) => ({ x, y: height, z, share }));
}

// 見 docs/技術規範.md 第 9 節第 202 條「夜晚」：店面的燈照到路面。
export function shopGlows(fronts, market = MARKET_LOOK) {
  if (!market) return [];
  const { every, height, out, share } = market.light.shops;
  return fronts.flatMap(({ edge: { a, b, length, normal } }) => {
    const count = Math.max(1, Math.round(length / every));
    return Array.from({ length: count }, (_, index) => {
      const part = (index + 0.5) / count;
      return { x: a[0] + (b[0] - a[0]) * part + normal[0] * out, z: a[1] + (b[1] - a[1]) * part + normal[1] * out, y: height, share };
    });
  });
}

export function marketWays(roads, market = MARKET_LOOK) {
  if (!market) return [];
  return linesOf(roads, market.stallStreets).flatMap((line) => segmentsOf(line).filter(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]) > 1).map(([a, b]) => ({ a, b })));
}

function outward([a, b], length, centre) {
  const normal = [-(b[1] - a[1]) / length, (b[0] - a[0]) / length];
  const toward = (centre[0] - a[0]) * normal[0] + (centre[1] - a[1]) * normal[1];
  return toward > 0 ? [-normal[0], -normal[1]] : normal;
}

function ringStreetEdges(ring, lines, reach) {
  const centre = ringCenter(ring);
  return segmentsOf([...ring, ring[0]])
    .map(([a, b]) => ({ a, b, length: Math.hypot(b[0] - a[0], b[1] - a[1]) }))
    .filter(({ a, b, length }) => length >= MIN_EDGE && nearLines((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, lines, reach / 2))
    .map((edge) => ({ ...edge, out: outward([edge.a, edge.b], edge.length, centre) }));
}

export function shedEdges(sheds, roads, market = MARKET_LOOK) {
  if (!market) return { rings: [], edges: [] };
  const lines = linesOf(roads, market.streets);
  const rings = sheds.map((shed) => cleanRing(shed.ring)).filter((ring) => ring.length >= 3);
  return { rings, edges: rings.flatMap((ring) => ringStreetEdges(ring, lines, market.sheds.reach)) };
}

export function postsAlong(edge, sheds) {
  const count = Math.max(1, Math.round(edge.length / sheds.postEvery));
  const along = [(edge.b[0] - edge.a[0]) / edge.length, (edge.b[1] - edge.a[1]) / edge.length];
  return Array.from({ length: count + 1 }, (_, index) => {
    const s = Math.min(edge.length - sheds.post, Math.max(sheds.post, (edge.length * index) / count));
    return { s, x: edge.a[0] + along[0] * s, z: edge.a[1] + along[1] * s };
  });
}

export function shedObstacles(sheds, roads, market = MARKET_LOOK) {
  if (!market) return [];
  return shedEdges(sheds, roads, market).edges.flatMap((edge) => postsAlong(edge, market.sheds)).map(({ x, z }) => ({ x, z, radius: market.sheds.post / 2 + POST_STOP }));
}
