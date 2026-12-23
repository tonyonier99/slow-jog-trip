import { CITY, ROAD_DETAIL, ROADS } from "./cityConfig.js";

export const profileOf = (road) => profileWith(road, ROADS, CITY);

// 第 169 條「小地圖」：小地圖工具用同一套算法、傳入該地點的道路設定。
export function profileWith(road, roads, city) {
  const spec = roads[road.class];
  if (!spec) return null;
  if (!spec.drivable) return { ...spec, width: road.width ?? spec.width, carriage: road.width ?? spec.width, sidewalk: 0, lanes: 0 };
  if (road.width) return { ...spec, width: road.width, laneWidth: road.width, carriage: road.width, sidewalk: 0, lanes: 1 };
  const fallback = road.oneway ? Math.ceil(spec.lanes / 2) : spec.lanes;
  const lanes = Math.min(ROAD_DETAIL.maxLanes, road.lanes ?? fallback);
  const sidewalk = city.sidewalk ?? spec.sidewalk;
  // 見 docs/技術規範.md 第 9 節第 163 條「193 縣道車道寬」。
  if (road.laneWidth) return { ...spec, sidewalk, lanes, laneWidth: road.laneWidth, carriage: lanes * road.laneWidth, width: Math.max(spec.width, lanes * road.laneWidth + 2 * sidewalk) };
  return { ...spec, sidewalk, lanes, carriage: lanes * spec.laneWidth };
}

export const reachOf = (profile) => Math.max(profile.width, profile.carriage + 2 * profile.sidewalk) / 2 + CITY.bridgeSlack;

const SAME_SPOT = 0.05;

export function junctionCounter(roads) {
  const seen = new Map();
  const keyOf = ([x, z]) => `${x},${z}`;
  roads.forEach((road) => new Set(road.line.map(keyOf)).forEach((key) => seen.set(key, (seen.get(key) ?? 0) + 1)));
  return (point) => seen.get(keyOf(point)) ?? 0;
}

export function deadEnds(road, run, joined) {
  const [first, last] = [road.line[0], road.line.at(-1)];
  const same = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < SAME_SPOT;
  if (same(first, last)) return [false, false];
  return [[run[0].a, first], [run.at(-1).b, last]].map(([reached, end]) => same(reached, end) && joined(end) <= 1);
}

export function runsOf(items, test) {
  const runs = [[]];
  items.forEach((item) => {
    if (test(item)) runs.at(-1).push(item);
    else if (runs.at(-1).length > 0) runs.push([]);
  });
  return runs.filter((run) => run.length > 0);
}

// 見 docs/技術規範.md 第 9 節第 215 條「第二輪」：同一直線上首尾相接的小段接成一段，樣子不變、三角形少。
const JOIN_GAP = 0.001;
const touching = (last, next) => last.dir[0] === next.dir[0] && last.dir[1] === next.dir[1] && Math.hypot(last.b[0] - next.a[0], last.b[1] - next.a[1]) < JOIN_GAP;
export const joinedRuns = (pieces) =>
  pieces.reduce((runs, piece) => {
    const last = runs.at(-1);
    if (!last || !touching(last, piece)) return [...runs, piece];
    return [...runs.slice(0, -1), { ...last, b: piece.b, mid: [(last.a[0] + piece.b[0]) / 2, (last.a[1] + piece.b[1]) / 2] }];
  }, []);

export function offsetPieces(line, offset, step) {
  const pieces = [];
  for (let index = 1; index < line.length; index += 1) {
    const [ax, az] = line[index - 1];
    const [bx, bz] = line[index];
    const length = Math.hypot(bx - ax, bz - az);
    if (length === 0) continue;
    const [dx, dz] = [(bx - ax) / length, (bz - az) / length];
    const [ox, oz] = [-dz * offset, dx * offset];
    const count = Math.max(1, Math.round(length / step));
    for (let piece = 0; piece < count; piece += 1) {
      const [from, to] = [(piece / count) * length, ((piece + 1) / count) * length];
      const a = [ax + dx * from + ox, az + dz * from + oz];
      const b = [ax + dx * to + ox, az + dz * to + oz];
      pieces.push({ a, b, mid: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], dir: [dx, dz], order: piece });
    }
  }
  return pieces;
}
