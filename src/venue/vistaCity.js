import * as THREE from "three";
import { hash } from "../city/planMath.js";

const between = ([low, high], share) => low + (high - low) * share;
const DEG = Math.PI / 180;
const FULL_TURN_DEG = 360;
const DEFAULT_LEAN = 1.6;

function boxPositions(radius, bearing, [width, depth], [base, height]) {
  const out = [Math.sin(bearing), -Math.cos(bearing)];
  const side = [Math.cos(bearing), Math.sin(bearing)];
  const corner = (s, d, y) => [out[0] * (radius + d) + side[0] * s, y, out[1] * (radius + d) + side[1] * s];
  const [l, r] = [-width / 2, width / 2];
  const top = base + height;
  const faces = [
    [corner(r, 0, base), corner(l, 0, base), corner(l, 0, top), corner(r, 0, top)],
    [corner(l, 0, base), corner(l, depth, base), corner(l, depth, top), corner(l, 0, top)],
    [corner(r, depth, base), corner(r, 0, base), corner(r, 0, top), corner(r, depth, top)],
    [corner(r, 0, top), corner(l, 0, top), corner(l, depth, top), corner(r, depth, top)],
  ];
  return faces.flatMap(([a, b, c, d]) => [a, c, b, a, d, c]).flat();
}

export function blockOf(ring, city, index, width) {
  const levels = Math.round(between(ring.levels, hash(ring.seed + index, 2) ** (ring.lean ?? DEFAULT_LEAN)));
  const boxes = [{ size: [width, ring.depth], span: [0, levels * city.levelHeight] }];
  if (!ring.crown || hash(ring.seed + index, 5) >= ring.crown.share) return boxes;
  const { shrink, levels: extra } = ring.crown;
  const rise = Math.round(between(extra, hash(ring.seed + index, 6))) * city.levelHeight;
  return [...boxes, { size: [width * shrink, ring.depth * shrink], span: [levels * city.levelHeight, rise], inset: (ring.depth * (1 - shrink)) / 2 }];
}

export function cityRingGeometry(ring, city) {
  const positions = [];
  const colors = [];
  const color = new THREE.Color();
  const [from, to] = [(ring.from ?? 0) * DEG * ring.radius, (ring.to ?? FULL_TURN_DEG) * DEG * ring.radius];
  for (let index = 0, run = from; run < to; index += 1) {
    const width = between(ring.width, hash(ring.seed + index, 1));
    const bearing = (run + width / 2) / ring.radius;
    color.setHex(ring.color).multiplyScalar(city.tones[Math.floor(hash(ring.seed + index, 3) * city.tones.length)]);
    blockOf(ring, city, index, width).forEach(({ size, span, inset = 0 }) => {
      const box = boxPositions(ring.radius + inset, bearing, size, span);
      positions.push(...box);
      for (let vertex = 0; vertex < box.length / 3; vertex += 1) colors.push(color.r, color.g, color.b);
    });
    run += width + between(ring.gap, hash(ring.seed + index, 4));
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}
