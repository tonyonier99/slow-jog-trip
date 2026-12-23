import * as THREE from "three";

export const TAU = 2 * Math.PI;
export const GOLDEN = Math.PI * (3 - Math.sqrt(5));
export const RAD = Math.PI / 180;
export const DOWN = Object.freeze([0, -1, 0]);
export const between = ([low, high], share) => low + (high - low) * share;
export const add = (a, b, scale = 1) => [a[0] + b[0] * scale, a[1] + b[1] * scale, a[2] + b[2] * scale];
export const mix = (a, b, share) => a.map((value, axis) => value + (b[axis] - value) * share);
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const unit = (v) => {
  const length = Math.hypot(...v) || 1;
  return v.map((value) => value / length);
};

export function createSink() {
  const [position, normal, uv, color, index] = [[], [], [], [], []];
  const vertex = (point, facing, at, tint) => {
    position.push(...point);
    normal.push(...facing);
    uv.push(...at);
    color.push(...tint);
    return position.length / 3 - 1;
  };
  const tri = (...corners) => index.push(...corners);
  return { position, normal, uv, color, index, vertex, tri, quad: (a, b, c, d) => index.push(a, b, c, a, c, d) };
}

export function grid(sink, rows, columns, vertexAt) {
  const ids = Array.from({ length: rows + 1 }, (_, row) => Array.from({ length: columns + 1 }, (_, column) => vertexAt(row, column)));
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) sink.quad(ids[row][column], ids[row + 1][column], ids[row + 1][column + 1], ids[row][column + 1]);
  }
}

export function tube(sink, axis, radii, { sides, uvAt, tintAt, turn = 0 }) {
  const frames = axis.map((_, ring) => {
    const along = unit(add(axis[Math.min(ring + 1, axis.length - 1)], axis[Math.max(ring - 1, 0)], -1));
    const right = Math.abs(along[1]) > 0.95 ? [1, 0, 0] : unit(cross([0, 1, 0], along));
    return { right, front: cross(right, along) };
  });
  grid(sink, axis.length - 1, sides, (ring, side) => {
    const angle = (side / sides) * TAU + turn;
    const { right, front } = frames[ring];
    const facing = add(add([0, 0, 0], right, Math.cos(angle)), front, Math.sin(angle));
    return sink.vertex(add(axis[ring], facing, radii[ring]), facing, uvAt(side / sides, ring), tintAt(ring));
  });
}

export function geometryOf({ position, normal, uv, color, index }) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(color, 3));
  geometry.setIndex(index);
  return geometry;
}
