import * as THREE from "three";
import { AVATAR, PEOPLE } from "../config.js";
import { spawn } from "../people/character.js";
import { farBodyFor } from "../people/farBody.js";
import { enroll } from "../people/crowdStrain.js";
import { randomWear } from "../people/tint.js";
import { mannerFor, poseClip, walkOn } from "../people/manner.js";
import { MANNERS, PHONE } from "../people/mannerConfig.js";
import { holdCarry, loadoutFor, wearCarry } from "../people/carry.js";
import { ATHLETES } from "../venue/venueConfig.js";
import { CHAT, SEAT } from "./partyConfig.js";

const BODY_SIZE = Object.freeze([0.96, 1.04]);
const hipsName = THREE.PropertyBinding.sanitizeNodeName(PEOPLE.hips);
const between = ([from, to]) => from + Math.random() * (to - from);
let phoneParts = null;

function phoneMesh() {
  phoneParts ??= { geometry: new THREE.BoxGeometry(...PHONE.size), material: new THREE.MeshStandardMaterial({ color: PHONE.color, roughness: PHONE.roughness }) };
  const mesh = new THREE.Mesh(phoneParts.geometry, phoneParts.material);
  mesh.position.set(...PHONE.at);
  mesh.rotation.x = PHONE.tilt;
  return mesh;
}

function propFor(model, manner) {
  if (MANNERS[manner].prop !== "phone") return null;
  const { hand, suffix } = PEOPLE.arm;
  const palm = model.getObjectByName(THREE.PropertyBinding.sanitizeNodeName(`${hand}${suffix.right}`));
  const mesh = phoneMesh();
  mesh.scale.setScalar(1 / palm.getWorldScale(new THREE.Vector3()).x);
  mesh.position.multiplyScalar(mesh.scale.x);
  palm.add(mesh);
  return mesh;
}

function playing(mixer, clip) {
  const action = mixer.clipAction(clip);
  action.time = Math.random() * clip.duration;
  return action.play();
}

function chatting(mixer, character, turn) {
  const [talk, listen] = [ATHLETES.clips.talk, AVATAR.clips.idle.clip].map((name) => playing(mixer, poseClip(character, name, "plain")));
  return (seconds) => {
    const wave = Math.sin((Math.PI * (seconds + turn.shift)) / turn.seconds) * (turn.first ? 1 : -1);
    const share = THREE.MathUtils.smoothstep(wave, -0.25, 0.25);
    talk.setEffectiveWeight(share);
    listen.setEffectiveWeight(1 - share);
  };
}

function sitting(mixer, character, model) {
  playing(mixer, character.clip(ATHLETES.clips.sit));
  mixer.update(0);
  model.updateMatrixWorld(true);
  return SEAT.seatHeight + SEAT.thigh - model.getObjectByName(hipsName).getWorldPosition(new THREE.Vector3()).y;
}

export const turnOf = () => ({ seconds: between(CHAT.turnSeconds), shift: Math.random() * CHAT.turnSeconds[1] });

export function outfitOf(character, kind, carry) {
  const loadout = loadoutFor(carry, character.entry, kind);
  return { loadout, manner: loadout.manner ?? mannerFor(character.entry, Math.random()) };
}

function heldThings(carry, model, mixer, { held }) {
  if (!held) return [];
  mixer.update(0);
  return [holdCarry(carry, model, held)];
}

export function createBody(character, group, { kind, pace, outfit, turn, carry }) {
  const { manner, loadout } = outfit;
  const wear = randomWear(character.entry, Math.random);
  const model = spawn(character, wear);
  const size = between(BODY_SIZE);
  model.scale.setScalar(size);
  const mixer = new THREE.AnimationMixer(model);
  const look = farBodyFor(model, character, wear);
  enroll(model);
  const worn = wearCarry(carry, model, character.entry, loadout.worn);
  const body = { model, look, mixer, lift: 0, prop: null, carried: worn ? [worn] : [], act: null, owed: 0, seconds: 0 };
  model.visible = false;
  group.add(model);
  if (kind === "sit") return { ...body, lift: sitting(mixer, character, model) };
  if (kind === "chat") return { ...body, act: chatting(mixer, character, turn) };
  if (kind === "wait") {
    playing(mixer, poseClip(character, AVATAR.clips.idle.clip, "phone"));
    return { ...body, prop: propFor(model, "phone") };
  }
  const { lift } = walkOn(mixer, character, { manner, pace, phase: Math.random(), size });
  return { ...body, lift, prop: propFor(model, manner), carried: [...body.carried, ...heldThings(carry, model, mixer, loadout)] };
}
