import { CITY } from "./cityConfig.js";

const QUAD = Object.freeze([0, 1, 2, 0, 2, 3]);
const SIDES = Object.freeze([[1, 0], [0, 1], [-1, 0], [0, -1]]);

const shifted = ([x, z], [nx, nz], distance) => [x + nx * distance, z + nz * distance];
const inward = (edge) => [-edge.normal[0], -edge.normal[1]];

export const hasArcade = (edge) => Boolean(CITY.arcade) && edge.shop && edge.arcadeOk !== false && edge.length >= CITY.arcade.minLength && (!CITY.arcade.streets || CITY.arcade.streets.includes(edge.street));

export function arcadeBack(edge) {
  return { ...edge, a: shifted(edge.a, inward(edge), CITY.arcade.depth), b: shifted(edge.b, inward(edge), CITY.arcade.depth) };
}

function facing(corners, normal) {
  const [p, q, r] = corners;
  const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
  const v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
  const dot = (u[1] * v[2] - u[2] * v[1]) * normal[0] + (u[2] * v[0] - u[0] * v[2]) * normal[1] + (u[0] * v[1] - u[1] * v[0]) * normal[2];
  return dot >= 0 ? corners : [corners[0], corners[3], corners[2], corners[1]];
}

const levelUv = ([x, , z]) => [x, z];
const uprightUv = (normal) => ([x, y, z]) => [z * normal[0] - x * normal[2], y];

function pushFlat(buffers, corners, normal, paint) {
  const ordered = facing(corners, normal);
  const uvOf = normal[1] === 0 ? uprightUv(normal) : levelUv;
  QUAD.forEach((corner) => {
    const [x, y, z] = ordered[corner];
    buffers.position.push(x, y, z);
    buffers.normal.push(...normal);
    buffers.uv.push(...uvOf(ordered[corner]));
    buffers.color.push(paint.color.r, paint.color.g, paint.color.b);
    buffers.aFacade.push(...paint.facade);
    buffers.aSeed.push(paint.seed.value);
    buffers.aWindow.push(0, 0, paint.seed.window?.[2] ?? 0);
    buffers.aGround?.push(-1, 0, 0, 0);
    buffers.aBright?.push(0);
  });
}

function pushCeiling(buffers, edge, back, paint) {
  const y = CITY.arcade.clear;
  pushFlat(buffers, [[edge.a[0], y, edge.a[1]], [back.a[0], y, back.a[1]], [back.b[0], y, back.b[1]], [edge.b[0], y, edge.b[1]]], [0, -1, 0], paint);
}

function pushEnd(buffers, outer, inner, toward, paint) {
  const y = CITY.arcade.clear;
  const corners = [[outer[0], 0, outer[1]], [inner[0], 0, inner[1]], [inner[0], y, inner[1]], [outer[0], y, outer[1]]];
  pushFlat(buffers, corners, [toward[0], 0, toward[1]], paint);
}

function pushColumn(buffers, [cx, cz], along, out, paint) {
  const half = CITY.arcade.column / 2;
  const corner = (s, t) => [cx + along[0] * s * half + out[0] * t * half, cz + along[1] * s * half + out[1] * t * half];
  SIDES.forEach(([s, t]) => {
    const normal = [along[0] * s + out[0] * t, along[1] * s + out[1] * t];
    const [p, q] = s !== 0 ? [corner(s, -s), corner(s, s)] : [corner(t, t), corner(-t, t)];
    const y = CITY.arcade.clear;
    pushFlat(buffers, [[p[0], 0, p[1]], [q[0], 0, q[1]], [q[0], y, q[1]], [p[0], y, p[1]]], [normal[0], 0, normal[1]], paint);
  });
}

export function pushArcade(buffers, edge, paint) {
  const back = arcadeBack(edge);
  const along = [(edge.b[0] - edge.a[0]) / edge.length, (edge.b[1] - edge.a[1]) / edge.length];
  pushCeiling(buffers, edge, back, paint);
  pushEnd(buffers, edge.a, back.a, along, paint);
  pushEnd(buffers, edge.b, back.b, [-along[0], -along[1]], paint);
  const count = Math.max(2, Math.round(edge.length / CITY.arcade.spacing) + 1);
  const half = CITY.arcade.column / 2;
  for (let index = 0; index < count; index += 1) {
    const travel = half + ((edge.length - CITY.arcade.column) * index) / (count - 1);
    pushColumn(buffers, shifted(shifted(edge.a, along, travel), inward(edge), half), along, edge.normal, paint);
  }
}
