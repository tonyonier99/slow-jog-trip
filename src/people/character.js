import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { clone as cloneSkinned } from "three/addons/utils/SkeletonUtils.js";
import { AVATAR, PEOPLE } from "../config.js";
import { smallerPath } from "../quality.js";
import { assembled } from "./doll.js";
import { DOLL } from "./dollConfig.js";
import { measureGait } from "./gaitTable.js";
import { outfitOf, outfitScene } from "./outfit.js";
import { clipFor, gaitClipsFor, hipHeightOf, loadRig } from "./rig.js";
import { dresserFor, loadMasks } from "./tint.js";
import { uprighted } from "./uprightWalk.js";

const loader = new GLTFLoader();
const loaded = new Map();
const files = new Map();
const frames = new Map();

function poseSafeSphere(geometry) {
  if (!geometry.boundingSphere) geometry.computeBoundingSphere();
  const sphere = geometry.boundingSphere.clone();
  sphere.radius = Math.max(sphere.radius * PEOPLE.cullSphereScale, PEOPLE.cullMinRadius);
  return sphere;
}

function prepare(scene) {
  scene.traverse((node) => {
    if (!node.isMesh) return;
    node.castShadow = true;
    if (node.isSkinnedMesh) node.boundingSphere = poseSafeSphere(node.geometry);
    else node.frustumCulled = false;
    node.material.envMapIntensity = PEOPLE.envMapIntensity;
  });
  return scene;
}

function texturedNames(scene) {
  const names = [];
  scene.traverse((node) => {
    if (node.isMesh && node.material.map) names.push(...(outfitOf(node.geometry)?.map(({ name }) => name) ?? [node.material.name]));
  });
  return names;
}

const gaitOf = (scene, { moving, still }, stepsPerCycle) => Object.freeze({ moving, still, stepsPerCycle, ...measureGait(scene, moving, still) });

async function loadFile(id) {
  const gltf = await loader.loadAsync(smallerPath(`${PEOPLE.folder}${id}.glb`, "people")).catch(() => {
    throw new Error(`人物模型載入失敗：${id}`);
  });
  return gltf.scene;
}

function sharedFile(id) {
  if (!files.has(id)) {
    files.set(id, loadFile(id).catch((error) => {
      files.delete(id);
      throw error;
    }));
  }
  return files.get(id);
}

async function loadBody(entry) {
  if (!entry.doll) return prepare(await loadFile(entry.id));
  const { doll } = entry;
  const face = sharedFile(DOLL.face + doll.face);
  if (!doll.top) return prepare(assembled(...await Promise.all([sharedFile(DOLL.body + doll.body), face]), doll));
  const [top, low, head] = await Promise.all([sharedFile(DOLL.tops + doll.top), sharedFile(DOLL.lows + doll.low), face]);
  return prepare(assembled(outfitScene(top, low, entry.fit, doll), head, doll));
}

function frameOf(entry, scene, rig) {
  const key = entry.doll?.frame ?? entry.doll?.body ?? entry.id;
  if (!frames.has(key)) frames.set(key, motionOf(scene, rig));
  return frames.get(key);
}

function motionOf(scene, rig) {
  const hipHeight = hipHeightOf(scene);
  const clips = new Map();
  const clip = (name) => {
    if (!clips.has(name)) clips.set(name, clipFor(rig, name, hipHeight));
    return clips.get(name);
  };
  const gaits = new Map();
  const gait = (name) => {
    if (!gaits.has(name)) gaits.set(name, gaitOf(scene, gaitClipsFor(rig, AVATAR.clips[name], hipHeight, (made) => uprighted(scene, made)), AVATAR.clips[name].stepsPerCycle));
    return gaits.get(name);
  };
  return Object.freeze({ clip, gait });
}

async function readAs(entry) {
  const [scene, rig, masks] = await Promise.all([loadBody(entry), loadRig(), loadMasks(entry)]);
  const textured = texturedNames(scene);
  const stray = Object.keys(masks).find((name) => !textured.includes(name));
  if (stray) throw new Error(`人物 ${entry.id} 的遮罩對不到有貼圖的材質「${stray}」`);
  const frame = frameOf(entry, scene, rig);
  return { entry, scene, masks, frame, clip: frame.clip, gait: frame.gait };
}

async function read(entry) {
  if (!entry.spare) return readAs(entry);
  return readAs(entry).catch(async (error) => ({ ...await readAs(entry.spare), trouble: new Error(`改穿整套：${error.message}`) }));
}

export const troublesOf = (results) => results.map((result) => (result.status === "rejected" ? result.reason : result.value.trouble)).filter(Boolean);

export function loadCharacter(entry) {
  if (!loaded.has(entry.id)) {
    loaded.set(
      entry.id,
      read(entry).catch((error) => {
        loaded.delete(entry.id);
        throw error;
      }),
    );
  }
  return loaded.get(entry.id);
}

const sameRig = (one, other) =>
  one.bones.length === other.bones.length &&
  one.bones.every((bone, index) => bone === other.bones[index]) &&
  one.boneInverses.every((inverse, index) => inverse.equals(other.boneInverses[index]));

function sharingSkeletons(model) {
  const kept = [];
  model.traverse((node) => {
    if (!node.isSkinnedMesh) return;
    const twin = kept.find((skeleton) => sameRig(skeleton, node.skeleton));
    if (twin) node.bind(twin, node.bindMatrix);
    else kept.push(node.skeleton);
  });
  return model;
}

export function spawn(character, colors) {
  const model = sharingSkeletons(cloneSkinned(character.scene));
  const dress = dresserFor(character, colors);
  if (dress) {
    model.traverse((node) => {
      if (node.isMesh) node.material = dress(node);
    });
  }
  return model;
}

export function retire(model) {
  model.traverse((node) => {
    if (node.isSkinnedMesh) node.skeleton.dispose();
    if (node.isMesh && node.material.userData.tinted) node.material.dispose();
  });
}
