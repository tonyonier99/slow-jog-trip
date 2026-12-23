import * as THREE from "three";
import { AVATAR, GAIT } from "../config.js";
import { along } from "../gait.js";
import { poseClip } from "./manner.js";

const SECONDS_PER_MINUTE = 60;
const NAMES = Object.freeze(Object.keys(AVATAR.clips));
const RESTING = "idle";

function started(mixer, clip, timeScale) {
  const action = mixer.clipAction(clip);
  action.timeScale = timeScale;
  return action.setEffectiveWeight(0).play();
}

function partsOf(mixer, character) {
  return Object.fromEntries(
    NAMES.map((name) => {
      const spec = AVATAR.clips[name];
      if (!spec.stepsPerCycle) return [name, { plain: started(mixer, name === RESTING ? poseClip(character, spec.clip, "plain") : character.clip(spec.clip), 1) }];
      const gait = character.gait(name);
      return [name, { gait, moving: started(mixer, gait.moving, 0), still: started(mixer, gait.still, 0) }];
    }),
  );
}

function blended(shares, target, dt) {
  const step = dt / AVATAR.blendSeconds;
  const moved = NAMES.map((name) => shares[name] + THREE.MathUtils.clamp((name === target ? 1 : 0) - shares[name], -step, step));
  const total = moved.reduce((sum, share) => sum + share, 0);
  return Object.fromEntries(NAMES.map((name, index) => [name, moved[index] / total]));
}

function stride({ gait, moving, still }, share, { speed, steps, stepCount }) {
  const duration = moving.getClip().duration;
  const rate = (steps / SECONDS_PER_MINUTE / gait.stepsPerCycle) * duration;
  const amplitude = along(gait.amplitudeBySpeed, speed / rate);
  moving.time = ((stepCount / gait.stepsPerCycle) % 1) * duration;
  moving.setEffectiveWeight(share * amplitude);
  still.setEffectiveWeight(share * (1 - amplitude));
  return share * along(gait.liftByAmplitude, amplitude);
}

function pose(part, share, pace) {
  if (part.gait) return stride(part, share, pace);
  part.plain.setEffectiveWeight(share);
  return 0;
}

export function createGaitPlayer(model, character) {
  const mixer = new THREE.AnimationMixer(model);
  const parts = partsOf(mixer, character);
  let shares = Object.fromEntries(NAMES.map((name) => [name, name === RESTING ? 1 : 0]));
  let steps = GAIT.minSteps;
  let stepCount = 0;
  let playing = RESTING;

  function update({ gait, speed, cadence, dt }) {
    playing = gait;
    steps = cadence > 0 ? THREE.MathUtils.clamp(cadence, GAIT.minSteps, GAIT.maxSteps) : steps;
    stepCount += (steps / SECONDS_PER_MINUTE) * dt;
    shares = blended(shares, gait, dt);
    const lift = NAMES.reduce((sum, name) => sum + pose(parts[name], shares[name], { speed, steps, stepCount }), 0);
    mixer.update(dt);
    return lift;
  }

  return { update, playing: () => playing, stop: () => mixer.stopAllAction() };
}
