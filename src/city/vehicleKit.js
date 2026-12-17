// 規則見 docs/技術規範.md 第 9 節第 66 條。
import * as THREE from "three";
import { QUALITY } from "../quality.js";
import { INSTANCES } from "./cityConfig.js";
import { placeInstances } from "./instances.js";
import { VEHICLES } from "./vehicleConfig.js";
import { vehicleMaterial, vehicleShadowMaterial } from "./vehicleMaterial.js";

const kits = new WeakMap();

function prepared(geometry) {
  const uv = geometry.getAttribute("uv");
  const flipped = Float32Array.from(uv.array, (value, index) => (index % 2 === 1 ? 1 - value : value));
  const color = geometry.getAttribute("color");
  const shade = color ? Float32Array.from({ length: color.count * 3 }, (_, index) => color.getComponent(Math.floor(index / 3), index % 3)) : null;
  const copy = new THREE.BufferGeometry().setIndex(geometry.index).setAttribute("position", geometry.getAttribute("position")).setAttribute("normal", geometry.getAttribute("normal")).setAttribute("uv", new THREE.BufferAttribute(flipped, 2));
  return shade ? copy.setAttribute("color", new THREE.BufferAttribute(shade, 3)) : copy;
}

function meshesByName(scene) {
  const found = {};
  scene.traverse((node) => {
    if (node.isMesh) found[node.name] = prepared(node.geometry);
  });
  return found;
}

function loadKit(textures) {
  if (!kits.has(textures)) {
    const maps = textures.set(VEHICLES.atlas);
    const loading = import("three/addons/loaders/GLTFLoader.js")
      .then(({ GLTFLoader }) => new GLTFLoader().loadAsync(VEHICLES.file))
      .then((gltf) => ({ meshes: meshesByName(gltf.scene), body: vehicleMaterial(maps), shadow: vehicleShadowMaterial(maps) }));
    kits.set(textures, loading);
  }
  return kits.get(textures);
}

function bands(kind, range) {
  const gap = INSTANCES.refreshStep * 2;
  return VEHICLES.levels[kind][QUALITY.id].map(({ level, upTo }, index, tiers) => ({ level, from: index === 0 ? 0 : tiers[index - 1].upTo + gap, range: Math.min(upTo, range) })).filter(({ from, range: to }) => to > from);
}

function modelPieces(kit, model, list, kind, options) {
  return bands(kind, options.range).map(({ level, from, range }) => {
    const geometry = kit.meshes[`${model}_${level}`];
    if (!geometry) throw new Error(`車輛模型檔裡找不到 ${model}_${level}`);
    return placeInstances([{ geometry, material: kit.body, tinted: true, loaded: true }], list, { castShadow: options.castShadow && level === 0, range, from, shadowReach: options.shadowReach });
  });
}

function shadowPiece(kit, list, kind) {
  const length = VEHICLES.shadow[kind];
  const spots = list.map(({ x, z, yaw, model }) => ({ x, z, yaw, scale: (VEHICLES.cars[model] ?? VEHICLES.scooters[model]).length / length }));
  return placeInstances([{ geometry: kit.meshes[`${kind}_shadow`], material: kit.shadow, tinted: false, loaded: true }], spots, { range: VEHICLES.shadow.reach[QUALITY.id] });
}

function fill(group, kit, list, kind, options) {
  const models = [...new Set(list.map(({ model }) => model))];
  const pieces = [...models.flatMap((model) => modelPieces(kit, model, list.filter((item) => item.model === model), kind, options)), shadowPiece(kit, list, kind)];
  pieces.forEach((piece) => group.add(piece));
  return pieces.map((piece) => piece.userData.rebuild);
}

export function placeVehicles(list, textures, kind, { range = INSTANCES.farRange, castShadow = true, shadowReach } = {}) {
  const group = new THREE.Group();
  if (list.length === 0) return group;
  let rebuilds = [];
  let centre = null;
  group.userData.rebuild = (at) => {
    centre = at;
    rebuilds.forEach((rebuild) => rebuild(at));
  };
  loadKit(textures).then((kit) => {
    rebuilds = fill(group, kit, list, kind, { range, castShadow, shadowReach });
    if (centre) rebuilds.forEach((rebuild) => rebuild(centre));
  }, (error) => {
    throw new Error(`車輛模型載入失敗：${error.message}`);
  });
  return group;
}
