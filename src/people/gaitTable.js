import * as THREE from "three";
import { GAIT, PEOPLE } from "../config.js";

const toeNames = PEOPLE.toes.map((name) => THREE.PropertyBinding.sanitizeNodeName(name));
const median = (values) => [...values].sort((one, other) => one - other)[Math.floor(values.length / 2)];
const mean = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;

function toesOf(scene) {
  return toeNames.map((name) => {
    const toe = scene.getObjectByName(name);
    if (!toe) throw new Error(`人物骨架裡找不到 ${name}，沒辦法量步伐`);
    return toe;
  });
}

function footprints(scene, mixer, moving, still, amplitude) {
  const toes = toesOf(scene);
  moving.setEffectiveWeight(amplitude);
  still.setEffectiveWeight(1 - amplitude);
  return Array.from({ length: GAIT.phases }, (_, index) => {
    moving.time = (moving.getClip().duration * index) / GAIT.phases;
    mixer.update(0);
    scene.updateMatrixWorld(true);
    return toes.map((toe) => toe.getWorldPosition(new THREE.Vector3()));
  });
}

function contactPhases(prints, foot) {
  const heights = prints.map((toes) => toes[foot].y);
  const floor = Math.min(...heights);
  const band = (Math.max(...heights) - floor) * GAIT.contactShare;
  return heights.flatMap((height, index) => (height - floor <= band ? [index] : []));
}

function measured(prints, contacts, secondsPerSample, amplitude) {
  const count = prints.length;
  const back = (foot) => (index) => (prints[(index + count - 1) % count][foot].z - prints[(index + 1) % count][foot].z) / (2 * secondsPerSample);
  return {
    amplitude,
    speed: mean(contacts.map((phases, foot) => median(phases.map(back(foot))))),
    height: median(contacts.flatMap((phases, foot) => phases.map((index) => prints[index][foot].y))),
  };
}

export function measureGait(scene, movingClip, stillClip) {
  const mixer = new THREE.AnimationMixer(scene);
  const [moving, still] = [movingClip, stillClip].map((clip) => {
    const action = mixer.clipAction(clip);
    action.timeScale = 0;
    return action.play();
  });
  const secondsPerSample = movingClip.duration / GAIT.phases;
  const fullPrints = footprints(scene, mixer, moving, still, 1);
  const contacts = toeNames.map((_, foot) => contactPhases(fullPrints, foot));
  const full = measured(fullPrints, contacts, secondsPerSample, 1);
  const rows = GAIT.amplitudes.map((amplitude) => measured(footprints(scene, mixer, moving, still, amplitude), contacts, secondsPerSample, amplitude));
  mixer.stopAllAction();
  mixer.uncacheRoot(scene);
  scene.updateMatrixWorld(true);
  const rising = rows.every((row, index) => row.speed > (index === 0 ? 0 : rows[index - 1].speed));
  if (!rising) throw new Error(`動作 ${movingClip.name} 的步伐量不出來（步伐放大時腳的速度沒有跟著變快）`);
  return {
    fullSpeed: full.speed,
    amplitudeBySpeed: Object.freeze([[0, 0], ...rows.map((row) => [row.speed, row.amplitude])]),
    liftByAmplitude: Object.freeze(rows.map((row) => [row.amplitude, full.height - row.height])),
  };
}
