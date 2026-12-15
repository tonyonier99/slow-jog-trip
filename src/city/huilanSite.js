// 規則見 docs/技術規範.md 第 9 節第 48 條（洄瀾橋東端：紅磚廣場、橘色仿木欄杆、移民廊道步道欄杆與路燈）。
import { CITY } from "./cityConfig.js";
import { distanceToSegment, insideRing, openRing } from "./planMath.js";
import { CORRIDOR, MUSEUM, PLAZA } from "./qijiaochuanLook.js";

const DEG = Math.PI / 180;

export const plazaSpot = (angleDeg, radius = PLAZA.radius) => [PLAZA.centre[0] + Math.cos(angleDeg * DEG) * radius, PLAZA.centre[1] + Math.sin(angleDeg * DEG) * radius];

export function plazaRailPosts() {
  if (!CITY.huilan) return [];
  return PLAZA.arcs.map(([from, to]) => {
    const length = ((to - from) * DEG) * PLAZA.radius;
    const count = Math.max(1, Math.round(length / PLAZA.rail.postStep));
    return Array.from({ length: count + 1 }, (_, index) => plazaSpot(from + ((to - from) * index) / count));
  });
}

const nearLine = (line, [x, z], reach) => line.some(([px, pz]) => Math.hypot(px - x, pz - z) <= reach);

export function corridorRoad(plan) {
  if (!CITY.huilan) return null;
  return plan.roads.find((road) => road.class === CORRIDOR.roadClass && !road.name && nearLine(road.line, CORRIDOR.near, CORRIDOR.reach)) ?? null;
}

export function corridorFrame(plan) {
  const road = corridorRoad(plan);
  if (!road) return null;
  const pairs = road.line.slice(1).map((b, index) => [road.line[index], b]);
  const [a, b] = pairs.reduce((best, pair) => (Math.hypot(pair[1][0] - pair[0][0], pair[1][1] - pair[0][1]) > Math.hypot(best[1][0] - best[0][0], best[1][1] - best[0][1]) ? pair : best));
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const along = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  const out = [-along[1] * CORRIDOR.rail.side, along[0] * CORRIDOR.rail.side];
  return Object.freeze({ origin: a, along, out, length, offset: CORRIDOR.width / 2 + CORRIDOR.rail.gap });
}

export const corridorSpot = (frame, s, t = frame.offset) => [frame.origin[0] + frame.along[0] * s + frame.out[0] * t, frame.origin[1] + frame.along[1] * s + frame.out[1] * t];

export function corridorRange(frame) {
  return [CORRIDOR.rail.trim[0], frame.length - CORRIDOR.rail.trim[1]];
}

export function corridorLamps(frame) {
  const [from, to] = corridorRange(frame);
  const count = Math.floor((to - from) / CORRIDOR.lamp.step);
  return Array.from({ length: count + 1 }, (_, index) => from + index * CORRIDOR.lamp.step);
}

function facing([a, b], ring) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const along = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  const out = [-along[1], along[0]];
  const probe = [(a[0] + b[0]) / 2 + out[0], (a[1] + b[1]) / 2 + out[1]];
  const sign = insideRing(probe[0], probe[1], ring) ? -1 : 1;
  return Object.freeze({ frame: Object.freeze({ origin: a, along, out: [out[0] * sign, out[1] * sign] }), length });
}

export function museumOf(plan) {
  if (!CITY.huilan) return null;
  const building = plan.buildings.find((item) => insideRing(MUSEUM.at[0], MUSEUM.at[1], openRing(item.ring)));
  if (!building) return null;
  const ring = openRing(building.ring);
  const edges = ring.map((a, index) => [a, ring[(index + 1) % ring.length]]);
  const face = edges.reduce((best, edge) => (distanceToSegment(...PLAZA.centre, ...edge) < distanceToSegment(...PLAZA.centre, ...best) ? edge : best));
  return facing(face, ring);
}

function stopsAlong(points, step, radius) {
  return points.slice(1).flatMap((b, index) => {
    const a = points[index];
    const count = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
    return Array.from({ length: count }, (_, k) => ({ x: a[0] + ((b[0] - a[0]) * k) / count, z: a[1] + ((b[1] - a[1]) * k) / count, radius }));
  });
}

export function siteStops(plan) {
  const { step, radius } = CORRIDOR.stops;
  const plaza = plazaRailPosts().flatMap((posts) => stopsAlong(posts, step, radius));
  const frame = corridorFrame(plan);
  if (!frame) return plaza;
  const [from, to] = corridorRange(frame);
  return [...plaza, ...stopsAlong([corridorSpot(frame, from), corridorSpot(frame, to)], step, radius)];
}
