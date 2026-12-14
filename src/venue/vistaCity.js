import * as THREE from "three";
import { hash } from "../city/planMath.js";

const between = ([low, high], share) => low + (high - low) * share;
const TAU = 2 * Math.PI;

function boxPositions(radius, bearing, width, depth, height) {
  const out = [Math.sin(bearing), -Math.cos(bearing)];
  const side = [Math.cos(bearing), Math.sin(bearing)];
  const corner = (s, d, y) => [out[0] * (radius + d) + side[0] * s, y, out[1] * (radius + d) + side[1] * s];
  const [l, r] = [-width / 2, width / 2];
  const faces = [
    [corner(r, 0, 0), corner(l, 0, 0), corner(l, 0, height), corner(r, 0, height)],
    [corner(l, 0, 0), corner(l, depth, 0), corner(l, depth, height), corner(l, 0, height)],
    [corner(r, depth, 0), corner(r, 0, 0), corner(r, 0, height), corner(r, depth, height)],
    [corner(r, 0, height), corner(l, 0, height), corner(l, depth, height), corner(r, depth, height)],
  ];
  return faces.flatMap(([a, b, c, d]) => [a, c, b, a, d, c]).flat();
}

export function cityRingGeometry(ring, city) {
  const positions = [];
  const colors = [];
  const color = new THREE.Color();
  for (let index = 0, run = 0; run < TAU * ring.radius; index += 1) {
    const width = between(ring.width, hash(ring.seed + index, 1));
    const height = Math.round(between(ring.levels, hash(ring.seed + index, 2) ** 1.6)) * city.levelHeight;
    const box = boxPositions(ring.radius, (run + width / 2) / ring.radius, width, ring.depth, height);
    positions.push(...box);
    color.setHex(ring.color).multiplyScalar(city.tones[Math.floor(hash(ring.seed + index, 3) * city.tones.length)]);
    for (let vertex = 0; vertex < box.length / 3; vertex += 1) colors.push(color.r, color.g, color.b);
    run += width + between(ring.gap, hash(ring.seed + index, 4));
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}
