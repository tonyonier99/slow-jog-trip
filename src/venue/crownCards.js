// 規則見 docs/技術規範.md 第 9 節第 187 條「雨豆樹」：底平頂圓、很密的樹冠——圓頂面上鋪葉叢卡片，裡面墊一顆深色的芯（只在精緻版）。
import * as THREE from "three";
import { hash } from "../city/planMath.js";
import { MESH_ONLY, leafMaterial } from "../city/plantMaterials.js";
import { hedgeWallMaterial } from "./hedgeWall.js";
import { LEAF_CARD_ATLAS } from "./leafCardConfig.js";
import { CROWN } from "./zhongqinGroundsConfig.js";

const FULL_TURN = Math.PI * 2;
const between = ([low, high], t) => low + (high - low) * t;
// 見 docs/技術規範.md 第 9 節第 204 條「樹冠」：crown.look 只蓋掉這一棵的密度、葉子大小、顏色、外形，沒設照舊用 CROWN。
const lookOf = (crown) => (crown.look ? { ...CROWN, ...crown.look } : CROWN);
const lumpAt = (angle, seed) => 1 + CROWN.lump * (Math.sin(angle * 3 + seed) + 0.6 * Math.sin(angle * 5 + seed * 2.3));

// up：0 是底緣、1 是頂；回傳圓頂面上的點與朝外的法線。
function onDome(crown, angle, up, shrink = 1) {
  const { at: [cx, cz], y: [low, high], radius } = crown;
  const share = Math.cos((up * Math.PI) / 2) ** lookOf(crown).flat;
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
  const look = lookOf(crown);
  const under = index % look.underEvery === 0;
  const angle = hash(seed, 1) * FULL_TURN;
  const up = under ? 0 : hash(seed, 2) ** look.lowBias;
  const { spot, normal } = onDome(crown, angle, up, under ? Math.sqrt(hash(seed, 3)) : between(look.depth, hash(seed, 3)));
  const centre = under ? [spot[0], crown.y[0] + hash(seed, 9) * look.sag, spot[2]] : spot;
  const size = between(look.size, hash(seed, 4)) / 2;
  const facing = new THREE.Vector3(normal.x + (hash(seed, 5) - 0.5) * look.turn, normal.y * 0.6 + (hash(seed, 6) - 0.5) * look.turn, normal.z + (hash(seed, 7) - 0.5) * look.turn).normalize();
  const along = new THREE.Vector3(-facing.z, 0, facing.x).normalize().multiplyScalar(size);
  const rise = new THREE.Vector3().crossVectors(facing, along).normalize().multiplyScalar(size);
  const shade = under ? look.underShade : between(look.shades, up) * (1 + (hash(seed, 8) - 0.5) * look.jitter);
  const at = (a, b) => [centre[0] + along.x * a + rise.x * b, centre[1] + along.y * a + rise.y * b, centre[2] + along.z * a + rise.z * b];
  return { points: [at(-1, -1), at(1, -1), at(1, 1), at(-1, 1)], normal: normal.toArray(), uv: cellUv(LEAF_CARD_ATLAS.cells[Math.floor(hash(seed, 10) * LEAF_CARD_ATLAS.cells.length)]), color: new THREE.Color(crown.tint ?? look.tint).multiplyScalar(shade).toArray() };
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
  const cards = crowns.flatMap((crown, order) => Array.from({ length: Math.round(crown.radius * crown.radius * lookOf(crown).density) }, (_, index) => cardOf(crown, index, (order + 1) * 1e4 + index)));
  const corners = [0, 1, 2, 0, 2, 3];
  const flat = (pickOf) => cards.flatMap((card) => corners.flatMap((corner) => pickOf(card, corner)));
  const mesh = new THREE.Mesh(geometryOf({ position: flat(({ points }, corner) => points[corner]), normal: flat(({ normal }) => normal), uv: flat(({ uv }, corner) => uv[corner]), color: flat(({ color }) => color) }), leafMaterial(kit, MESH_ONLY));
  mesh.name = "crownCards";
  return mesh;
}

function coreTriangles(crown) {
  const { sides, tiers, shrink } = lookOf(crown).core;
  const at = (side, tier) => onDome(crown, (side / sides) * FULL_TURN, tier / tiers, shrink);
  const middle = { spot: [crown.at[0], crown.y[0] + CROWN.sag, crown.at[1]], normal: new THREE.Vector3(0, -1, 0) };
  return Array.from({ length: sides }, (_, side) => side).flatMap((side) => [
    ...Array.from({ length: tiers }, (_, tier) => tier).flatMap((tier) => [at(side, tier), at(side + 1, tier + 1), at(side + 1, tier), at(side, tier), at(side, tier + 1), at(side + 1, tier + 1)]),
    middle, { ...at(side, 0), normal: middle.normal }, { ...at(side + 1, 0), normal: middle.normal },
  ]);
}

// 每個三角形照它最正對的那個方向貼，圖才不會在陡的面上被拉長。
function faceUv(corners, corner) {
  const [a, b, c] = corners.map(({ spot }) => new THREE.Vector3(...spot));
  const facing = b.clone().sub(a).cross(c.clone().sub(a)).toArray().map(Math.abs);
  const away = facing.indexOf(Math.max(...facing));
  const [across, up] = [[2, 1], [0, 2], [0, 1]][away];
  const { spot } = corners[corner];
  return [spot[across] / CROWN.core.leafMeters, spot[up] / CROWN.core.leafMeters];
}

function coreOf(crowns) {
  const points = crowns.flatMap(coreTriangles);
  // 見第 208 條「雨豆樹」：芯貼同一張葉面圖，從葉叢縫隙或樹下看進去也是葉子，不是一顆素色的球。
  const material = hedgeWallMaterial(new THREE.Color(lookOf(crowns[0]).core.color));
  material.side = THREE.DoubleSide;
  material.roughness = 1;
  material.envMapIntensity = 0;
  const uv = points.flatMap((_, index) => faceUv(points.slice(index - (index % 3), index - (index % 3) + 3), index % 3));
  const mesh = new THREE.Mesh(geometryOf({ position: points.flatMap(({ spot }) => spot), normal: points.flatMap(({ normal }) => normal.toArray()), uv }), material);
  mesh.name = "crownCores";
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

export const crownMeshes = (crowns, kit) => (crowns.length > 0 ? [leavesOf(crowns, kit), coreOf(crowns)] : []);
