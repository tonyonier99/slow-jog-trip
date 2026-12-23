import * as THREE from "three";
import { PEOPLE } from "../config.js";
import { STANCE } from "./mannerConfig.js";

const DEG = Math.PI / 180;
const FORWARD = new THREE.Vector3(0, 0, 1);
const nameOf = (bone) => THREE.PropertyBinding.sanitizeNodeName(bone);
const suffixes = Object.values(PEOPLE.arm.suffix);
const hips = nameOf(PEOPLE.hips);
const spine = nameOf(STANCE.spine);
const legs = new Set(STANCE.legs.flatMap((bone) => suffixes.map((suffix) => `${nameOf(`${bone}${suffix}`)}.quaternion`)));
const soles = suffixes.map((suffix) => nameOf(`${STANCE.sole}${suffix}`));

function remade(track, change) {
  const turn = new THREE.Quaternion();
  const values = Float32Array.from(track.values);
  for (let key = 0; key < track.times.length; key += 1) change(turn.fromArray(values, key * 4), track.times[key]).toArray(values, key * 4);
  return new THREE.QuaternionKeyframeTrack(track.name, track.times, values);
}

function readerOf(track) {
  const read = track.InterpolantFactoryMethodLinear(new Float32Array(4));
  return (time) => new THREE.Quaternion().fromArray(read.evaluate(time));
}

const toward = (track, rest) => remade(track, (turn) => turn.copy(rest.clone().slerp(turn, STANCE.keep)));

function keptUpright(track, before, rest) {
  const read = readerOf(before);
  return remade(track, (turn, time) => {
    const old = read(time);
    const now = rest.clone().slerp(old, STANCE.keep);
    return turn.premultiply(old).premultiply(now.invert());
  });
}

function hipsPlace(track, rest, lift) {
  const values = Float32Array.from(track.values, (value, at) => {
    const base = rest.getComponent(at % 3);
    return base + (value - base) * STANCE.keep + (at % 3 === STANCE.up ? lift : 0);
  });
  return new THREE.VectorKeyframeTrack(track.name, track.times, values);
}

function posed(scene, clip, read) {
  const bones = [];
  scene.traverse((node) => node.isBone && bones.push([node, node.quaternion.clone(), node.position.clone()]));
  const mixer = new THREE.AnimationMixer(scene);
  mixer.clipAction(clip).play();
  mixer.update(0);
  scene.updateMatrixWorld(true);
  const found = read();
  mixer.stopAllAction();
  mixer.uncacheRoot(scene);
  bones.forEach(([node, turn, place]) => { node.quaternion.copy(turn); node.position.copy(place); });
  scene.updateMatrixWorld(true);
  return found;
}

const soleHeight = (scene) => Math.min(...soles.map((name) => scene.getObjectByName(name).getWorldPosition(new THREE.Vector3()).y));

function tuckOf(scene, side) {
  const arm = scene.getObjectByName(nameOf(`${PEOPLE.arm.upper}${PEOPLE.arm.suffix[side]}`));
  const parent = arm.parent.getWorldQuaternion(new THREE.Quaternion());
  const turn = new THREE.Quaternion().setFromAxisAngle(FORWARD, (side === "left" ? -1 : 1) * STANCE.tuck * DEG);
  return [`${arm.name}.quaternion`, parent.clone().invert().multiply(turn).multiply(parent)];
}

export function standing(scene, clip) {
  const restOf = (track) => scene.getObjectByName(track.name.slice(0, track.name.lastIndexOf("."))).quaternion.clone();
  const hipsTurn = clip.tracks.find((track) => track.name === `${hips}.quaternion`);
  const place = scene.getObjectByName(hips).position.clone();
  const [ground, tucks] = posed(scene, clip, () => [soleHeight(scene), new Map(Object.keys(PEOPLE.arm.suffix).map((side) => tuckOf(scene, side)))]);
  const change = (track, lift) => {
    if (track.name === `${hips}.position`) return hipsPlace(track, place, lift);
    if (legs.has(track.name) || track === hipsTurn) return toward(track, restOf(track));
    if (track.name === `${spine}.quaternion` && hipsTurn) return keptUpright(track, hipsTurn, restOf(hipsTurn));
    const tuck = tucks.get(track.name);
    return tuck ? remade(track, (turn) => turn.premultiply(tuck)) : track;
  };
  const made = (lift) => new THREE.AnimationClip(clip.name, clip.duration, clip.tracks.map((track) => change(track, lift)));
  const sunk = ground - posed(scene, made(0), () => soleHeight(scene));
  const scale = scene.getObjectByName(hips).parent.getWorldScale(new THREE.Vector3()).x;
  return made(sunk / scale);
}
