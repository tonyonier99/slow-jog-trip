import * as THREE from "three";
import { loadPacked } from "../packedFile.js";
import { QUALITY } from "../quality.js";
import { VEHICLES } from "./vehicleConfig.js";

const { units, bake } = VEHICLES;
const RGB = 3;

const unpacked = (attribute, width, scale) => {
  const values = new Float32Array(attribute.count * width);
  for (let index = 0; index < attribute.count; index += 1) for (let part = 0; part < width; part += 1) values[index * width + part] = attribute.getComponent(index, part) * scale;
  return new THREE.BufferAttribute(values, width);
};

function prepared(name, geometry) {
  const read = (key) => geometry.getAttribute(key);
  const made = new THREE.BufferGeometry().setIndex(geometry.index).setAttribute("position", unpacked(read("position"), RGB, units.size));
  if (!read("normal")) return made;
  const tags = read("uv1");
  const accessory = tags ? Float32Array.from({ length: tags.count }, (_, index) => tags.getX(index) * units.tags) : new Float32Array(read("position").count);
  return made.setAttribute("normal", unpacked(read("normal"), RGB, 1)).setAttribute("uv", unpacked(read("uv"), 2, units.uv))
    .setAttribute("color", unpacked(read("color"), name.endsWith("_glass") ? RGB + 1 : RGB, 1)).setAttribute("accessory", new THREE.BufferAttribute(accessory, 1));
}

export async function loadVehicleMeshes(file) {
  const { GLTFLoader } = await import("three/addons/loaders/GLTFLoader.js");
  const { scene } = await loadPacked(new GLTFLoader(), file);
  const found = {};
  scene.traverse((node) => {
    if (node.isMesh) found[node.name] = prepared(node.name, node.geometry);
  });
  return found;
}

async function sheet(url, colorSpace) {
  const texture = await new THREE.TextureLoader().loadAsync(url);
  return Object.assign(texture, { colorSpace, anisotropy: bake.anisotropy });
}

export async function loadBakedTextures() {
  const size = QUALITY.id === "low" || QUALITY.lean ? "low" : "high";
  const [bakeMap, bakeMask] = await Promise.all([sheet(bake.map[size], THREE.SRGBColorSpace), sheet(bake.mask[size], THREE.NoColorSpace)]);
  return { bakeMap, bakeMask };
}
