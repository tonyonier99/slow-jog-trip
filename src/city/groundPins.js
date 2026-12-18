// 規則見 docs/技術規範.md 第 9 節第 72 條：建築整棟用同一個底高（不跟著坡度歪），坡下那側露出的地基另外補一圈。
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { GROUND } from "./groundConfig.js";
import { surfaceAt } from "./groundHeight.js";
import { distanceToSegment, insideRing, openRing } from "./planMath.js";

function footprintLevels(ring) {
  const { sample, bury } = GROUND.footing;
  const xs = ring.map(([x]) => x);
  const zs = ring.map(([, z]) => z);
  const heights = [];
  for (let x = Math.min(...xs); x <= Math.max(...xs); x += sample) {
    for (let z = Math.min(...zs); z <= Math.max(...zs); z += sample) if (insideRing(x, z, ring)) heights.push(surfaceAt(x, z));
  }
  ring.forEach(([x, z]) => heights.push(surfaceAt(x, z)));
  const [low, high] = [Math.min(...heights), Math.max(...heights)];
  return { low, level: Math.max(low, high - bury) };
}

export function settleFootprints(rings) {
  return rings.map(openRing).filter((ring) => ring.length >= 3).map((ring) => ({ ring, ...footprintLevels(ring) }));
}

function bucketsOf(sites) {
  const { bucket, reach } = GROUND.footing;
  const table = new Map();
  sites.forEach((site, index) => {
    const xs = site.ring.map(([x]) => x);
    const zs = site.ring.map(([, z]) => z);
    for (let bx = Math.floor((Math.min(...xs) - reach) / bucket); bx <= Math.floor((Math.max(...xs) + reach) / bucket); bx += 1) {
      for (let bz = Math.floor((Math.min(...zs) - reach) / bucket); bz <= Math.floor((Math.max(...zs) + reach) / bucket); bz += 1) {
        const key = `${bx},${bz}`;
        table.set(key, [...(table.get(key) ?? []), index]);
      }
    }
  });
  return (x, z) => table.get(`${Math.floor(x / bucket)},${Math.floor(z / bucket)}`) ?? [];
}

function near(site, x, z) {
  if (insideRing(x, z, site.ring)) return true;
  return site.ring.some((point, index) => distanceToSegment(x, z, point, site.ring[(index + 1) % site.ring.length]) <= GROUND.footing.reach);
}

function pinsFor(geometry, matrix, sites, lookup) {
  const position = geometry.attributes.position;
  const pins = new Float32Array(position.count * 2);
  const spot = new THREE.Vector3();
  let found = 0;
  for (let index = 0; index < position.count; index += 1) {
    spot.fromBufferAttribute(position, index).applyMatrix4(matrix);
    const hit = lookup(spot.x, spot.z).find((site) => near(sites[site], spot.x, spot.z));
    if (hit === undefined) continue;
    pins.set([1, sites[hit].level], index * 2);
    found += 1;
  }
  return found ? pins : null;
}

const fixed = (material) => [material].flat().some((item) => item?.defines && "GROUND_FIXED" in item.defines);

function upright(geometry) {
  if (!geometry.boundingBox) geometry.computeBoundingBox();
  const { min, max } = geometry.boundingBox;
  return max.y - min.y > GROUND.footing.upright && min.y < GROUND.footing.upright;
}

export function pinBuildings(parts, sites) {
  const lookup = bucketsOf(sites);
  const seen = new Set();
  parts.forEach((root) => {
    root.updateMatrixWorld(true);
    root.traverse((node) => {
      if (!node.isMesh || node.isInstancedMesh || node.isSkinnedMesh || fixed(node.material) || !upright(node.geometry)) return;
      const pins = pinsFor(node.geometry, node.matrixWorld, sites, lookup);
      if (!pins) return;
      const geometry = seen.has(node.geometry) ? node.geometry.clone() : node.geometry;
      seen.add(geometry);
      geometry.setAttribute("groundPin", new THREE.BufferAttribute(pins, 2));
      node.geometry = geometry;
    });
  });
}

function skirtWall(a, b, level) {
  const { dig, rise, minShow } = GROUND.footing;
  const bottom = Math.min(surfaceAt(...a), surfaceAt(...b), surfaceAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)) - dig;
  if (level - bottom < minShow + dig) return null;
  const top = level + rise;
  const corners = [[a[0], bottom, a[1]], [b[0], bottom, b[1]], [b[0], top, b[1]], [a[0], top, a[1]]];
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute([0, 1, 2, 0, 2, 3].flatMap((k) => corners[k]), 3));
  return geometry;
}

export function buildFootings(sites) {
  const walls = sites.flatMap(({ ring, level }) => ring.map((point, index) => skirtWall(point, ring[(index + 1) % ring.length], level))).filter(Boolean);
  const group = new THREE.Group();
  if (walls.length === 0) return group;
  const geometry = mergeGeometries(walls);
  geometry.computeVertexNormals();
  const material = new THREE.MeshStandardMaterial({ color: GROUND.footing.tint, roughness: 0.95, side: THREE.DoubleSide });
  material.defines = { GROUND_FIXED: "" };
  const mesh = new THREE.Mesh(geometry, material);
  Object.assign(mesh, { receiveShadow: true, castShadow: false });
  group.add(mesh);
  return group;
}
