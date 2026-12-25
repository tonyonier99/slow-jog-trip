import { BufferGeometry, Color, Float32BufferAttribute } from "three";
import { groundAt } from "./groundHeight.js";

const lengthOf = ([ax, az], [bx, bz]) => Math.hypot(bx - ax, bz - az);

function densified(path, step) {
  return path.slice(1).reduce((list, to, index) => {
    const from = path[index];
    const count = Math.max(1, Math.round(lengthOf(from, to) / step));
    return [...list, ...Array.from({ length: count }, (_, k) => [from[0] + ((to[0] - from[0]) * (k + 1)) / count, from[1] + ((to[1] - from[1]) * (k + 1)) / count])];
  }, [path[0]]);
}

function outwardAt(points, index, side) {
  const [a, b] = [points[Math.max(0, index - 1)], points[Math.min(points.length - 1, index + 1)]];
  const length = lengthOf(a, b);
  return [(side * (b[1] - a[1])) / length, (-side * (b[0] - a[0])) / length];
}

function sizes(points, taper) {
  const reach = points.slice(1).reduce((list, point, index) => [...list, list[index] + lengthOf(points[index], point)], [0]);
  const total = reach.at(-1);
  return reach.map((at) => {
    const t = Math.min(1, at / taper[0], (total - at) / taper[1]);
    return t * t * (3 - 2 * t);
  });
}

function skirtRow(point, outward, size, { out, rise, sink, profile }) {
  const base = Math.max(...profile.map(([away]) => groundAt(point[0] + outward[0] * out * away, point[1] + outward[1] * out * away)));
  return profile.flatMap(([away, up]) => [point[0] + outward[0] * out * size * away, base - sink + (sink + rise) * size * up, point[1] + outward[1] * out * size * away]);
}

export function toned(geometry, hex) {
  const color = new Color(hex).toArray();
  return geometry.setAttribute("color", new Float32BufferAttribute(Array.from({ length: geometry.attributes.position.count }, () => color).flat(), 3));
}

export function skirtGeometry(skirt) {
  const points = densified(skirt.path, skirt.step);
  const share = sizes(points, skirt.taper);
  const positions = points.flatMap((point, index) => skirtRow(point, outwardAt(points, index, skirt.side), share[index], skirt));
  const across = skirt.profile.length;
  const faces = points.slice(1).flatMap((_, row) => Array.from({ length: across - 1 }, (__, k) => [row * across + k, (row + 1) * across + k, (row + 1) * across + k + 1, row * across + k, (row + 1) * across + k + 1, row * across + k + 1]).flat());
  const geometry = new BufferGeometry().setAttribute("position", new Float32BufferAttribute(positions, 3)).setIndex(faces);
  geometry.computeVertexNormals();
  return toned(geometry.toNonIndexed(), skirt.tone);
}
