import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { PLANT_KITS, PLANT_LOD, PLANT_LOOK } from "./treeConfig.js";
import { ACTIVE_CITY, CITY } from "./cityConfig.js";
import { QUALITY } from "../quality.js";
import { loadCityBark, smoothBark } from "./barkLook.js";

const MESH_FILES = Object.freeze({ bark: "bark.jpg", barkNormal: "bark_nor.jpg", leaves: "leaves.webp" });
const FAR_FILES = Object.freeze({ impostor: "impostor.webp", impostorNormal: "impostor_nor.webp", shadow: "shadow.webp" });
const COLOR_FILES = new Set(["bark", "leaves", "impostor"]);
const MANIFEST_KEYS = Object.freeze(["impostor", "crown", "reach", "shadow", "height", "triangles"]);

function readManifest(text, url) {
  const manifest = JSON.parse(text);
  const missing = MANIFEST_KEYS.filter((key) => !(key in manifest));
  if (missing.length > 0) throw new Error(`植物資料 ${url} 少了欄位：${missing.join("、")}`);
  return manifest;
}

async function fetchManifest(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`植物資料載入失敗（${response.status}）：${url}`);
  return readManifest(await response.text(), url);
}

function loadImage(loader, folder, name, file) {
  return loader.loadAsync(`${folder}/${file}`).then((texture) => {
    texture.colorSpace = COLOR_FILES.has(name) ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    texture.anisotropy = PLANT_LOOK.anisotropy;
    if (name === "bark" || name === "barkNormal") texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    return [name, texture];
  }, () => { throw new Error(`植物貼圖載入失敗：${folder}/${file}`); });
}

async function loadMeshes(folder) {
  const gltf = await new GLTFLoader().loadAsync(`${folder}/mesh.glb`).catch(() => { throw new Error(`植物網格載入失敗：${folder}/mesh.glb`); });
  const found = {};
  gltf.scene.traverse((node) => { if (node.isMesh) found[node.name] = node.geometry; });
  if (!found.leaves) throw new Error(`植物網格 ${folder}/mesh.glb 裡沒有葉卡`);
  return found;
}

// CITY.sharpImpostor：這些樹種在這些畫質改用高解析的貼片圖（同樣的排列，只是每格像素多；見 docs/技術規範.md 第 9 節第 111 條）；沒設定照舊。
const SHARP = CITY.sharpImpostor?.qualities.includes(QUALITY.id) ? CITY.sharpImpostor : null;
const farFiles = (id) => (SHARP?.kits.includes(id) ? { ...FAR_FILES, impostor: SHARP.file } : FAR_FILES);

function filesFor(id, manifest, withMesh) {
  if (!withMesh) return farFiles(id);
  const bark = manifest.triangles.bark > 0 ? { bark: MESH_FILES.bark, barkNormal: MESH_FILES.barkNormal } : {};
  return { ...farFiles(id), leaves: MESH_FILES.leaves, ...bark };
}

async function loadKit(id, withMesh) {
  const folder = `${PLANT_KITS.folder}/${id}`;
  const manifest = await fetchManifest(`${folder}/tree.json`);
  const loader = new THREE.TextureLoader();
  const [meshes, ...textures] = await Promise.all([
    withMesh ? loadMeshes(folder) : Promise.resolve({}),
    ...Object.entries(filesFor(id, manifest, withMesh)).map(([name, file]) => loadImage(loader, folder, name, file)),
  ]);
  return { id, manifest, meshes, textures: Object.fromEntries(textures) };
}

const youngWanted = () => PLANT_LOD.treeMesh > 0 && PLANT_KITS.young.cities.includes(ACTIVE_CITY);
const localIds = () => Object.entries(PLANT_KITS.local).filter(([, cities]) => cities.includes(ACTIVE_CITY)).map(([id]) => id);
const kitIds = () => [...new Set([...PLANT_KITS.street, PLANT_KITS.grand.kit, PLANT_KITS.shrub, PLANT_KITS.hedge, ...(youngWanted() ? [PLANT_KITS.young.id] : []), ...localIds()])];

const needsMesh = (id) => id === PLANT_KITS.hedge || (id === PLANT_KITS.shrub ? PLANT_LOD.shrubMesh > 0 : PLANT_LOD.treeMesh > 0);

function withCityBark(kit, texture) {
  if (!texture || !kit.meshes.bark) return kit;
  return { ...kit, meshes: { ...kit.meshes, bark: smoothBark(kit.meshes.bark) }, textures: { ...kit.textures, cityBark: texture } };
}

export async function loadPlantKits() {
  const ids = kitIds();
  const [cityBark, ...kits] = await Promise.all([loadCityBark(), ...ids.map((id) => loadKit(id, needsMesh(id)))]);
  return Object.fromEntries(kits.map((kit) => [kit.id, withCityBark(kit, cityBark)]));
}
