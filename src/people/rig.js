import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { AVATAR, PEOPLE } from "../config.js";
import { loadPacked } from "../packedFile.js";

const QUATERNION_SIZE = 4;
const PLACE_SIZE = 3;
const TURN_SUFFIX = ".quaternion";
const hipsName = THREE.PropertyBinding.sanitizeNodeName(PEOPLE.hips);

export function hipHeightOf(scene) {
  scene.updateMatrixWorld(true);
  const hips = scene.getObjectByName(hipsName);
  if (!hips) throw new Error(`人物檔裡找不到 ${PEOPLE.hips} 這根骨頭`);
  return hips.getWorldPosition(new THREE.Vector3()).y;
}

function describe(gltf) {
  const clips = new Map(
    gltf.animations.map((clip) => [
      clip.name,
      {
        duration: clip.duration,
        turns: clip.tracks.filter((track) => track.name.endsWith(TURN_SUFFIX)),
        hips: clip.tracks.find((track) => track.name === `${hipsName}.position`),
      },
    ]),
  );
  return { clips, hipHeight: hipHeightOf(gltf.scene) };
}

let rig = null;

export function loadRig() {
  rig ??= loadPacked(new GLTFLoader(), AVATAR.url)
    .then(describe, () => {
      rig = null;
      throw new Error("人物動作檔載入失敗");
    });
  return rig;
}

function found(source, name) {
  const clip = source.clips.get(name);
  if (!clip) throw new Error(`動作檔裡找不到 ${name}`);
  return clip;
}

export function clipFor(source, name, hipHeight) {
  const clip = found(source, name);
  if (!clip.hips) return new THREE.AnimationClip(name, clip.duration, clip.turns);
  const scale = hipHeight / source.hipHeight;
  const hips = new THREE.VectorKeyframeTrack(clip.hips.name, clip.hips.times, Array.from(clip.hips.values, (value) => value * scale));
  return new THREE.AnimationClip(name, clip.duration, [...clip.turns, hips]);
}

export function meanTurn({ values }) {
  const first = new THREE.Quaternion().fromArray(values, 0);
  const turn = new THREE.Quaternion();
  const sum = [0, 0, 0, 0];
  for (let offset = 0; offset < values.length; offset += QUATERNION_SIZE) {
    const sign = turn.fromArray(values, offset).dot(first) < 0 ? -1 : 1;
    turn.toArray().forEach((part, index) => {
      sum[index] += part * sign;
    });
  }
  return new THREE.Quaternion(...sum).normalize();
}

function meanPlace({ values }) {
  const count = values.length / PLACE_SIZE;
  return Array.from({ length: PLACE_SIZE }, (_, axis) => values.reduce((sum, value, index) => (index % PLACE_SIZE === axis ? sum + value : sum), 0) / count);
}

const isTurn = (track) => track.name.endsWith(TURN_SUFFIX);

function recentred(track, like, share) {
  const own = meanTurn(track);
  const shift = own.clone().slerp(meanTurn(like), share).multiply(own.clone().invert());
  const turn = new THREE.Quaternion();
  const values = Array.from({ length: track.values.length / QUATERNION_SIZE }, (_, index) => turn.fromArray(track.values, index * QUATERNION_SIZE).premultiply(shift).toArray());
  return new THREE.QuaternionKeyframeTrack(track.name, track.times, values.flat());
}

function postured(clip, source, { like, parts }) {
  const shares = new Map(parts.flatMap(({ share, bones }) => bones.map((bone) => [`${THREE.PropertyBinding.sanitizeNodeName(bone)}${TURN_SUFFIX}`, share])));
  const model = found(source, like).turns;
  const tracks = clip.tracks.map((track) => {
    if (!shares.has(track.name)) return track;
    const twin = model.find((other) => other.name === track.name);
    if (!twin) throw new Error(`動作 ${like} 沒有 ${track.name}，沒辦法拿來調整 ${clip.name} 的姿勢`);
    return recentred(track, twin, shares.get(track.name));
  });
  return new THREE.AnimationClip(clip.name, clip.duration, tracks);
}

function stillOf(clip) {
  const tracks = clip.tracks.map((track) =>
    isTurn(track) ? new THREE.QuaternionKeyframeTrack(track.name, [0], meanTurn(track).toArray()) : new THREE.VectorKeyframeTrack(track.name, [0], meanPlace(track)),
  );
  return new THREE.AnimationClip(`${clip.name}.still`, clip.duration, tracks);
}

export function gaitClipsFor(source, { clip, posture, upright }, hipHeight, straightened) {
  const plain = clipFor(source, clip, hipHeight);
  const stood = posture ? postured(plain, source, posture) : plain;
  const moving = upright ? straightened(stood) : stood;
  return { moving, still: stillOf(moving) };
}
