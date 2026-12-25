import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { PARTS } from "./partConfig.js";

const NAME = /^(.*)_([012])$/;

function shaped(mesh) {
  const geometry = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
  const second = geometry.getAttribute("uv1");
  if (!second) throw new Error(`街屋零件 ${mesh.name} 少了第二組 UV`);
  const each = (size, make) => new THREE.BufferAttribute(Float32Array.from({ length: second.count * size }, (_, index) => make(Math.floor(index / size))), size);
  geometry.setAttribute("tintMask", each(1, (index) => second.getX(index)));
  geometry.setAttribute("color", each(3, (index) => 1 - second.getY(index)));
  geometry.deleteAttribute("uv1");
  return geometry;
}

function piecesOf(scene) {
  scene.updateMatrixWorld(true);
  const levels = {};
  scene.traverse((node) => {
    const [, name, level] = node.isMesh ? NAME.exec(node.name) ?? [] : [];
    if (name) levels[name] = Object.assign(levels[name] ?? [], { [level]: shaped(node) });
  });
  if (Object.keys(levels).length === 0) throw new Error("街屋零件模型是空的");
  return Object.freeze(levels);
}

async function mapOf(url, color) {
  const texture = await new THREE.TextureLoader().loadAsync(url).catch(() => {
    throw new Error(`街屋零件貼圖下載失敗：${url}`);
  });
  return Object.assign(texture, { colorSpace: color ? THREE.SRGBColorSpace : THREE.NoColorSpace, anisotropy: PARTS.anisotropy });
}

export async function loadParts() {
  const { maps, model } = PARTS;
  const [gltf, color, packed, normal, grime, panes] = await Promise.all([new GLTFLoader().loadAsync(model), mapOf(maps.color, true), mapOf(maps.packed), mapOf(maps.normal), mapOf(maps.grime, true), mapOf(maps.panes, true)]);
  [color, packed, normal].forEach((texture) => Object.assign(texture, { flipY: false, wrapS: THREE.RepeatWrapping }));
  return Object.freeze({ levels: piecesOf(gltf.scene), color, packed, normal, grime, panes });
}
