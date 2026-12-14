import * as THREE from "three";
import { STREET } from "./streetConfig.js";

const LAMP_LIGHT = Object.freeze({ color: 0xffd9a0, count: 3, firstZ: -6, height: 5.2, reach: 48, decay: 1.6 });
const LAMP_SPACING = STREET.poleSpacing * 2;
const LAMP_X = -(STREET.roadWidth / 2 - STREET.poleInset) + 1;

export function createLampLights() {
  const lights = Array.from({ length: LAMP_LIGHT.count }, () => new THREE.PointLight(LAMP_LIGHT.color, 0, LAMP_LIGHT.reach, LAMP_LIGHT.decay));
  const group = new THREE.Group();
  group.add(...lights);
  return {
    group,
    setIntensity(intensity) {
      lights.forEach((light) => {
        light.intensity = intensity;
      });
    },
    follow(playerZ) {
      const nearest = Math.round((playerZ - LAMP_LIGHT.firstZ) / LAMP_SPACING);
      lights.forEach((light, index) => {
        light.position.set(LAMP_X, LAMP_LIGHT.height, LAMP_LIGHT.firstZ + (nearest + index - 1) * LAMP_SPACING);
      });
    },
  };
}
