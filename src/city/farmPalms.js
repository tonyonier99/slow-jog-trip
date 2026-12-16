// 規則見 docs/技術規範.md 第 9 節第 59 條（路外農地的檳榔與香蕉）。
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { placeInstances } from "./instances.js";
import { frondGeometry, leafCardMaterial } from "./palmFronds.js";
import { LEAF_CARDS } from "./palmFrondConfig.js";
import { FARM_PALMS } from "./farmPalmConfig.js";

const TAU = 2 * Math.PI;

function stemGeometry(stem, card) {
  const position = [];
  const normal = [];
  const uv = [];
  const color = [];
  const tint = new THREE.Color(stem.color);
  for (let ring = 0; ring <= stem.rings; ring += 1) {
    const share = ring / stem.rings;
    const radius = stem.base + (stem.top - stem.base) * share;
    const shade = ring % 2 === 0 ? 1 : stem.scar;
    for (let side = 0; side <= stem.sides; side += 1) {
      const angle = (side / stem.sides) * TAU;
      position.push(Math.cos(angle) * radius + stem.lean * share * share, stem.height * share, Math.sin(angle) * radius);
      normal.push(Math.cos(angle), 0, Math.sin(angle));
      uv.push(card.rachisU, stem.uvV);
      color.push(tint.r * shade, tint.g * shade, tint.b * shade);
    }
  }
  const index = [];
  const row = stem.sides + 1;
  for (let ring = 0; ring < stem.rings; ring += 1) {
    for (let side = 0; side < stem.sides; side += 1) {
      const [a, b] = [ring * row + side, (ring + 1) * row + side];
      index.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(color, 3));
  geometry.setIndex(index);
  return geometry;
}

function template(spec) {
  const card = LEAF_CARDS[spec.card];
  const top = [spec.stem.lean, spec.stem.height, 0];
  const crowns = spec.seeds.map((seed) => ({ top, seed, crown: spec.crown }));
  const leaves = crowns.map((crown) => frondGeometry([crown], card));
  return leaves.map((leaf) => ({ geometry: mergeGeometries([stemGeometry(spec.stem, card), leaf]), material: leafCardMaterial(card), tinted: false, loaded: true }));
}

export function plantFarmPalms(palms) {
  const group = new THREE.Group();
  Object.keys(FARM_PALMS.kinds).forEach((kind) => {
    if (!palms.some((palm) => palm.kind === kind)) return;
    const pieces = template(FARM_PALMS.kinds[kind]);
    pieces.forEach((piece, variant) => {
      const spots = palms.filter((palm) => palm.kind === kind && palm.variant % pieces.length === variant);
      if (spots.length > 0) group.add(placeInstances([piece], spots, { castShadow: false, range: FARM_PALMS.range }));
    });
  });
  return group;
}
