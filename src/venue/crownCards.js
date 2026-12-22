// 規則見 docs/技術規範.md 第 9 節第 187 條「雨豆樹」：底平頂圓、很密的樹冠——圓頂面上鋪葉叢卡片，裡面墊一顆深色的芯（只在精緻版）。
import * as THREE from "three";
import { hash } from "../city/planMath.js";
import { MESH_ONLY, leafMaterial } from "../city/plantMaterials.js";
import { LEAF_CARD_ATLAS } from "./leafCardConfig.js";
import { CROWN } from "./zhongqinGroundsConfig.js";

const FULL_TURN = Math.PI * 2;
const between = ([low, high], t) => low + (high - low) * t;
const lumpAt = (angle, seed) => 1 + CROWN.lump * (Math.sin(angle * 3 + seed) + 0.6 * Math.sin(angle * 5 + seed * 2.3));

// up：0 是底緣、1 是頂；回傳圓頂面上的點與朝外的法線。
function onDome({ at: [cx, cz], y: [low, high], radius }, angle, up, shrink = 1) {
  const share = Math.cos((up * Math.PI) / 2) ** CROWN.flat;
  const reach = radius * share * lumpAt(angle, cx) * shrink;
  const rise = (high - low) * Math.sin((up * Math.PI) / 2) * (1 + CROWN.bump * Math.sin(angle * 4 + cz + up * 5));
  const spot = [cx + Math.cos(angle) * reach, low + rise * shrink, cz + Math.sin(angle) * reach];
  const normal = new THREE.Vector3(Math.cos(angle) * share, 0.25 + up, Math.sin(angle) * share).normalize();
  return { spot, normal };
}

function cellUv(cell) {
  const [cols, rows] = LEAF_CARD_ATLAS.grid;
  const [u, v] = [(cell % cols) / cols, 1 - Math.floor(cell / cols) / rows];
  return [[u, v - 1 / rows], [u + 1 / cols, v - 1 / rows], [u + 1 / cols, v], [u, v]];
}

function cardOf(crown, index, seed) {
  const under = index % CROWN.underEvery === 0;
  const angle = hash(seed, 1) * FULL_TURN;
  const up = under ? 0 : hash(seed, 2) ** CROWN.lowBias;
  const { spot, normal } = onDome(crown, angle, up, under ? Math.sqrt(hash(seed, 3)) : between(CROWN.depth, hash(seed, 3)));
  const centre = under ? [spot[0], crown.y[0] + hash(seed, 9) * CROWN.sag, spot[2]] : spot;
  const size = between(CROWN.size, hash(seed, 4)) / 2;
  const facing = new THREE.Vector3(normal.x + (hash(seed, 5) - 0.5) * CROWN.turn, normal.y * 0.6 + (hash(seed, 6) - 0.5) * CROWN.turn, normal.z + (hash(seed, 7) - 0.5) * CROWN.turn).normalize();
  const along = new THREE.Vector3(-facing.z, 0, facing.x).normalize().multiplyScalar(size);
  const rise = new THREE.Vector3().crossVectors(facing, along).normalize().multiplyScalar(size);
  const shade = under ? CROWN.underShade : between(CROWN.shades, up) * (1 + (hash(seed, 8) - 0.5) * CROWN.jitter);
  const at = (a, b) => [centre[0] + along.x * a + rise.x * b, centre[1] + along.y * a + rise.y * b, centre[2] + along.z * a + rise.z * b];
  return { points: [at(-1, -1), at(1, -1), at(1, 1), at(-1, 1)], normal: normal.toArray(), uv: cellUv(LEAF_CARD_ATLAS.cells[Math.floor(hash(seed, 10) * LEAF_CARD_ATLAS.cells.length)]), color: new THREE.Color(CROWN.tint).multiplyScalar(shade).toArray() };
}

function geometryOf({ position, normal, uv = null, color = null }) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  if (uv) geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  if (color) geometry.setAttribute("color", new THREE.Float32BufferAttribute(color, 3));
  return geometry;
}

function leavesOf(crowns, kit) {
  const cards = crowns.flatMap((crown, order) => Array.from({ length: Math.round(crown.radius * crown.radius * CROWN.density) }, (_, index) => cardOf(crown, index, (order + 1) * 1e4 + index)));
  const corners = [0, 1, 2, 0, 2, 3];
  const flat = (pickOf) => cards.flatMap((card) => corners.flatMap((corner) => pickOf(card, corner)));
  const mesh = new THREE.Mesh(geometryOf({ position: flat(({ points }, corner) => points[corner]), normal: flat(({ normal }) => normal), uv: flat(({ uv }, corner) => uv[corner]), color: flat(({ color }) => color) }), leafMaterial(kit, MESH_ONLY));
  mesh.name = "crownCards";
  return mesh;
}

function coreTriangles(crown) {
  const { sides, tiers, shrink } = CROWN.core;
  const at = (side, tier) => onDome(crown, (side / sides) * FULL_TURN, tier / tiers, shrink);
  const middle = { spot: [crown.at[0], crown.y[0] + CROWN.sag, crown.at[1]], normal: new THREE.Vector3(0, -1, 0) };
  return Array.from({ length: sides }, (_, side) => side).flatMap((side) => [
    ...Array.from({ length: tiers }, (_, tier) => tier).flatMap((tier) => [at(side, tier), at(side + 1, tier + 1), at(side + 1, tier), at(side, tier), at(side, tier + 1), at(side + 1, tier + 1)]),
    middle, { ...at(side, 0), normal: middle.normal }, { ...at(side + 1, 0), normal: middle.normal },
  ]);
}

function coreOf(crowns) {
  const points = crowns.flatMap(coreTriangles);
  const mesh = new THREE.Mesh(geometryOf({ position: points.flatMap(({ spot }) => spot), normal: points.flatMap(({ normal }) => normal.toArray()) }), new THREE.MeshStandardMaterial({ color: CROWN.core.color, roughness: 1, envMapIntensity: 0, side: THREE.DoubleSide }));
  mesh.name = "crownCores";
  mesh.castShadow = true;
  return mesh;
}

export const crownMeshes = (crowns, kit) => (crowns.length > 0 ? [leavesOf(crowns, kit), coreOf(crowns)] : []);
