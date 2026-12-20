import * as THREE from "three";
import { FLOODS } from "./venueKitConfig.js";
import { QUALITY } from "../quality.js";

export const FLOOD_NIGHT = { value: 0 };

const level = (lamps) => Math.min(lamps / FLOODS.fullAt, 1);

function roundFloods(spots) {
  const group = new THREE.Group();
  const lights = spots.map(({ x, y, z }) => {
    const light = new THREE.PointLight(FLOODS.color, 0, FLOODS.reach, FLOODS.decay);
    light.position.set(x, y, z);
    return light;
  });
  if (lights.length > 0) group.add(...lights);
  return { group, lights, intensity: FLOODS.intensity };
}

function shadowed(light) {
  const { mapSize, bias, normalBias, near, focus } = FLOODS.shadow;
  light.castShadow = true;
  light.shadow.autoUpdate = false;
  light.shadow.mapSize.set(mapSize, mapSize);
  light.shadow.bias = bias;
  light.shadow.normalBias = normalBias;
  light.shadow.camera.near = near;
  light.shadow.focus = focus;
  return light;
}

function aimedFloods(spots) {
  const { color, intensity, angle, penumbra } = FLOODS.aimed;
  const casters = QUALITY.shadows ? Math.min(FLOODS.shadow.casters, spots.length) : 0;
  const group = new THREE.Group();
  const lights = spots.map((_, index) => {
    const light = new THREE.SpotLight(color, 0, FLOODS.reach, angle, penumbra, FLOODS.decay);
    return index < casters ? shadowed(light) : light;
  });
  if (lights.length > 0) group.add(...lights, ...lights.map((light) => light.target));
  return { group, lights, intensity };
}

function aimAt(light, spot, centre) {
  const share = FLOODS.aimed.aimShare;
  light.position.set(spot.x, spot.y, spot.z);
  light.target.position.set(spot.x + (centre[0] - spot.x) * share, 0, spot.z + (centre[1] - spot.z) * share);
}

const byDistance = (spots, player) => [...spots].sort((a, b) => Math.hypot(a.x - player.x, a.z - player.z) - Math.hypot(b.x - player.x, b.z - player.z));

export function createFloods(spots, centre) {
  const looks = { round: roundFloods(spots), aimed: aimedFloods(spots) };
  const group = new THREE.Group();
  group.add(looks.round.group, looks.aimed.group);
  group.visible = false;
  let placedFrom = null;
  let frame = 0;
  const casters = looks.aimed.lights.filter((light) => light.castShadow);
  return {
    group,
    setIntensity(lamps, lookId) {
      const look = looks[lookId];
      group.visible = lamps > 0 && spots.length > 0;
      looks.round.group.visible = look === looks.round;
      looks.aimed.group.visible = look === looks.aimed;
      look.lights.forEach((light) => {
        light.intensity = look.intensity * level(lamps);
      });
      FLOOD_NIGHT.value = group.visible && look === looks.aimed ? 1 : 0;
      placedFrom = null;
    },
    follow(player) {
      if (!group.visible || !looks.aimed.group.visible) return;
      frame = (frame + 1) % FLOODS.shadow.everyFrames;
      casters.forEach((light) => {
        light.shadow.needsUpdate = frame === 0;
      });
      if (placedFrom && Math.hypot(player.x - placedFrom.x, player.z - placedFrom.z) < FLOODS.shadow.refresh) return;
      placedFrom = { x: player.x, z: player.z };
      byDistance(spots, player).forEach((spot, index) => aimAt(looks.aimed.lights[index], spot, centre));
    },
  };
}
