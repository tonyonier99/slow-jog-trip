// 規則見 docs/技術規範.md 第 9 節第 145 條「地面收邊」：草地緣石、方形樹穴、排水溝蓋、伸縮縫（都是場地零件，跟著場地合併網格）。
import { beam, box, piece, posed } from "../city/landmarkParts.js";
import { metricShape } from "./courtSurface.js";
import { EDGING } from "./campusEdgingConfig.js";

const legsOf = ({ line, closed = false }) => {
  const points = closed ? [...line, line[0]] : line;
  return points.slice(1).map((to, index) => [points[index], to]);
};

const unit = ([ax, az], [bx, bz]) => {
  const length = Math.hypot(bx - ax, bz - az);
  return { length, along: [(bx - ax) / length, (bz - az) / length] };
};

const moved = ([x, z], [dx, dz], by) => [x + dx * by, z + dz * by];

function curb([a, b], high) {
  const { wide, look } = EDGING.curb;
  const { along } = unit(a, b);
  const [p, q] = [moved(a, along, -wide / 2), moved(b, along, wide / 2)];
  return beam(look, [p[0], high / 2, p[1]], [q[0], high / 2, q[1]], [wide, high]);
}

export const edgingPieces = (spec) => legsOf(spec).map((leg) => curb(leg, spec.high ?? EDGING.curb.high));

function stops([a, b], every) {
  const { length, along } = unit(a, b);
  const count = Math.max(1, Math.round(length / every));
  return Array.from({ length: count }, (_, index) => ({ at: moved(a, along, ((index + 0.5) / count) * length), along }));
}

function grate({ at: [x, z], along }, base) {
  const { size, thick, look } = EDGING.grate;
  return posed(box(look, [size[0], thick, size[1]], [0, base + thick / 2, 0]), { yaw: Math.atan2(-along[1], along[0]), at: [x, 0, z] });
}

export const drainPieces = ({ line, every, lift = 0 }) => legsOf({ line }).flatMap((leg) => stops(leg, every)).map((stop) => grate(stop, lift));

function joint({ at, along: [dx, dz] }, width, base) {
  const { wide, thick, lift, look } = EDGING.joint;
  const across = [-dz, dx];
  const [p, q] = [moved(at, across, -width / 2), moved(at, across, width / 2)];
  const y = base + lift + thick / 2;
  return beam(look, [p[0], y, p[1]], [q[0], y, q[1]], [wide, thick]);
}

export const jointPieces = ({ line, width, every, lift = 0 }) => legsOf({ line }).flatMap((leg) => stops(leg, every)).map((stop) => joint(stop, width, lift));

const square = ([x, z], half) => [[x - half, z - half], [x + half, z - half], [x + half, z + half], [x - half, z + half]];

export function pitPieces({ at: centre, size }) {
  const { rim, high, look, soil, soilLook } = EDGING.pit;
  const inner = size / 2 - rim / 2;
  const frame = legsOf({ line: square(centre, inner), closed: true }).map(([a, b]) => {
    const { along } = unit(a, b);
    const [p, q] = [moved(a, along, -rim / 2), moved(b, along, rim / 2)];
    return beam(look, [p[0], high / 2, p[1]], [q[0], high / 2, q[1]], [rim, high]);
  });
  return [...frame, piece(soilLook, metricShape(square(centre, inner - rim / 2), soil, 1))];
}

export const edgingPoints = (site) => [...site.edgings.flatMap(({ line }) => line), ...site.drains.flatMap(({ line }) => line), ...site.joints.flatMap(({ line }) => line), ...site.pits.map(({ at }) => at)];
