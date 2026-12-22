import * as THREE from "three";

const FACES = Object.freeze([
  Object.freeze({ corners: [4, 5, 6, 7], normal: [0, 0, 1] }),
  Object.freeze({ corners: [3, 2, 6, 7], normal: [0, 1, 0] }),
  Object.freeze({ corners: [0, 1, 5, 4], normal: [0, -1, 0] }),
  Object.freeze({ corners: [0, 3, 7, 4], normal: [-1, 0, 0] }),
  Object.freeze({ corners: [1, 2, 6, 5], normal: [1, 0, 0] }),
]);
const SOLID_FACES = Object.freeze([...FACES, Object.freeze({ corners: [0, 1, 2, 3], normal: [0, 0, -1] })]);
const QUAD = Object.freeze([0, 1, 2, 0, 2, 3]);

const emptyBuffers = () => ({ position: [], normal: [], color: [] });

export const createDetailBuffers = () => ({ ...emptyBuffers(), tiled: new Map() });

export function tiledInto(buffers, texture) {
  if (!buffers.tiled.has(texture)) buffers.tiled.set(texture, emptyBuffers());
  return buffers.tiled.get(texture);
}

export function frameOf(edge) {
  return { origin: edge.a, along: [(edge.b[0] - edge.a[0]) / edge.length, (edge.b[1] - edge.a[1]) / edge.length], out: edge.normal };
}

function ordered(points, normal) {
  const [p, q, r] = points;
  const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
  const v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
  const dot = (u[1] * v[2] - u[2] * v[1]) * normal[0] + (u[2] * v[0] - u[0] * v[2]) * normal[1] + (u[0] * v[1] - u[1] * v[0]) * normal[2];
  return dot >= 0 ? points : [points[0], points[3], points[2], points[1]];
}

export function pushPanel(buffers, points, normal, color) {
  const sorted = ordered(points, normal);
  QUAD.forEach((corner) => {
    buffers.position.push(...sorted[corner]);
    buffers.normal.push(...normal);
    buffers.color.push(color.r, color.g, color.b);
  });
}

function pushFaces(buffers, frame, [s0, s1], [y0, y1], [t0, t1], color, faces) {
  const { origin, along, out } = frame;
  const at = (s, y, t) => [origin[0] + along[0] * s + out[0] * t, y, origin[1] + along[1] * s + out[1] * t];
  const corners = [at(s0, y0, t0), at(s1, y0, t0), at(s1, y1, t0), at(s0, y1, t0), at(s0, y0, t1), at(s1, y0, t1), at(s1, y1, t1), at(s0, y1, t1)];
  faces.forEach((face) => {
    const [side, up, front] = face.normal;
    const normal = [along[0] * side + out[0] * front, up, along[1] * side + out[1] * front];
    pushPanel(buffers, face.corners.map((corner) => corners[corner]), normal, color);
  });
}

export const pushBox = (buffers, frame, along, up, across, color) => pushFaces(buffers, frame, along, up, across, color, FACES);
export const pushSolidBox = (buffers, frame, along, up, across, color) => pushFaces(buffers, frame, along, up, across, color, SOLID_FACES);
const SHELL_FACES = Object.freeze([FACES[0], FACES[1]]);
const SLAB_FACES = Object.freeze([FACES[0], FACES[1], FACES[2]]);
const FIN_FACES = Object.freeze([FACES[0], FACES[3], FACES[4]]);
export const pushFin = (buffers, frame, along, up, across, color) => pushFaces(buffers, frame, along, up, across, color, FIN_FACES);
export const pushShell = (buffers, frame, along, up, across, color) => pushFaces(buffers, frame, along, up, across, color, SHELL_FACES);
export const pushSlab = (buffers, frame, along, up, across, color) => pushFaces(buffers, frame, along, up, across, color, SLAB_FACES);

export function detailMesh(buffers, material) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(buffers.position, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(buffers.normal, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(buffers.color, 3));
  const mesh = new THREE.Mesh(geometry, material);
  mesh.receiveShadow = true;
  return mesh;
}

export function tiledMeshes(buffers, roofs) {
  return [...buffers.tiled].map(([texture, tiles]) => {
    const mesh = detailMesh(tiles, roofs.of(texture));
    mesh.castShadow = true;
    return mesh;
  });
}
