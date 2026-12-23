import * as THREE from "three";
import { PEOPLE, UPRIGHT } from "../config.js";

const nameOf = (bone) => THREE.PropertyBinding.sanitizeNodeName(bone);
const LEGS = Object.freeze(Object.values(PEOPLE.arm.suffix).map((suffix) => Object.freeze(["DEF-thigh", "DEF-shin", "DEF-foot", "DEF-toe"].map((bone) => nameOf(`${bone}${suffix}`)))));
const hipsName = nameOf(PEOPLE.hips);
const at = (bone) => bone.getWorldPosition(new THREE.Vector3());
const turnOf = (bone) => bone.getWorldQuaternion(new THREE.Quaternion());

function setWorldTurn(bone, turn) {
  bone.quaternion.copy(turnOf(bone.parent).invert().multiply(turn));
  bone.updateMatrixWorld(true);
}

function straighten([thigh, shin, foot]) {
  const [hip, knee, ankle] = [thigh, shin, foot].map(at);
  const [upper, lower] = [knee.clone().sub(hip), ankle.clone().sub(knee)];
  const [a, b] = [upper.length(), lower.length()];
  const bend = upper.angleTo(lower);
  const wanted = Math.max(Math.min(bend, UPRIGHT.least), bend - UPRIGHT.less);
  const axis = upper.clone().cross(lower).normalize();
  const [upperTurn, lowerTurn, footTurn] = [thigh, shin, foot].map(turnOf);
  const leanOf = (angle) => Math.atan2(b * Math.sin(angle), a + b * Math.cos(angle));
  const open = leanOf(bend) - leanOf(wanted);
  const upperBy = new THREE.Quaternion().setFromAxisAngle(axis, open);
  const lowerBy = new THREE.Quaternion().setFromAxisAngle(axis, open - (bend - wanted));
  setWorldTurn(thigh, upperBy.multiply(upperTurn));
  setWorldTurn(shin, lowerBy.multiply(lowerTurn));
  setWorldTurn(foot, footTurn);
}

const lowest = (legs) => Math.min(...legs.flatMap(([, , foot, toe]) => [at(toe).y, at(foot).y - UPRIGHT.ankle]));

function frameAt(scene, legs, hips, bones) {
  scene.updateMatrixWorld(true);
  const before = lowest(legs);
  legs.forEach(straighten);
  const lift = before - lowest(legs);
  return { turns: bones.map((bone) => bone.quaternion.toArray()), place: hips.position.toArray(), lift };
}

const smoothed = (values) => values.map((value, index) => (values.at(index - 1) + 2 * value + values[(index + 1) % values.length]) / 4);

export function uprighted(scene, clip) {
  const bone = (name) => scene.getObjectByName(name);
  const legs = LEGS.map((names) => names.map(bone));
  const hips = bone(hipsName);
  const bones = legs.flatMap((leg) => leg.slice(0, 3));
  const rest = [hips, ...bones].map((node) => [node, node.quaternion.clone(), node.position.clone()]);
  const mixer = new THREE.AnimationMixer(scene);
  const action = mixer.clipAction(clip).play();
  const frames = Array.from({ length: UPRIGHT.frames }, (_, index) => {
    action.time = (clip.duration * index) / UPRIGHT.frames;
    mixer.update(0);
    return frameAt(scene, legs, hips, bones);
  });
  const upward = 1 / hips.parent.getWorldScale(new THREE.Vector3()).y;
  const up = new THREE.Vector3(0, upward, 0).applyQuaternion(turnOf(hips.parent).invert());
  mixer.stopAllAction();
  mixer.uncacheRoot(scene);
  rest.forEach(([node, turn, place]) => { node.quaternion.copy(turn); node.position.copy(place); });
  scene.updateMatrixWorld(true);
  const times = Array.from({ length: UPRIGHT.frames + 1 }, (_, index) => (clip.duration * index) / UPRIGHT.frames);
  const looped = (list) => [...list, list[0]].flat();
  const lifts = smoothed(frames.map(({ lift }) => lift));
  const places = frames.map(({ place }, index) => place.map((value, axis) => value + up.getComponent(axis) * lifts[index]));
  const renewed = [
    ...bones.map((node, index) => new THREE.QuaternionKeyframeTrack(`${node.name}.quaternion`, times, looped(frames.map(({ turns }) => turns[index])))),
    new THREE.VectorKeyframeTrack(`${hipsName}.position`, times, looped(places)),
  ];
  const names = new Set(renewed.map(({ name }) => name));
  return new THREE.AnimationClip(clip.name, clip.duration, [...clip.tracks.filter(({ name }) => !names.has(name)), ...renewed]);
}
