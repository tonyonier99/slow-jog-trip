import * as THREE from "three";
import { PEOPLE } from "../config.js";
import { createArmRig } from "./armRig.js";
import { loadGear, wearCarry } from "./carry.js";
import { loadCharacter, retire, spawn } from "./character.js";
import { createGaitPlayer } from "./gaitPlayer.js";
import { createHeadSwitch } from "./headless.js";

const headName = THREE.PropertyBinding.sanitizeNodeName(PEOPLE.head);
const STANDING = Object.freeze({ gait: "idle", speed: 0, cadence: 0, dt: 0 });

export const headPlace = (body) => body.head.getWorldPosition(new THREE.Vector3());

export const headAt = (body) => body.model.worldToLocal(headPlace(body));

export async function loadPersona(persona, report) {
  const gear = persona.worn.length === 0 ? null : loadGear().catch((error) => {
    report(`配件先不戴（${error.message}）`);
    return null;
  });
  const [character, kit] = await Promise.all([loadCharacter(persona), gear]);
  return Object.freeze({ character, kit, persona });
}

function dressedModel({ character, kit, persona }, colors) {
  const model = spawn(character, colors);
  const worn = kit && wearCarry(kit, model, persona, persona.worn);
  if (worn) worn.mesh.castShadow = true;
  return { model, worn };
}

export function embody(ready, colors, scene) {
  const { character } = ready;
  const { model, worn } = dressedModel(ready, colors);
  model.visible = false;
  scene.add(model);
  const head = model.getObjectByName(headName);
  if (!head) throw new Error(`人物 ${character.entry.id} 的骨架裡找不到 ${PEOPLE.head}`);
  const body = { model, worn, head, arms: createArmRig(model), skin: createHeadSwitch(model), gaits: createGaitPlayer(model, character) };
  body.gaits.update(STANDING);
  return { ...body, standingHead: headAt(body).y };
}

export function leave(body, scene) {
  body.gaits.stop();
  body.skin.dispose();
  scene.remove(body.model);
  body.worn?.mesh.geometry.dispose();
  retire(body.model);
}
