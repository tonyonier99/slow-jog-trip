import { DRIVE } from "./trafficConfig.js";

const { apart } = DRIVE.still;

export function stoodStill(before, people, dt) {
  return people.map(({ x, z }) => {
    const known = before.find((spot) => Math.hypot(spot.x - x, spot.z - z) < apart);
    return known ? { x: known.x, z: known.z, still: known.still + dt } : { x, z, still: 0 };
  });
}
