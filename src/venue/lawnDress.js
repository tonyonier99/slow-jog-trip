import * as THREE from "three";
import { box, piece, posed, post } from "../city/landmarkParts.js";
import { LAWN_DRESS } from "./campusGroundsConfig.js";
import { lawnRockPieces } from "./lakeDress.js";

// 規則見 docs/技術規範.md 第 9 節第 76 條（草坪圓形石板、踏石、踩出來的小徑）。
const lerp = (a, b, share) => [a[0] + (b[0] - a[0]) * share, a[1] + (b[1] - a[1]) * share];

function noise(seed) {
  const value = Math.sin(seed * LAWN_DRESS.salt[0]) * LAWN_DRESS.salt[1];
  return value - Math.floor(value);
}

function circlePieces({ at, radius }) {
  const { thick, sides, material } = LAWN_DRESS.circle;
  return [post(material, radius, thick, [at[0], 0, at[1]], sides)];
}

function stonePieces({ from, to, count }) {
  const { size, thick, material, jitter } = LAWN_DRESS.stones;
  const yaw = Math.atan2(-(to[1] - from[1]), to[0] - from[0]) + Math.PI / 2;
  return Array.from({ length: count }, (_, index) => (index + 0.5) / count).map((share, index) => {
    const [x, z] = lerp(from, to, share);
    const turn = yaw + (noise(index + 1) - 0.5) * jitter;
    return posed(box(material, [size[0], thick, size[1]], [0, 0, 0]), { yaw: turn, at: [x, 0, z] });
  });
}

function blob(material, [x, z], radius, { sides, rough, lift }, key) {
  const ring = Array.from({ length: sides }, (_, index) => {
    const angle = (index / sides) * Math.PI * 2;
    const reach = radius * (1 + (noise(key * 7.3 + index) - 0.5) * rough);
    return [x + Math.cos(angle) * reach, z + Math.sin(angle) * reach];
  });
  const position = [x, lift, z, ...ring.flatMap(([px, pz]) => [px, lift, pz])];
  const index = ring.flatMap((_, corner) => [0, 1 + ((corner + 1) % sides), 1 + corner]);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(position.map((_, k) => (k % 3 === 1 ? 1 : 0)), 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute([x, z, ...ring.flat()], 2));
  geometry.setIndex(index);
  return piece(material, geometry);
}

// 見 docs/技術規範.md 第 9 節第 159 條「草坪土徑硬邊」：小徑可帶 look 蓋掉 LAWN_DRESS.path 的欄位；沒帶照舊。
const pathLook = (spec) => ({ ...LAWN_DRESS.path, ...(spec.look ?? {}) });

function pathStops({ line, width, seed }, { step, wiggle }) {
  return line.slice(1).flatMap((to, leg) => {
    const from = line[leg];
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const side = [-(to[1] - from[1]) / length, (to[0] - from[0]) / length];
    const count = Math.max(1, Math.ceil(length / step));
    return Array.from({ length: count }, (_, index) => {
      const key = seed + leg * count + index;
      const sway = Math.sin((leg * count + index) * wiggle.pace + seed) * wiggle.reach * width;
      const [x, z] = lerp(from, to, index / count);
      return { key, side, at: [x + side[0] * sway, z + side[1] * sway] };
    });
  });
}

function stopPieces({ key, side, at }, width, { grow, worn, core, crumbs }) {
  const halfWidth = width / 2;
  const kept = [blob(worn.material, at, halfWidth * worn.scale * (1 + (noise(key + 0.3) - 0.5) * grow), worn, key + 0.1)];
  if (noise(key + 0.7) > core.gaps) kept.push(blob(core.material, at, halfWidth * (1 + (noise(key) - 0.5) * grow), core, key));
  if (noise(key + 0.9) < crumbs.share) {
    const reach = halfWidth * (crumbs.reach[0] + noise(key + 1.1) * (crumbs.reach[1] - crumbs.reach[0])) * (noise(key + 1.3) < 0.5 ? -1 : 1);
    kept.push(blob(core.material, [at[0] + side[0] * reach, at[1] + side[1] * reach], halfWidth * crumbs.size, crumbs, key + 2.1));
  }
  return kept;
}

function pathPieces(spec) {
  const look = pathLook(spec);
  return pathStops(spec, look).flatMap((stop) => stopPieces(stop, spec.width, look));
}

export function lawnDressPieces(spec) {
  return [...spec.circles.flatMap(circlePieces), ...spec.stones.flatMap(stonePieces), ...spec.paths.flatMap(pathPieces), ...lawnRockPieces(spec.rocks ?? [])];
}
