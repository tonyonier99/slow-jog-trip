import * as THREE from "three";
import { PEOPLE } from "../config.js";
import { createArmRig } from "./armRig.js";
import { retire, spawn } from "./character.js";
import { createGaitPlayer } from "./gaitPlayer.js";
import { createHeadSwitch } from "./headless.js";

const headName = THREE.PropertyBinding.sanitizeNodeName(PEOPLE.head);
const STANDING = Object.freeze({ gait: "idle", speed: 0, cadence: 0, dt: 0 });

export const headPlace = (body) => body.head.getWorldPosition(new THREE.Vector3());

export const headAt = (body) => body.model.worldToLocal(headPlace(body));

export function embody(character, colors, scene) {
  const model = spawn(character, colors);
  model.visible = false;
  scene.add(model);
  const head = model.getObjectByName(headName);
  if (!head) throw new Error(`人物 ${character.entry.id} 的骨架裡找不到 ${PEOPLE.head}`);
  const body = { model, head, arms: createArmRig(model), skin: createHeadSwitch(model), gaits: createGaitPlayer(model, character) };
  body.gaits.update(STANDING);
  return { ...body, standingHead: headAt(body).y };
}

export function leave(body, scene) {
  body.gaits.stop();
  body.skin.dispose();
  scene.remove(body.model);
  retire(body.model);
}
