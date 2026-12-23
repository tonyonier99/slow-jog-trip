import * as THREE from "three";
import { afterScene } from "../afterScene.js";
import { QUALITY } from "../quality.js";
import { SKY } from "../street/streetConfig.js";
import { CITY, INSTANCES } from "./cityConfig.js";
import { pavedAt } from "./groundHeight.js";
import { placeInstances } from "./instances.js";
import { VEHICLES } from "./vehicleConfig.js";
import { vehicleMaterial, vehicleShadowMaterial } from "./vehicleMaterial.js";
import { loadBakedTextures, loadVehicleMeshes } from "./vehicleModels.js";
import { nearVehicles } from "./vehicleNear.js";

const kits = new WeakMap();

const NEAR = VEHICLES.near[QUALITY.id] ?? null;
const withCaster = (kit) => (CITY.vehicleLevels?.shadowProxy || NEAR ? { ...kit, caster: Object.assign(kit.body.clone(), { colorWrite: false, depthWrite: false }) } : kit);
const closeMeshes = () => afterScene().then(() => loadVehicleMeshes(VEHICLES.files.close));
const withFine = (kit, maps) => (NEAR ? { ...kit, close: closeMeshes(), fine: vehicleMaterial(maps, { fine: true }), fineGlass: vehicleMaterial(maps, { fine: true, glass: true }) } : kit);

function loadKit(textures) {
  if (!kits.has(textures)) {
    const atlas = textures.set(VEHICLES.atlas);
    const dustMap = NEAR ? textures.set(VEHICLES.dust.texture).map : null;
    textures.start([...Object.values(atlas), dustMap].filter(Boolean));
    const loading = Promise.all([loadVehicleMeshes(VEHICLES.files.base), loadBakedTextures()])
      .then(([meshes, baked]) => {
        const maps = { ...atlas, ...baked, dustMap };
        return withFine(withCaster({ meshes, maps, body: vehicleMaterial(maps), shadow: vehicleShadowMaterial(maps) }), maps);
      });
    kits.set(textures, loading);
  }
  return kits.get(textures);
}

export const warmVehicles = (textures) => { loadKit(textures); };
export const vehicleKit = loadKit;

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
  if (NEAR && band.level === NEAR.level && band.from === 0) return [nearVehicles(kit, list, kind, { range: band.range, castShadow: options.castShadow && SKY.shadows && VEHICLES.near.high[kind].casts, shadowReach })];
  const proxy = casts && proxied(band.level);
  const shown = modelPieces(kit, list, kind, band, { castShadow: casts && !proxy, material: kit.body, shadowReach });
  return proxy ? [...shown, ...modelPieces(kit, list, kind, { ...band, level: PROXY.level }, { castShadow: true, material: kit.caster, shadowReach })] : shown;
}

function shadowPiece(kit, list, kind) {
  const length = VEHICLES.shadow[kind];
  const spots = list.filter(({ inside }) => !inside).map(({ x, y, z, yaw, model }) => ({ x, y, z, yaw, scale: (VEHICLES.cars[model] ?? VEHICLES.scooters[model]).length / length }));
  return placeInstances([{ geometry: kit.meshes[`${kind}_shadow`], material: kit.shadow, tinted: false, loaded: true }], spots, { range: VEHICLES.shadow.reach[QUALITY.id] });
}

function steppedPieces(kit, list, kind, band, coarsest, options) {
  const levelFor = ({ coarse = 0 }) => Math.min(band.level + coarse, coarsest);
  const levels = [...new Set(list.map(levelFor))];
  return levels.flatMap((level) => bandPieces(kit, list.filter((item) => levelFor(item) === level), kind, { ...band, level }, options));
}

const standing = (item) => ({ ...item, y: Math.max(item.y ?? 0, pavedAt(item.x, item.z)) });

function fill(group, kit, list, kind, options) {
  const coarsest = levelsOf(kind).at(-1).level;
  const pieces = [...bands(kind, options.range).flatMap((band) => steppedPieces(kit, list, kind, band, coarsest, options)), shadowPiece(kit, list, kind)];
  pieces.forEach((piece) => group.add(piece));
  return pieces.map((piece) => piece.userData.rebuild);
}

export function placeVehicles(list, textures, kind, { range = INSTANCES.farRange, castShadow = true, shadowReach } = {}) {
  const group = new THREE.Group();
  if (list.length === 0) return group;
  let rebuilds = [];
  let followers = [];
  let centre = null;
  group.userData.follow = (player) => followers.forEach((follow) => follow(player));
  group.userData.rebuild = (at) => {
    centre = at;
    rebuilds.forEach((rebuild) => rebuild(at));
  };
  loadKit(textures).then((kit) => {
    rebuilds = fill(group, kit, list.map(standing), kind, { range, castShadow, shadowReach });
    followers = group.children.flatMap((piece) => piece.userData.follow ?? []);
    if (centre) rebuilds.forEach((rebuild) => rebuild(centre));
  }, (error) => {
    throw new Error(`車輛模型載入失敗：${error.message}`);
  });
  return group;
}
