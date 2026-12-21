// 規則見 docs/技術規範.md 第 9 節第 66、68、132、133 條。
import * as THREE from "three";
import { QUALITY } from "../quality.js";
import { CITY, INSTANCES } from "./cityConfig.js";
import { placeInstances } from "./instances.js";
import { VEHICLES } from "./vehicleConfig.js";
import { vehicleMaterial, vehicleShadowMaterial } from "./vehicleMaterial.js";

const kits = new WeakMap();

function prepared(geometry) {
  const uv = geometry.getAttribute("uv");
  const flipped = Float32Array.from(uv.array, (value, index) => (index % 2 === 1 ? 1 - value : value));
  const color = geometry.getAttribute("color");
  const shade = color ? Float32Array.from({ length: color.count * 3 }, (_, index) => color.getComponent(Math.floor(index / 3), index % 3)) : null;
  const tags = geometry.getAttribute("uv1");
  const accessory = tags ? Float32Array.from({ length: tags.count }, (_, index) => tags.getX(index)) : new Float32Array(uv.count);
  const copy = new THREE.BufferGeometry().setIndex(geometry.index).setAttribute("position", geometry.getAttribute("position")).setAttribute("normal", geometry.getAttribute("normal")).setAttribute("uv", new THREE.BufferAttribute(flipped, 2)).setAttribute("accessory", new THREE.BufferAttribute(accessory, 1));
  return shade ? copy.setAttribute("color", new THREE.BufferAttribute(shade, 3)) : copy;
}

function meshesByName(scene) {
  const found = {};
  scene.traverse((node) => {
    if (node.isMesh) found[node.name] = prepared(node.geometry);
  });
  return found;
}

const withCaster = (kit) => (CITY.vehicleLevels?.shadowProxy ? { ...kit, caster: Object.assign(kit.body.clone(), { colorWrite: false, depthWrite: false }) } : kit);

function loadKit(textures) {
  if (!kits.has(textures)) {
    const maps = textures.set(VEHICLES.atlas);
    const loading = import("three/addons/loaders/GLTFLoader.js")
      .then(({ GLTFLoader }) => new GLTFLoader().loadAsync(VEHICLES.file))
      .then((gltf) => withCaster({ meshes: meshesByName(gltf.scene), body: vehicleMaterial(maps), shadow: vehicleShadowMaterial(maps) }));
    kits.set(textures, loading);
  }
  return kits.get(textures);
}

// 見 docs/技術規範.md 第 9 節第 133 條「車的細緻度」：CITY.vehicleLevels 可換某種車的遠近分級，shadow 讓較粗的那一級在 reach 公尺內也投影；沒設照舊。
const levelsOf = (kind) => CITY.vehicleLevels?.[kind]?.[QUALITY.id] ?? VEHICLES.levels[kind][QUALITY.id];
const LEVEL_SHADOW = CITY.vehicleLevels?.shadow ?? null;
const castsAt = (level) => level === 0 || (LEVEL_SHADOW !== null && level <= LEVEL_SHADOW.level);
const reachAt = (level, shadowReach) => (level === 0 || LEVEL_SHADOW === null ? shadowReach : LEVEL_SHADOW.reach);

function bands(kind, range) {
  const gap = INSTANCES.refreshStep * 2;
  return levelsOf(kind).map(({ level, upTo }, index, tiers) => ({ level, from: index === 0 ? 0 : tiers[index - 1].upTo + gap, range: Math.min(upTo, range) })).filter(({ from, range: to }) => to > from);
}

const meshModel = (kind, model, level) => VEHICLES.shared[kind]?.[QUALITY.id][level]?.[model] ?? model;
const sizesOf = (kind) => (kind === "scooter" ? VEHICLES.scooters : VEHICLES.cars);

function standIn(kind, item, mesh) {
  if (mesh === item.model) return item;
  const sizes = sizesOf(kind);
  return { ...item, scale: sizes[item.model].length / sizes[mesh].length };
}

// shadowProxy（{ level }）：比這一級細的車改用這一級的模型投影（這份在主畫面不寫顏色也不寫深度），省影子的三角形；沒設照舊（第 147 條）。
const PROXY = CITY.vehicleLevels?.shadowProxy ?? null;
const proxied = (level) => PROXY !== null && level < PROXY.level;

function modelPieces(kit, list, kind, { level, from, range }, { castShadow, material, shadowReach }) {
  const models = [...new Set(list.map(({ model }) => meshModel(kind, model, level)))];
  return models.map((model) => {
    const members = list.filter((item) => meshModel(kind, item.model, level) === model).map((item) => standIn(kind, item, model));
    const geometry = kit.meshes[`${model}_${level}`];
    if (!geometry) throw new Error(`車輛模型檔裡找不到 ${model}_${level}`);
    const piece = kind === "scooter" ? { geometry, material, tinted: true, loaded: true, layered: true } : { geometry, material, tinted: true, loaded: true };
    return placeInstances([piece], members, { castShadow, range, from, shadowReach });
  });
}

function bandPieces(kit, list, kind, band, options) {
  const casts = options.castShadow && VEHICLES.castShadow[kind] && castsAt(band.level);
  const shadowReach = reachAt(band.level, options.shadowReach);
  const proxy = casts && proxied(band.level);
  const shown = modelPieces(kit, list, kind, band, { castShadow: casts && !proxy, material: kit.body, shadowReach });
  return proxy ? [...shown, ...modelPieces(kit, list, kind, { ...band, level: PROXY.level }, { castShadow: true, material: kit.caster, shadowReach })] : shown;
}

function shadowPiece(kit, list, kind) {
  const length = VEHICLES.shadow[kind];
  const spots = list.map(({ x, z, yaw, model }) => ({ x, z, yaw, scale: (VEHICLES.cars[model] ?? VEHICLES.scooters[model]).length / length }));
  return placeInstances([{ geometry: kit.meshes[`${kind}_shadow`], material: kit.shadow, tinted: false, loaded: true }], spots, { range: VEHICLES.shadow.reach[QUALITY.id] });
}

function fill(group, kit, list, kind, options) {
  const pieces = [...bands(kind, options.range).flatMap((band) => bandPieces(kit, list, kind, band, options)), shadowPiece(kit, list, kind)];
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
