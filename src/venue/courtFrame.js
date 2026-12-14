import { footprintBox } from "../city/landmarkPick.js";
import { openRing } from "../city/planMath.js";

const EAST = Object.freeze([1, 0]);

export function orientedBox(ring) {
  const { center, width, depth, yaw } = footprintBox({ ring }, EAST);
  const facing = [Math.sin(yaw), Math.cos(yaw)];
  const side = [-facing[1], facing[0]];
  const alongFacing = depth >= width;
  const long = alongFacing ? facing : side;
  return { center, long, short: [-long[1], long[0]], length: Math.max(width, depth), width: Math.min(width, depth) };
}

export const boxPoint = (box, [a, b]) => [box.center[0] + a * box.long[0] + b * box.short[0], box.center[1] + a * box.long[1] + b * box.short[1]];

export const perp = ([x, z]) => [-z, x];

export const courtPoint = (court, [s, t]) => {
  const across = perp(court.axis);
  return [court.center[0] + s * court.axis[0] + t * across[0], court.center[1] + s * court.axis[1] + t * across[1]];
};

export const yawOf = ([x, z]) => Math.atan2(x, z);

export function arc([cs, ct], radius, from, to, steps) {
  return Array.from({ length: steps + 1 }, (_, index) => {
    const angle = from + ((to - from) * index) / steps;
    return [cs + radius * Math.cos(angle), ct + radius * Math.sin(angle)];
  });
}

const signedTwice = (ring) => ring.reduce((sum, [x, z], index) => {
  const [nx, nz] = ring[(index + 1) % ring.length];
  return sum + x * nz - nx * z;
}, 0);

function outwardNormal(from, to, sign) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
  const [dx, dz] = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
  return sign > 0 ? [dz, -dx] : [-dz, dx];
}

export function edgesOf(ring) {
  const open = openRing(ring);
  const sign = Math.sign(signedTwice(open));
  return open.map((from, index) => {
    const to = open[(index + 1) % open.length];
    return { from, to, length: Math.hypot(to[0] - from[0], to[1] - from[1]), normal: outwardNormal(from, to, sign) };
  });
}

export function offsetRing(ring, distance) {
  const edges = edgesOf(ring);
  return edges.map((edge, index) => {
    const before = edges[(index + edges.length - 1) % edges.length].normal;
    const sum = [before[0] + edge.normal[0], before[1] + edge.normal[1]];
    const size = Math.hypot(sum[0], sum[1]) || 1;
    const bisector = [sum[0] / size, sum[1] / size];
    const stretch = Math.min(2, 1 / Math.max(0.5, bisector[0] * edge.normal[0] + bisector[1] * edge.normal[1]));
    return [edge.from[0] + bisector[0] * distance * stretch, edge.from[1] + bisector[1] * distance * stretch];
  });
}

export const closeRing = (ring) => [...ring, ring[0]];
