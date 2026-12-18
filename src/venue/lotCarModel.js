// 車輛模型：Kenney Car Kit（CC0，https://kenney.nl/assets/car-kit）。
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { CARS, CITY, INSTANCES } from "../city/cityConfig.js";
import { part, placeInstances } from "../city/instances.js";
import { clutterParts } from "../city/streetClutter.js";
import { lotParkingOf } from "./lotCars.js";
import { LOT_CAR } from "./surroundConfig.js";
import { QUALITY } from "../quality.js";
import { withScooterModel } from "../city/vehicleChoice.js";
import { placeVehicles } from "../city/vehicleKit.js";

const TRIANGLE = 3;
const RGBA = 4;
const CHANNEL_MAX = 255;

function meshesOf(scene) {
  scene.updateMatrixWorld(true);
  const meshes = [];
  scene.traverse((node) => {
    if (node.isMesh) meshes.push({ name: node.name, geometry: node.geometry.clone().applyMatrix4(node.matrixWorld), material: node.material });
  });
  return meshes;
}

function fitMatrix(meshes, [length, width, height]) {
  const box = new THREE.Box3();
  meshes.forEach(({ geometry }) => {
    geometry.computeBoundingBox();
    box.union(geometry.boundingBox);
  });
  const span = box.getSize(new THREE.Vector3());
  const centre = box.getCenter(new THREE.Vector3());
  const turn = new THREE.Matrix4().makeRotationY(Math.PI / 2);
  const scale = new THREE.Matrix4().makeScale(width / span.x, height / span.y, length / span.z);
  return turn.multiply(scale).multiply(new THREE.Matrix4().makeTranslation(-centre.x, -box.min.y, -centre.z));
}

function pixelsOf(image) {
  const canvas = document.createElement("canvas");
  canvas.width = image.width;
  canvas.height = image.height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  context.drawImage(image, 0, 0);
  return { data: context.getImageData(0, 0, image.width, image.height).data, width: image.width, height: image.height };
}

function shadeAt(pixels, u, v) {
  const x = Math.min(pixels.width - 1, Math.floor((((u % 1) + 1) % 1) * pixels.width));
  const y = Math.min(pixels.height - 1, Math.floor((((v % 1) + 1) % 1) * pixels.height));
  const at = (y * pixels.width + x) * RGBA;
  const [r, g, b] = [pixels.data[at], pixels.data[at + 1], pixels.data[at + 2]];
  const high = Math.max(r, g, b);
  return { saturation: high === 0 ? 0 : (high - Math.min(r, g, b)) / high, value: high / CHANNEL_MAX };
}

function subset(flat, triangles) {
  const geometry = new THREE.BufferGeometry();
  Object.entries(flat.attributes).forEach(([name, attribute]) => {
    const size = attribute.itemSize;
    const values = new Float32Array(triangles.length * TRIANGLE * size);
    triangles.forEach((triangle, slot) => {
      for (let corner = 0; corner < TRIANGLE * size; corner += 1) values[slot * TRIANGLE * size + corner] = attribute.array[triangle * TRIANGLE * size + corner];
    });
    geometry.setAttribute(name, new THREE.BufferAttribute(values, size));
  });
  return geometry;
}

function surfaceOf({ saturation, value }) {
  const { paint, glass, cladding } = LOT_CAR;
  if (saturation >= paint.minSaturation) return `paint${Math.round(Math.max(0, (value - paint.darkest) / (1 - paint.darkest)) * (paint.bands - 1))}`;
  if (value >= glass.minValue) return "glass";
  return value >= cladding.minValue ? "cladding" : "trim";
}

function splitBody(geometry, pixels) {
  const flat = geometry.index ? geometry.toNonIndexed() : geometry;
  const uv = flat.getAttribute("uv");
  const groups = new Map();
  for (let triangle = 0; triangle < uv.count / TRIANGLE; triangle += 1) {
    const corners = [0, 1, 2].map((corner) => triangle * TRIANGLE + corner);
    const surface = surfaceOf(shadeAt(pixels, corners.reduce((sum, at) => sum + uv.getX(at), 0) / TRIANGLE, corners.reduce((sum, at) => sum + uv.getY(at), 0) / TRIANGLE));
    if (!groups.has(surface)) groups.set(surface, []);
    groups.get(surface).push(triangle);
  }
  return [...groups.entries()].map(([surface, triangles]) => ({ surface, geometry: subset(flat, triangles) }));
}

