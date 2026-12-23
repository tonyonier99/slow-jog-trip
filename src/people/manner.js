import * as THREE from "three";
import { AVATAR, PEOPLE } from "../config.js";
import { along } from "../gait.js";
import { createArmRig } from "./armRig.js";
import { armsFromSpec } from "./armSpec.js";
import { MANNERS, MANNER_BY_AGE, POSTURE, STRIDE } from "./mannerConfig.js";
import { meanTurn } from "./rig.js";
import { standing } from "./stance.js";

const DEG = Math.PI / 180;
const SECONDS_PER_MINUTE = 60;
const SIDES = Object.freeze(["left", "right"]);
const ACROSS = new THREE.Vector3(1, 0, 0);
const IDLE_ARM = Object.freeze({ trust: 0 });
const TURN = ".quaternion";
const trackOf = (bone) => `${THREE.PropertyBinding.sanitizeNodeName(bone)}${TURN}`;
const suffixes = Object.values(PEOPLE.arm.suffix);
const swingTracks = new Set(POSTURE.swing.flatMap((bone) => suffixes.map((suffix) => trackOf(`${bone}${suffix}`))));
const digitsOf = (side) => [PEOPLE.arm.thumb, ...Object.values(PEOPLE.arm.fingers)].flatMap((stem) => PEOPLE.arm.segments.map((segment) => `${stem}${segment}${PEOPLE.arm.suffix[side]}`));
const digitTracks = new Set(SIDES.flatMap(digitsOf).map(trackOf));
const shaped = new WeakMap();

const tiltsOf = ({ lean, nod }) => new Map([
  ...POSTURE.lean.map((bone) => [trackOf(bone), (lean / POSTURE.lean.length) * DEG]),
  ...POSTURE.nod.map((bone) => [trackOf(bone), (nod / POSTURE.nod.length) * DEG]),
]);

function eachTurn(track, change) {
  const turn = new THREE.Quaternion();
  const values = Float32Array.from(track.values);
  for (let from = 0; from < values.length; from += 4) change(turn.fromArray(values, from)).toArray(values, from);
  return new THREE.QuaternionKeyframeTrack(track.name, track.times, values);
}

function swung(track, share) {
  if (share === 1) return track;
  const rest = meanTurn(track);
  const back = rest.clone().invert();
  const axis = new THREE.Vector3();
  return eachTurn(track, (turn) => {
    const away = back.clone().multiply(turn);
    const sign = away.w < 0 ? -1 : 1;
    const half = Math.acos(Math.min(1, away.w * sign));
    if (half < 1e-5) return turn;
    axis.set(away.x, away.y, away.z).multiplyScalar(sign).normalize();
    return turn.copy(rest).multiply(away.setFromAxisAngle(axis, 2 * half * share));
  });
}

function tilted(track, radians) {
  if (radians === 0) return track;
  const tilt = new THREE.Quaternion().setFromAxisAngle(ACROSS, radians);
  return eachTurn(track, (turn) => turn.multiply(tilt));
}

function loosened(scene, track) {
  const open = scene.getObjectByName(track.name.slice(0, -TURN.length)).quaternion.clone();
  return eachTurn(track, (turn) => turn.slerp(open, POSTURE.loosen));
}

function armBones(side) {
  const { suffix, upper, fore, hand } = PEOPLE.arm;
  return [...[upper, fore, hand].map((bone) => `${bone}${suffix[side]}`), ...digitsOf(side)];
}

function heldTracks(scene, clip, { arms, curl }) {
  if (!arms) return [];
  const bones = [];
  scene.traverse((node) => node.isBone && bones.push([node, node.quaternion.clone(), node.position.clone()]));
  const mixer = new THREE.AnimationMixer(scene);
  mixer.clipAction(clip).play();
  mixer.update(0);
  const rig = createArmRig(scene);
  const spec = { left: arms.left ?? arms.right, right: arms.right ?? arms.left };
  const posed = armsFromSpec(spec, curl, rig);
  rig.pose(Object.fromEntries(SIDES.map((side) => [side, arms[side] ? posed[side] : IDLE_ARM])));
  const tracks = SIDES.filter((side) => arms[side]).flatMap(armBones).map((bone) => {
    const node = scene.getObjectByName(THREE.PropertyBinding.sanitizeNodeName(bone));
    return new THREE.QuaternionKeyframeTrack(trackOf(bone), [0], node.quaternion.toArray());
  });
  mixer.stopAllAction();
  mixer.uncacheRoot(scene);
  bones.forEach(([node, turn, place]) => { node.quaternion.copy(turn); node.position.copy(place); });
  scene.updateMatrixWorld(true);
  return tracks;
}

function shapedClip(scene, clip, name, still) {
  const manner = MANNERS[name];
  const tilts = tiltsOf(manner);
  const bent = (source) => source.tracks.map((track) => {
    const moved = swingTracks.has(track.name) ? swung(track, manner.swing) : digitTracks.has(track.name) ? loosened(scene, track) : track;
    return tilts.has(track.name) ? tilted(moved, tilts.get(track.name)) : moved;
  });
  const fixed = heldTracks(scene, new THREE.AnimationClip("posture", still.duration, bent(still)), manner);
  const names = new Set(fixed.map((track) => track.name));
  return new THREE.AnimationClip(`${clip.name}.${name}`, clip.duration, [...bent(clip).filter((track) => !names.has(track.name)), ...fixed]);
}

function cached({ frame }, key, build) {
  if (!shaped.has(frame)) shaped.set(frame, new Map());
  const store = shaped.get(frame);
  if (!store.has(key)) store.set(key, build());
  return store.get(key);
}

export const poseClip = (character, clipName, manner) => cached(character, `${clipName}#${manner}`, () => {
  const clip = standing(character.scene, character.clip(clipName));
  return shapedClip(character.scene, clip, manner, clip);
});

const walkClips = (character, manner) => cached(character, `walk#${manner}`, () => {
  const { moving, still } = character.gait("walk");
  return { moving: shapedClip(character.scene, moving, manner, still), still: shapedClip(character.scene, still, manner, still) };
});

export function mannerFor(entry, roll) {
  const shares = Object.entries(MANNER_BY_AGE[entry.age] ?? Object.fromEntries(Object.entries(MANNERS).map(([name, { share }]) => [name, share])));
  const total = shares.reduce((sum, [, share]) => sum + share, 0);
  let left = roll * total;
  return (shares.find(([, share]) => { left -= share; return left < 0; }) ?? shares.at(-1))[0];
}

export const paceOf = (manner, roll) => MANNERS[manner].pace[0] + roll * (MANNERS[manner].pace[1] - MANNERS[manner].pace[0]);

export function walkOn(mixer, character, { manner, pace, phase, size }) {
  const gait = character.gait("walk");
  const clips = walkClips(character, manner);
  const [moving, still] = [clips.moving, clips.still].map((clip) => mixer.clipAction(clip));
  const { duration } = clips.moving;
  const speed = pace / size;
  const wanted = (along(STRIDE.steps, pace) / SECONDS_PER_MINUTE / AVATAR.clips.walk.stepsPerCycle) * duration;
  const rate = Math.max(wanted, speed / gait.fullSpeed);
  const amplitude = along(gait.amplitudeBySpeed, speed / rate);
  moving.timeScale = rate;
  moving.time = phase * duration;
  moving.setEffectiveWeight(amplitude).play();
  still.setEffectiveWeight(1 - amplitude).play();
  return { lift: along(gait.liftByAmplitude, amplitude) * size, moving };
}
