import * as THREE from "three";
import { BIKES } from "./bikeConfig.js";
import { INSTANCES } from "./cityConfig.js";
import { pavedAt } from "./groundHeight.js";
import { placeInstances } from "./instances.js";
import { hash } from "./planMath.js";
import { loadVehicleMeshes } from "./vehicleModels.js";

const CLOSE = 0;
const FAR = 1;
const shared = { kit: null };

function bikeMaterial() {
  const material = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 1, vertexColors: true });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = `attribute float accessory;\nvarying vec2 vLook;\n${shader.vertexShader}`.replace("#include <color_vertex>", `vColor = color;
#ifdef USE_INSTANCING_COLOR
vColor *= mix(vec3(1.0), instanceColor.xyz, step(0.5, accessory));
#endif
vLook = uv;`);
    shader.fragmentShader = `varying vec2 vLook;\n${shader.fragmentShader}`
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = vLook.x;")
      .replace("#include <metalnessmap_fragment>", "float metalnessFactor = vLook.y;");
  };
  material.customProgramCacheKey = () => "parkedBike";
  return material;
}

export const loadKit = () => {
  shared.kit ??= loadVehicleMeshes(BIKES.file).then((meshes) => ({ meshes, material: bikeMaterial() }));
  return shared.kit;
};

const saltOf = ({ x, z }) => Math.round(x * 7.1) * 131 + Math.round(z * 5.3);

function posed(bike) {
  const roll = (salt, shift) => hash(salt, BIKES.salt + shift);
  const salt = saltOf(bike);
  return {
    ...bike,
    y: Math.max(bike.y ?? 0, pavedAt(bike.x, bike.z)),
    model: BIKES.models[roll(salt, 1) < BIKES.ladyShare ? 0 : 1],
    yaw: (bike.yaw ?? 0) + (roll(salt, 2) * 2 - 1) * BIKES.yaw,
    roll: -BIKES.lean,
  };
}

function modelPieces({ meshes, material }, model, members, options) {
  const piece = (level) => [{ geometry: meshes[`${model}_${level}`], material, tinted: true, loaded: true }];
  const gap = INSTANCES.refreshStep * 2;
  const far = placeInstances(piece(FAR), members, { ...options, from: BIKES.closeRange > 0 ? BIKES.closeRange + gap : 0 });
  if (BIKES.closeRange === 0) return [far];
  return [placeInstances(piece(CLOSE), members, { ...options, range: BIKES.closeRange }), far];
}

export function placeBikes(list, options) {
  const group = new THREE.Group();
  let rebuilds = [];
  let centre = null;
  group.userData.rebuild = (at) => {
    centre = at;
    rebuilds.forEach((rebuild) => rebuild(at));
  };
  loadKit().then((kit) => {
    const bikes = list.map(posed);
    const pieces = BIKES.models.flatMap((model) => modelPieces(kit, model, bikes.filter((bike) => bike.model === model), options)).filter((piece) => piece.userData.rebuild);
    pieces.forEach((piece) => group.add(piece));
    rebuilds = pieces.map((piece) => piece.userData.rebuild);
    if (centre) rebuilds.forEach((rebuild) => rebuild(centre));
  }, (error) => {
    throw new Error(`腳踏車模型載入失敗：${error.message}`);
  });
  return group;
}
