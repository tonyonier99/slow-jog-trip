// 規則見 docs/技術規範.md 第 9 節第 46 條（出海口礫石灘與河床的大圓石）。
import * as THREE from "three";
import { mergeGeometries, mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { QUALITY } from "../quality.js";
import { SHORE } from "./cityConfig.js";
import { placeInstances } from "./instances.js";
import { distanceToSegment, hash, insideRing, openRing, segmentsOf } from "./planMath.js";
import { SHORE_STONES as S } from "./qijiaochuanLook.js";
import { BANK, WATERSIDE } from "./watersideConfig.js";

const BEACH_KINDS = Object.freeze(["sand", "gravel"]);
const TERRACE_KIND = "terrace";
const GRAVEL = "gravel";

function rockGeometry(seed) {
  const raw = new THREE.IcosahedronGeometry(0.5, S.detail[QUALITY.id]);
  raw.deleteAttribute("normal");
  raw.deleteAttribute("uv");
  const rock = mergeVertices(raw);
  const position = rock.getAttribute("position");
  const squash = S.squash[0] + hash(seed, 1) * (S.squash[1] - S.squash[0]);
  for (let index = 0; index < position.count; index += 1) {
    const bump = 1 + (hash(seed * 131 + index, 2) - 0.5) * 2 * S.roughen;
    position.setXYZ(index, position.getX(index) * bump, position.getY(index) * bump * squash, position.getZ(index) * bump);
  }
  rock.computeBoundingBox();
  rock.translate(0, -rock.boundingBox.min.y * 0.7, 0);
  return rock;
}

function clusterGeometry() {
  const rocks = Array.from({ length: S.rocksPerCluster }, (_, index) => {
    const rock = rockGeometry(index + 1);
    const size = index === 0 ? 1 : 0.55 + hash(index, 3) * 0.3;
    return rock.scale(size, size, size).translate((hash(index, 4) - 0.5) * S.spread * 2, 0, (hash(index, 5) - 0.5) * S.spread * 2);
  });
  const merged = mergeGeometries(rocks);
  const position = merged.getAttribute("position");
  const uv = Float32Array.from({ length: position.count * 2 }, (_, index) => (index % 2 === 0 ? position.getX(index >> 1) : position.getZ(index >> 1) + position.getY(index >> 1)) / S.textureTile);
  merged.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  merged.computeVertexNormals();
  return merged;
}

function seaEdges(plan) {
  return plan.areas.filter((area) => area.name === SHORE.seaName).flatMap((area) => segmentsOf([...openRing(area.ring), area.ring[0]]));
}

const nearSea = (edges, x, z) => edges.some((segment) => distanceToSegment(x, z, ...segment) < S.wetReach);

function scatter(ring, { cell, share }, salt) {
  const open = openRing(ring);
  const xs = open.map(([x]) => x);
  const zs = open.map(([, z]) => z);
  const spots = [];
  for (let gx = Math.floor(Math.min(...xs) / cell); gx <= Math.max(...xs) / cell; gx += 1) {
    for (let gz = Math.floor(Math.min(...zs) / cell); gz <= Math.max(...zs) / cell; gz += 1) {
      const key = gx * 7919 + gz * 104729 + salt;
      if (hash(key, S.salts.keep) > share) continue;
      const [x, z] = [(gx + hash(key, S.salts.x)) * cell, (gz + hash(key, S.salts.z)) * cell];
      if (insideRing(x, z, open)) spots.push({ x, z, key });
    }
  }
  return spots;
}

function placed({ x, z, key }, scale, wet) {
  const palette = wet ? S.wet : S.dry;
  const size = scale[0] + hash(key, S.salts.size) ** 2 * (scale[1] - scale[0]);
  return { x, z, scale: size, yaw: hash(key, S.salts.turn) * Math.PI * 2, tint: palette[Math.floor(hash(key, S.salts.tone) * palette.length)] };
}

function beachSpots(plan, probe) {
  const edges = seaEdges(plan);
  const free = ({ x, z }) => !probe.inWater(x, z) && !probe.inBuilding(x, z) && !probe.onRoadSurface(x, z);
  return plan.areas
    .filter((area) => BEACH_KINDS.includes(area.kind))
    .flatMap((area, index) => scatter(area.ring, S.beach, index))
    .filter(free)
    .map((spot) => placed(spot, S.beach.scale, nearSea(edges, spot.x, spot.z)));
}

function bedSpots(plan) {
  const gravel = plan.areas.filter((area) => area.kind === TERRACE_KIND && area.surface === GRAVEL);
  const tops = gravel.flatMap((area, index) => scatter(area.ring, S.bed, index + 500)).map((spot) => placed(spot, S.bed.scale, false));
  const edges = gravel.flatMap((area, index) =>
    segmentsOf([...openRing(area.ring), area.ring[0]]).flatMap(([a, b], side) => {
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return Array.from({ length: Math.floor(length / S.bed.edge) }, (_, step) => {
        const ratio = (step + hash(index * 31 + side * 7 + step, S.salts.x)) / Math.max(1, length / S.bed.edge);
        return placed({ x: a[0] + (b[0] - a[0]) * ratio, z: a[1] + (b[1] - a[1]) * ratio, key: index * 977 + side * 61 + step }, S.bed.scale, true);
      });
    }),
  );
  return { tops, edges };
}

function stoneMaterial(textures) {
  const { normalMap } = textures.set(S.texture);
  return new THREE.MeshStandardMaterial({ normalMap, roughness: S.roughness, metalness: 0 });
}

const level = (geometry, y) => geometry.clone().translate(0, y, 0);

export function buildShoreStones(plan, probe, textures) {
  const geometry = clusterGeometry();
  const material = stoneMaterial(textures);
  const range = S.range[QUALITY.id];
  const part = (y) => ({ geometry: level(geometry, y), material, tinted: true, loaded: true });
  const { tops, edges } = bedSpots(plan);
  const group = new THREE.Group();
  group.add(
    placeInstances([part(S.beach.lift)], beachSpots(plan, probe), { range }),
    placeInstances([part(-BANK.drop + WATERSIDE.terrace.lift)], tops, { range }),
    placeInstances([part(-BANK.drop)], edges, { range }),
  );
  return group;
}
