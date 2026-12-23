import { followArms, initialArms } from "../armPose.js";
import { gaitFor } from "../gait.js";
import { embody, headPlace, leave, loadPersona } from "../people/embodied.js";
import { outfitFrom, personaOf } from "../people/persona.js";
import { footingAt } from "../city/groundHeight.js";

function createRunner(scene, report) {
  let body = null;
  let wearing = "";
  let arms = initialArms;
  let gone = false;

  function wear(persona, colors) {
    const key = JSON.stringify([persona.code, colors]);
    if (key === wearing) return;
    wearing = key;
    loadPersona(persona, report).then(
      (ready) => {
        if (gone || key !== wearing) return;
        if (body) leave(body, scene);
        body = embody(ready, colors, scene);
      },
      (error) => report(`同場跑者的人物載入失敗：${error.message}`),
    );
  }

  function update(remote, dt) {
    arms = followArms(arms, remote.arms, dt);
    if (!body) return null;
    const lift = body.gaits.update({ gait: gaitFor(remote.mode, remote.speed, body.gaits.playing()), speed: remote.speed, cadence: remote.cadence, dt });
    body.model.visible = true;
    body.model.rotation.y = remote.yaw + Math.PI;
    body.model.position.set(remote.x, lift + footingAt(remote.x, remote.z), remote.z);
    body.arms.pose(arms);
    return headPlace(body);
  }

  function dispose() {
    gone = true;
    if (body) leave(body, scene);
    body = null;
  }

  return { wear, update, dispose };
}

export function createRemoteRunners(scene, report) {
  const runners = new Map();
  let parts = null;
  let spare = null;
  const known = new Map();

  function runnerFor(id) {
    if (!runners.has(id)) runners.set(id, createRunner(scene, report));
    return runners.get(id);
  }

  function lookOf(code) {
    if (!known.has(code)) known.set(code, personaOf(outfitFrom(code), parts));
    return known.get(code);
  }

  return {
    offer(offered, spareId) {
      parts = offered;
      spare = lookOf(spareId);
    },
    update(remotes, dt) {
      if (!parts) return [];
      [...runners.keys()].filter((id) => !remotes.some((remote) => remote.id === id)).forEach((id) => {
        runners.get(id).dispose();
        runners.delete(id);
      });
      return remotes.flatMap((remote) => {
        const runner = runnerFor(remote.id);
        runner.wear(lookOf(remote.lookId) ?? spare, remote.colors);
        const crown = runner.update(remote, dt);
        return crown ? [{ id: remote.id, name: remote.name, at: crown, self: false }] : [];
      });
    },
  };
}