function surfaceMaterials() {
  const { paint, glass, cladding, trim } = LOT_CAR;
  const painted = (level) => new THREE.MeshStandardMaterial({ color: new THREE.Color().setScalar(level), roughness: paint.roughness, metalness: paint.metalness });
  const bands = Array.from({ length: paint.bands }, (_, band) => [`paint${band}`, { material: painted(paint.darkest + ((1 - paint.darkest) * band) / Math.max(1, paint.bands - 1)), tinted: true }]);
  return new Map([
    ...bands,
    ["cladding", { material: painted(cladding.level), tinted: true }],
    ["glass", { material: new THREE.MeshStandardMaterial({ color: glass.color, roughness: glass.roughness, metalness: glass.metalness }), tinted: false }],
    ["trim", { material: new THREE.MeshStandardMaterial({ color: trim.color, roughness: trim.roughness }), tinted: false }],
  ]);
}

function bodyParts(body, fit, pixels) {
  const materials = surfaceMaterials();
  return splitBody(body.geometry.applyMatrix4(fit), pixels).map(({ surface, geometry }) => ({ geometry, ...materials.get(surface) }));
}

function wheelParts(wheels, fit) {
  const { radius, width, segments, inset } = LOT_CAR.wheel;
  const tyre = new THREE.MeshStandardMaterial({ color: CARS.look.tyre, roughness: LOT_CAR.wheel.roughness });
  return wheels.map(({ geometry }) => {
    geometry.applyMatrix4(fit).computeBoundingBox();
    const centre = geometry.boundingBox.getCenter(new THREE.Vector3());
    const side = Math.sign(centre.z);
    return part(new THREE.CylinderGeometry(radius, radius, width, segments).rotateX(Math.PI / 2), tyre, [centre.x, radius, centre.z - side * inset]);
  });
}

async function loadModel(loader, spec) {
  const gltf = await loader.loadAsync(`${LOT_CAR.folder}/${spec.file}`);
  const meshes = meshesOf(gltf.scene);
  const body = meshes.find(({ name }) => name === LOT_CAR.bodyNode);
  if (!body?.material.map) throw new Error(`停車場車輛模型 ${spec.file} 裡找不到車身`);
  const fit = fitMatrix(meshes, spec.size);
  return [...bodyParts(body, fit, pixelsOf(body.material.map.image)), ...wheelParts(meshes.filter(({ name }) => name.startsWith(LOT_CAR.wheelPrefix)), fit)];
}

export async function loadModels(models) {
  const loader = new GLTFLoader();
  const loaded = await Promise.all(models.map((model) => loadModel(loader, LOT_CAR.models[model])));
  return models.map((model, index) => [model, loaded[index]]);
}

function buildLotCars(cars) {
  const group = new THREE.Group();
  const rebuilds = [];
  let centre = null;
  group.userData.rebuild = (at) => {
    centre = at;
    rebuilds.forEach((rebuild) => rebuild(at));
  };
  const models = [...new Set(cars.map((car) => car.model))];
  loadModels(models).then((loaded) => {
    loaded.forEach(([model, parts]) => {
      const placed = placeInstances(parts, cars.filter((car) => car.model === model), { castShadow: true, range: QUALITY.id === "low" ? LOT_CAR.lowRange : INSTANCES.farRange });
      rebuilds.push(placed.userData.rebuild);
      delete placed.userData.rebuild;
      group.add(placed);
    });
    if (centre) rebuilds.forEach((rebuild) => rebuild(centre));
  }, (error) => {
    throw new Error(`停車場車輛模型載入失敗：${error.message}`);
  });
  return group;
}

function buildKitParking({ cars, scooters }, textures) {
  const group = new THREE.Group();
  group.add(placeVehicles(cars, textures, "car", { range: QUALITY.id === "low" ? LOT_CAR.lowRange : CITY.lotCarRange ?? INSTANCES.farRange }));
  group.add(placeVehicles(scooters.map(withScooterModel), textures, "scooter", { range: INSTANCES.clutterRange, shadowReach: INSTANCES.smallShadowReach }));
  return group;
}

export function buildLotParking(plan, textures = null) {
  const { cars, scooters } = lotParkingOf(plan);
  if (CITY.vehicles && textures) return buildKitParking({ cars, scooters }, textures);
  const group = new THREE.Group();
  if (cars.length > 0) group.add(buildLotCars(cars));
  if (scooters.length > 0) group.add(placeInstances(clutterParts("scooter"), scooters, { castShadow: true, range: INSTANCES.clutterRange, shadowReach: INSTANCES.smallShadowReach }));
  return group;
}
