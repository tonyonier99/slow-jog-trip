import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { createFoliageMaterial } from "../city/foliage.js";
import { hash } from "../city/planMath.js";
import { padHeightAt } from "../city/stepPads.js";
import { turfEdged } from "../city/campusLawnEdge.js";
import { GARDEN_LOOK as L, LAKE_GARDEN } from "./lakeGardenConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 192 條「草坡」「日式庭園」。
const PADS = Object.freeze([LAKE_GARDEN.slope.pad, ...LAKE_GARDEN.yard.mounds]);
const groundAt = (x, z) => padHeightAt(PADS, x, z) ?? 0;
const steps = (from, to, every) => {
  const count = Math.max(1, Math.round((to - from) / every));
  return Array.from({ length: count + 1 }, (_, index) => from + ((to - from) * index) / count);
};

function geometryOf(points, order, uvs, color = 0xffffff) {
  const tone = new THREE.Color(color);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(points.flat(), 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs.flat(), 2));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(points.flatMap(() => tone.toArray()), 3));
  geometry.setIndex(order);
  geometry.computeVertexNormals();
  return geometry;
}

function turf(xs, zs, inside) {
  const points = zs.flatMap((z) => xs.map((x) => [x, groundAt(x, z) + L.lift, z]));
  const cols = xs.length;
  const order = zs.slice(1).flatMap((z, row) => xs.slice(1).flatMap((x, col) => {
    if (!inside((x + xs[col]) / 2, (z + zs[row]) / 2)) return [];
    const a = row * cols + col;
    return [a, a + cols, a + 1, a + 1, a + cols, a + cols + 1];
  }));
  return geometryOf(points, order, points.map(([x, , z]) => [x / L.grass.tile, z / L.grass.tile]));
}

function bermTurf({ at: [cx, cz], x: [x0, x1], profile }) {
  return turf(steps(cx + x0, cx + x1, 2), steps(cz + profile[0][0], cz + profile[profile.length - 1][0], L.cell), () => true);
}

const domeTurf = ({ at: [cx, cz], radius }) => turf(steps(cx - radius, cx + radius, L.cell), steps(cz - radius, cz + radius, L.cell), (x, z) => Math.hypot(x - cx, z - cz) < radius);

function alongLine(line, every) {
  return line.slice(1).flatMap((to, index) => {
    const from = line[index];
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const dir = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
    return steps(0, length, every).slice(index ? 1 : 0).map((s) => ({ at: [from[0] + dir[0] * s, from[1] + dir[1] * s], dir }));
  });
}

function strip(stops, [near, far], lift, colorAt) {
  const pointOf = ({ at: [x, z], dir }, by) => [x - dir[1] * by, groundAt(x, z) + lift, z + dir[0] * by];
  return stops.slice(1).map((stop, index) => {
    const points = [pointOf(stops[index], near), pointOf(stop, near), pointOf(stop, far), pointOf(stops[index], far)];
    return geometryOf(points, [0, 2, 1, 0, 3, 2], points.map(([x, , z]) => [x / L.stone.tile, z / L.stone.tile]), colorAt(index));
  });
}

function pathGeometry({ line, width, edge, slab, lift, tones, brick }) {
  const stops = alongLine(line, slab);
  const half = width / 2;
  return [
    ...strip(stops, [-half, half], lift, (index) => tones[Math.floor(hash(index, 5) * tones.length)]),
    ...[[-half - edge, -half], [half, half + edge]].flatMap((span) => strip(alongLine(line, 4), span, lift + 0.01, () => brick)),
  ];
}

function stoneGeometry({ at: [x, z], wide, deep, high, turn, tint }, index) {
  const sides = 8;
  const base = groundAt(x, z);
  const rim = (scale, y, salt) => Array.from({ length: sides }, (_, corner) => {
    const angle = (corner / sides) * Math.PI * 2;
    const reach = scale * (0.86 + 0.28 * hash(index * 17 + corner, 3));
    const [lx, lz] = [(Math.cos(angle) * wide * reach) / 2, (Math.sin(angle) * deep * reach) / 2];
    return [x + lx * Math.cos(turn) + lz * Math.sin(turn), base + y * (1 - 0.18 * hash(index * 31 + corner, salt)), z - lx * Math.sin(turn) + lz * Math.cos(turn)];
  });
  const rings = [rim(1, -0.05, 1), rim(1.02, high * 0.55, 7), rim(0.72, high, 9)];
  const points = [...rings.flat(), [x, base + high * 1.02, z]];
  const walls = [0, 1].flatMap((level) => Array.from({ length: sides }, (_, corner) => {
    const [a, b] = [level * sides + corner, level * sides + ((corner + 1) % sides)];
    return [a, a + sides, b, b, a + sides, b + sides];
  }));
  const top = Array.from({ length: sides }, (_, corner) => [2 * sides + corner, 3 * sides, 2 * sides + ((corner + 1) % sides)]);
  return geometryOf(points, [...walls, ...top].flat(), points.map(([px, py, pz]) => [(px + py) / L.stone.tile, (pz + py) / L.stone.tile]), tint);
}

