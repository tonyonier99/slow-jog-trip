import { BOLLARD, CHEVRON, CONE, KEEP_RIGHT, LAMP_LIGHT, LAMP_POST, MEDIAN_LAMP, SCHOOL_STREET, TIN_FENCE, UTILITY_BOX } from "./schoolStreetConfig.js";

import { minwuStops } from "./minwuStreetKit.js";
import { coastKitStops } from "./schoolCoastKit.js";

const circle = ([x, z], radius) => ({ x, z, radius });

export const streetOf = (venueId) => (Object.hasOwn(SCHOOL_STREET, venueId) ? SCHOOL_STREET[venueId] : null);

export const segmentsOf = (points) => points.slice(1).map((point, index) => [points[index], point]);

export function postsAlong([a, b], every) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const count = Math.max(1, Math.round(length / every));
  return Array.from({ length: count + 1 }, (_, index) => index / count).map((share) => [a[0] + (b[0] - a[0]) * share, a[1] + (b[1] - a[1]) * share]);
}

export const bollardSpots = (street) => (street.bollards ?? []).flatMap(({ from, to }) => postsAlong([from, to], BOLLARD.every));

export const lampsOf = (street) => [...street.lamps, ...(street.coastLamps ?? []), ...(street.lampRows ?? []).flatMap(({ from, to, every, yaw }) => postsAlong([from, to], every).map((at) => ({ at, yaw })))];

export function schoolLampGlows(venueId) {
  const street = streetOf(venueId);
  if (!street) return [];
  return lampsOf(street).map(({ at: [x, z], yaw, median = false }) => {
    const y = median ? MEDIAN_LAMP.height : LAMP_POST.height;
    const { reach, rise } = LAMP_POST.arm;
    const headAt = (turn) => Object.freeze({ x: x + Math.cos(yaw + turn) * reach, y: y + rise - LAMP_LIGHT.drop, z: z - Math.sin(yaw + turn) * reach, yaw: yaw + turn });
    return Object.freeze({ x, z, y, share: median ? LAMP_LIGHT.medianShare : LAMP_LIGHT.share, heads: Object.freeze((median ? [0, Math.PI] : [0]).map(headAt)) });
  });
}

export function schoolStreetObstacles(venueId) {
  const street = streetOf(venueId);
  if (!street) return [];
  const tinStops = street.tins.flatMap(segmentsOf).flatMap((segment) => postsAlong(segment, TIN_FENCE.stopEvery)).map((point) => circle(point, TIN_FENCE.radius));
  const keepRight = (street.keepRight ?? []).map(({ at }) => circle(at, KEEP_RIGHT.radius));
  const kitStops = street.coastLamps ? coastKitStops() : [];
  return [...kitStops, ...minwuStops(street.minwu), ...bollardSpots(street).map((point) => circle(point, BOLLARD.stop)), ...street.cones.map((point) => circle(point, CONE.radius)), ...street.chevrons.map(({ at }) => circle(at, CHEVRON.radius)), ...keepRight, ...(street.boxes ?? []).map(({ at }) => circle(at, UTILITY_BOX.radius)), ...lampsOf(street).map(({ at }) => circle(at, LAMP_POST.radiusStop)), ...tinStops];
}
