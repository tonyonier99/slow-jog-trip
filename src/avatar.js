import { ARM_POSE, FIRST_PERSON } from "./config.js";
import { eased, lowHands } from "./firstPersonLift.js";
import { eyeHeightFor, gaitFor } from "./gait.js";
import { embody, headAt, headPlace, leave, loadPersona } from "./people/embodied.js";
import { footingAt } from "./city/groundHeight.js";

const SIDES = Object.freeze(Object.keys(ARM_POSE.sides));
const UNSEEN = Object.freeze({ headRise: 0, hands: null, crown: null });

function seatAtEyes(body, player, head, headRise, low) {
  const { eyeAboveHead, eyeAhead, bodyLift, bodyAhead, swing } = FIRST_PERSON;
  const [side, up, ahead] = [head.x, head.y + eyeAboveHead - bodyLift - swing.lift * low, head.z + eyeAhead - bodyAhead - swing.ahead * low];
  const [sin, cos] = [Math.sin(player.yaw), Math.cos(player.yaw)];
  body.model.position.set(player.x + side * cos + ahead * sin, eyeHeightFor(headRise) - up + footingAt(player.x, player.z), player.z - side * sin + ahead * cos);
}

const handDrop = (body, head) => Math.min(...SIDES.map((side) => head.y - body.model.worldToLocal(body.arms.handAt(side)).y));

export function createAvatar(scene, report) {
  let body = null;
  let requests = 0;
  let low = 1;

  async function setLook(persona, colors) {
    requests += 1;
    const request = requests;
    const ready = await loadPersona(persona, report);
    if (request !== requests) return;
    if (body) leave(body, scene);
    body = embody(ready, colors, scene);
  }

  function update({ player, mode, cadence, view, bodyShown, arms, dt }) {
    if (!body) return UNSEEN;
    const inside = view === "first";
    const gait = gaitFor(mode, player.speed, body.gaits.playing());
    const lift = body.gaits.update({ gait, speed: player.speed, cadence, dt });
    body.model.visible = !inside || bodyShown;
    body.model.rotation.y = player.yaw + Math.PI;
    body.model.position.set(player.x, lift + footingAt(player.x, player.z), player.z);
    body.skin.hide(inside);
    if (body.worn) body.worn.mesh.visible = !inside;
    const head = headAt(body);
    const headRise = head.y + lift - body.standingHead;
    if (inside && !bodyShown) return { headRise, hands: null, crown: null };
    if (arms) body.arms.pose(arms);
    if (inside) {
      low = eased(low, lowHands(handDrop(body, head)), dt);
      seatAtEyes(body, player, head, headRise, low);
    }
    return { headRise, hands: Object.fromEntries(SIDES.map((side) => [side, body.arms.handAt(side)])), crown: inside ? null : headPlace(body) };
  }

  return { setLook, update };
}
