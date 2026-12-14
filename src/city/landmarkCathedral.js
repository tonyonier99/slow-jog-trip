import { church as saintThomas } from "./landmarkGothicChurch.js";
import { eastEnd } from "./landmarkGothicEast.js";
import { westFront } from "./landmarkGothicFront.js";
import { nave } from "./landmarkGothicNave.js";
import { northTower } from "./landmarkGothicTower.js";

export function cathedral() {
  return [...westFront(), ...northTower(), ...nave(), ...eastEnd()];
}

export function church() {
  return saintThomas();
}
