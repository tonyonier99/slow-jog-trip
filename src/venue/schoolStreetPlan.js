import { CHEVRON, CONE, LAMP_POST, SCHOOL_STREET, TIN_FENCE, UTILITY_BOX } from "./schoolStreetConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 86、88 條。
const circle = ([x, z], radius) => ({ x, z, radius });

export const streetOf = (venueId) => (Object.hasOwn(SCHOOL_STREET, venueId) ? SCHOOL_STREET[venueId] : null);

export const segmentsOf = (points) => points.slice(1).map((point, index) => [points[index], point]);

export function postsAlong([a, b], every) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const count = Math.max(1, Math.round(length / every));
  return Array.from({ length: count + 1 }, (_, index) => index / count).map((share) => [a[0] + (b[0] - a[0]) * share, a[1] + (b[1] - a[1]) * share]);
}

export const lampsOf = (street) => [...street.lamps, ...(street.lampRows ?? []).flatMap(({ from, to, every, yaw }) => postsAlong([from, to], every).map((at) => ({ at, yaw })))];

export function schoolStreetObstacles(venueId) {
  const street = streetOf(venueId);
  if (!street) return [];
  const tinStops = street.tins.flatMap(segmentsOf).flatMap((segment) => postsAlong(segment, TIN_FENCE.stopEvery)).map((point) => circle(point, TIN_FENCE.radius));
  return [...street.cones.map((point) => circle(point, CONE.radius)), ...street.chevrons.map(({ at }) => circle(at, CHEVRON.radius)), ...(street.boxes ?? []).map(({ at }) => circle(at, UTILITY_BOX.radius)), ...lampsOf(street).map(({ at }) => circle(at, LAMP_POST.radiusStop)), ...tinStops];
}
