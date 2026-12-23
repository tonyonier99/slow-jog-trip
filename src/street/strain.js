import { QUALITY } from "../quality.js";
import { STRAIN } from "./streetConfig.js";

export const STRAIN_STEPS = Object.freeze(STRAIN.steps.filter(({ shadowsOnly }) => QUALITY.shadows || !shadowsOnly));

const GRADUAL = Object.freeze(["shadowReach", "farDetail"]);
let current = STRAIN_STEPS[0];

export const strainNow = () => current;

const toward = (from, to, most) => from + Math.max(-most, Math.min(most, to - from));

export function easeStrain(step, dt) {
  const goal = STRAIN_STEPS[step];
  const settled = GRADUAL.every((key) => current[key] === goal[key]);
  if (settled && current.label === goal.label) return;
  const most = dt / STRAIN.easeSeconds;
  current = Object.freeze({ ...goal, ...Object.fromEntries(GRADUAL.map((key) => [key, toward(current[key], goal[key], most)])) });
}