function creekGeometry({ ring, tint, lift }) {
  const middle = [0, 1].map((axis) => ring.reduce((sum, point) => sum + point[axis], 0) / ring.length);
  const points = [middle, ...ring].map(([x, z]) => [x, lift, z]);
  const order = ring.flatMap((_, index) => [0, 1 + ((index + 1) % ring.length), 1 + index]);
  return geometryOf(points, order, points.map(([x, , z]) => [x / L.stone.tile, z / L.stone.tile]), tint);
}

function bridgeGeometry({ from, to, width, rise, thick, segments, tint }) {
  const long = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const yaw = Math.atan2(to[0] - from[0], to[1] - from[1]);
  const heightAt = (share) => 0.08 + rise * Math.sin(Math.PI * share);
  return Array.from({ length: segments }, (_, index) => {
    const [low, high] = [heightAt(index / segments), heightAt((index + 1) / segments)];
    const part = long / segments;
    const box = new THREE.BoxGeometry(width, thick, Math.hypot(part, high - low)).rotateX(-Math.atan2(high - low, part)).rotateY(yaw);
    const share = (index + 0.5) / segments;
    box.translate(from[0] + (to[0] - from[0]) * share, (low + high) / 2, from[1] + (to[1] - from[1]) * share);
    const tone = new THREE.Color(tint);
    box.setAttribute("color", new THREE.Float32BufferAttribute(Array.from({ length: box.getAttribute("position").count }, () => tone.toArray()).flat(), 3));
    return box;
  });
}

function shrubGeometry({ at: [x, z], wide, high, tint, lift }, grow, shade, index) {
  const { cols, rows, lump, speckle } = L.shrub;
  const ball = new THREE.SphereGeometry(1, cols, rows);
  const spot = ball.getAttribute("position");
  const keyOf = (k) => (k % (cols + 1) === cols ? k - cols : k) + index * 401;
  const tone = new THREE.Color(tint).multiplyScalar(shade);
  const colors = Array.from({ length: spot.count }, (_, k) => tone.clone().multiplyScalar((0.72 + 0.28 * (spot.getY(k) + 1)) * (1 - speckle / 2 + speckle * hash(keyOf(k), 6))).toArray()).flat();
  Array.from({ length: spot.count }, (_, k) => 1 - lump / 2 + lump * hash(keyOf(k), 8)).forEach((reach, k) => spot.setXYZ(k, spot.getX(k) * reach, spot.getY(k) * reach, spot.getZ(k) * reach));
  ball.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  return ball.scale((wide / 2) * grow, (high / 1.7) * grow, (wide / 2) * grow * (0.88 + 0.2 * hash(index, 4))).translate(x, groundAt(x, z) + lift + (high / 1.7) * 0.7, z);
}

const trunkGeometry = ({ at: [x, z], lift, high }) => {
  const trunk = new THREE.CylinderGeometry(0.13, 0.2, lift + high * 0.5, 7).translate(x, groundAt(x, z) + (lift + high * 0.5) / 2, z);
  const tone = new THREE.Color(0x4a3b30);
  trunk.setAttribute("color", new THREE.Float32BufferAttribute(Array.from({ length: trunk.getAttribute("position").count }, () => tone.toArray()).flat(), 3));
  return trunk;
};

function meshOf(geometries, material) {
  const mesh = new THREE.Mesh(mergeGeometries(geometries), material);
  mesh.receiveShadow = true;
  return mesh;
}

const grassMaterial = (textures, tint = L.grass.tint) => {
  const { map, normalMap } = textures.set(L.grass.texture);
  return new THREE.MeshStandardMaterial({ map, normalMap, color: tint, roughness: L.grass.roughness });
};

function yardMeshes({ mounds, path, creek, bridge, stones, shrubs }, textures) {
  const { map, normalMap } = textures.set(L.stone.texture);
  const stone = new THREE.MeshStandardMaterial({ map, normalMap, roughness: L.stone.roughness, vertexColors: true, color: new THREE.Color(...L.stone.tone) });
  const leaves = Object.assign(createFoliageMaterial(), { vertexColors: true });
  const core = new THREE.MeshStandardMaterial({ roughness: L.plain.roughness, vertexColors: true });
  return [
    meshOf(mounds.map(domeTurf), grassMaterial(textures, L.yardTint)),
    meshOf([...pathGeometry(path), creekGeometry(creek), ...bridgeGeometry(bridge), ...stones.map(stoneGeometry)], stone),
    meshOf([...shrubs.map((item, index) => shrubGeometry(item, 1, L.core, index)), ...shrubs.filter(({ trunk }) => trunk).map(trunkGeometry)], core),
    meshOf(shrubs.map((item, index) => shrubGeometry(item, L.shell, 1, index)), leaves),
  ];
}

// 見 docs/技術規範.md 第 9 節第 216 條「草地邊緣」。
const bermRing = ({ at: [cx, cz], x: [x0, x1], profile }) => [[x0, 0], [x1, 0], [x1, -1], [x0, -1]].map(([x, end]) => [cx + x, cz + profile.at(end)[0]]);
const bermMaterial = (slope, textures) => turfEdged(grassMaterial(textures), textures, { rings: [bermRing(slope)] });

export function gardenGroup(spec, textures) {
  return new THREE.Group().add(...(spec.slope ? [meshOf([bermTurf(spec.slope)], bermMaterial(spec.slope, textures))] : yardMeshes(spec, textures)));
}

export const gardenPoints = (spec) => (spec.slope ? [spec.slope.at] : spec.shrubs.map(({ at }) => at));
