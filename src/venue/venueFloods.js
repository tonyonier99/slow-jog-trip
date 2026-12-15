import * as THREE from "three";
import { FLOODS } from "./venueKitConfig.js";

export function createFloods(spots) {
  const group = new THREE.Group();
  const lights = spots.map(({ x, y, z }) => {
    const light = new THREE.PointLight(FLOODS.color, 0, FLOODS.reach, FLOODS.decay);
    light.position.set(x, y, z);
    return light;
  });
  group.add(...lights);
  group.visible = false;
  return {
    group,
    setIntensity(level) {
      group.visible = level > 0 && lights.length > 0;
      lights.forEach((light) => {
        light.intensity = FLOODS.intensity * Math.min(level / FLOODS.fullAt, 1);
      });
    },
  };
}
