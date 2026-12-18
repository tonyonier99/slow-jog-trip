// 規則見 docs/技術規範.md 第 9 節第 63、85 條（同樣光照、只差顏色的材質併成一次繪製；CITY.batchRoughness 設了就把粗糙度相近的也併）。
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { CITY } from "./cityConfig.js";

const WHITE = 0xffffff;
const COLOR_SIZE = 3;

const batchable = (material) =>
  material.isMeshStandardMaterial && !material.transparent && material.alphaTest === 0 && !material.vertexColors && material.side === THREE.FrontSide && !material.alphaToCoverage;

const roughStep = CITY.batchRoughness ?? 0;
const roughOf = (material) => (roughStep > 0 ? Math.round(material.roughness / roughStep) : material.roughness);

const lookOf = (material) =>
  [material.type, roughOf(material), material.metalness, material.emissive.getHex(), material.emissiveIntensity, material.flatShading, material.polygonOffset, material.map?.uuid, material.normalMap?.uuid, material.normalScale.x, material.roughnessMap?.uuid, material.bumpMap?.uuid, material.aoMap?.uuid, JSON.stringify({ ...material.userData, meters: null }), material.customProgramCacheKey()].join("|");

function painted(geometry, color) {
  const copy = geometry.clone();
  const count = copy.getAttribute("position").count;
  const colors = new Float32Array(count * COLOR_SIZE);
  for (let index = 0; index < count; index += 1) color.toArray(colors, index * COLOR_SIZE);
  copy.setAttribute("color", new THREE.BufferAttribute(colors, COLOR_SIZE));
  return copy;
}

const sameIndexing = (list) => (list.every((geometry) => geometry.index) || list.every((geometry) => !geometry.index) ? list : list.map((geometry) => (geometry.index ? geometry.toNonIndexed() : geometry)));

function paintedMaterial(material) {
  const copy = material.clone();
  copy.vertexColors = true;
  copy.color.setHex(WHITE);
  if (Object.hasOwn(material, "onBeforeCompile")) copy.onBeforeCompile = material.onBeforeCompile;
  if (Object.hasOwn(material, "customProgramCacheKey")) copy.customProgramCacheKey = material.customProgramCacheKey;
  return copy;
}

function batchOf(entries) {
  if (entries.length === 1) return entries;
  const geometry = mergeGeometries(sameIndexing(entries.map(({ geometry: own, material }) => painted(own, material.color))));
  return geometry ? [{ ...entries[0], geometry, material: paintedMaterial(entries[0].material) }] : entries;
}

export function batchedEntries(entries) {
  const groups = new Map();
  entries.forEach((entry) => {
    const key = batchable(entry.material) ? `${entry.castShadow}|${lookOf(entry.material)}` : Symbol("own");
    groups.set(key, [...(groups.get(key) ?? []), entry]);
  });
  return [...groups.values()].flatMap(batchOf);
}
