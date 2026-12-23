import * as THREE from "three";
import { SKY } from "../street/streetConfig.js";
import { groundAt } from "./groundHeight.js";

const UP = new THREE.Vector3(0, 1, 0);

export const shadowReach = SKY.shadowRange + SKY.shadowStep;
export const shadowPixels = Math.round((SKY.shadowMapSize * shadowReach) / SKY.shadowRange);

function onTexels(spot, sunOffset, texel) {
  const toSun = new THREE.Vector3(...sunOffset).normalize();
  const right = new THREE.Vector3().crossVectors(UP, toSun).normalize();
  const above = new THREE.Vector3().crossVectors(toSun, right);
  const slide = (axis) => axis.clone().multiplyScalar(Math.round(spot.dot(axis) / texel) * texel - spot.dot(axis));
  return spot.clone().add(slide(right)).add(slide(above));
}

export function createSunAim(sun, redraw) {
  let from = null;
  let aimed = null;
  return (player, sunOffset, refreshed) => {
    if (refreshed) redraw();
    const moved = !from || Math.hypot(player.x - from.x, player.z - from.z) >= SKY.shadowStep;
    if (!moved && aimed === sunOffset) return;
    from = moved ? { x: player.x, z: player.z } : from;
    aimed = sunOffset;
    const spot = onTexels(new THREE.Vector3(from.x, groundAt(from.x, from.z), from.z), sunOffset, (2 * shadowReach) / sun.shadow.mapSize.x);
    sun.target.position.copy(spot);
    sun.position.set(...sunOffset).multiplyScalar(SKY.sunAway).add(spot);
    redraw();
  };
}
