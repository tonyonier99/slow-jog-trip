import { GRAB, GRAB_KINDS } from "./grabConfig.js";
import { HITS } from "./venueConfig.js";

export const speedOf = (item) => Math.hypot(item.vx, item.vy, item.vz);

export function moved(item, dt) {
  if (item.state !== "free") return item.bumped ? { ...item, bumped: false } : item;
  const { radius, bounce, roll } = GRAB_KINDS[item.kind];
  const drag = Math.max(0, 1 - GRAB.airDrag * dt);
  const falling = item.vy - GRAB.gravity * dt;
  const landed = item.y + falling * dt <= radius;
  const grip = landed ? Math.max(0, 1 - roll * dt) : 1;
  const [vx, vz] = [item.vx * drag * grip, item.vz * drag * grip];
  const vy = landed ? (-falling > GRAB.settleSpeed ? -falling * bounce : 0) : falling;
  const still = landed && Math.hypot(vx, vy, vz) < GRAB.restSpeed;
  return {
    ...item,
    x: item.x + vx * dt,
    y: landed ? radius : item.y + falling * dt,
    z: item.z + vz * dt,
    vx: still ? 0 : vx,
    vy,
    vz: still ? 0 : vz,
    idle: still ? item.idle + dt : 0,
    cool: Math.max(0, item.cool - dt),
    bumped: landed && -falling > GRAB.bumpSpeed,
  };
}

export function kicked(item, player) {
  const { radius, kick } = GRAB_KINDS[item.kind];
  if (item.state !== "free" || !kick || player.speed < GRAB.kickFromSpeed || item.y > radius + GRAB.kickBelow) return item;
  const [dx, dz] = [item.x - player.x, item.z - player.z];
  const [headingX, headingZ] = [-Math.sin(player.yaw), -Math.cos(player.yaw)];
  if (Math.hypot(dx, dz) > GRAB.footReach + radius || dx * headingX + dz * headingZ < 0) return item;
  const speed = Math.max(GRAB.kickLeast, player.speed * GRAB.kickGain);
  return { ...item, vx: headingX * speed, vy: speed * GRAB.kickLift, vz: headingZ * speed, idle: 0 };
}

export function returned(item, player) {
  if (item.state !== "free") return item;
  const strayed = Math.hypot(item.x - item.home.x, item.z - item.home.z);
  const unwatched = Math.hypot(item.x - player.x, item.z - player.z) >= GRAB.respawnAway;
  const due = strayed > GRAB.leashMeters || (item.idle >= GRAB.respawnSeconds && unwatched && strayed > GRAB_KINDS[item.kind].radius);
  return due ? { ...item, ...item.home, vx: 0, vy: 0, vz: 0, idle: 0, cool: 0 } : item;
}

export function flying(items) {
  return items
    .filter((item) => item.state === "free" && speedOf(item) >= HITS.minSpeed)
    .map((item) => ({ x: item.x, y: item.y, z: item.z, speed: speedOf(item), item: item.id }));
}

export function rebounded(items, struckBy) {
  return items.map((item) => (struckBy.includes(item.id) ? { ...item, vx: -item.vx * GRAB.reboundShare, vy: 0, vz: -item.vz * GRAB.reboundShare } : item));
}
