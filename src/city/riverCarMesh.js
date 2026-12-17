// 規則見 docs/技術規範.md 第 9 節第 56 條。車輛模型：Kenney Car Kit（CC0，https://kenney.nl/assets/car-kit）。
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { QUALITY } from "../quality.js";
import { RIVER_CARS as R } from "./riverDressConfig.js";
import { CITY } from "./cityConfig.js";
import { placeVehicles } from "./vehicleKit.js";

const UP = new THREE.Vector3(0, 1, 0);
const shared = { models: null };

const modelsReady = () => {
  shared.models ??= import("../venue/lotCarModel.js").then(({ loadModels }) => loadModels([...new Set(R.models)])).then((entries) => Object.fromEntries(entries));
  return shared.models;
};

function painted(geometry, color) {
  const flat = geometry.index ? geometry.toNonIndexed() : geometry.clone();
  const count = flat.getAttribute("position").count;
  const colors = new Float32Array(count * 3);
  for (let index = 0; index < count; index += 1) color.toArray(colors, index * 3);
  return new THREE.BufferGeometry().setAttribute("position", flat.getAttribute("position")).setAttribute("normal", flat.getAttribute("normal")).setAttribute("color", new THREE.BufferAttribute(colors, 3));
}

function carGeometry(parts, car) {
  const placed = new THREE.Matrix4().compose(new THREE.Vector3(car.x, 0, car.z), new THREE.Quaternion().setFromAxisAngle(UP, car.yaw), new THREE.Vector3(1, 1, 1));
  const paint = new THREE.Color(car.tint);
  return parts.map((piece) => painted(piece.geometry, piece.tinted ? piece.material.color.clone().multiply(paint) : piece.material.color).applyMatrix4(placed));
}

function chunksOf(cars) {
  const chunks = new Map();
  cars.forEach((car) => {
    const key = `${Math.floor(car.x / R.chunk)},${Math.floor(car.z / R.chunk)}`;
    chunks.set(key, [...(chunks.get(key) ?? []), car]);
  });
  return [...chunks.values()];
}

function chunkMesh(chunk, models, material) {
  const pieces = chunk.flatMap((car) => carGeometry(models[car.model], car));
  const mesh = new THREE.Mesh(mergeGeometries(pieces), material);
  pieces.forEach((piece) => piece.dispose());
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function buildRiverCars(cars, material, textures = null) {
  if (CITY.vehicles && textures && R.on) return placeVehicles(cars, textures, "car");
  const group = new THREE.Group();
  if (cars.length === 0 || !R.on) return group;
  modelsReady().then((models) => chunksOf(cars).forEach((chunk) => group.add(chunkMesh(chunk, models, material))), (error) => {
    throw new Error(`沿河停車的車輛模型載入失敗：${error.message}`);
  });
  return group;
}
