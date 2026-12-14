import { MOTION, SCENE, STEERING } from "./config.js";
import { speedFor } from "./gait.js";

const DEG_TO_RAD = Math.PI / 180;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const approach = (current, target, ratePerSecond, dt) =>
  current + (target - current) * Math.min(1, ratePerSecond * dt);

export const initialPlayer = Object.freeze({
  x: SCENE.start.x,
  z: SCENE.start.z,
  yaw: SCENE.start.yawDeg * DEG_TO_RAD,
  speed: 0,
  turnRate: 0,
  assistSide: 0,
  distance: 0,
});

function withinBounds(from, to) {
  const { minX, maxX, minZ, maxZ } = SCENE.bounds;
  return { x: clamp(to.x, minX, maxX), z: clamp(to.z, minZ, maxZ) };
}

const wrapAngle = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle));
const ahead = (from, yaw, meters) => ({ x: from.x - Math.sin(yaw) * meters, z: from.z - Math.cos(yaw) * meters });

function openSide(player, yaw, resolveMove) {
  const { probeDeg, probeMeters } = MOTION.assist;
  const reach = (side) => {
    const landed = resolveMove(player, ahead(player, yaw + side * probeDeg * DEG_TO_RAD, probeMeters));
    return Math.hypot(landed.x - player.x, landed.z - player.z);
  };
  return reach(1) >= reach(-1) ? 1 : -1;
}

function assistSide(player, yaw, place, travelled, targetSpeed, resolveMove) {
  if (targetSpeed < MOTION.assist.minSpeed) return 0;
  const moved = Math.hypot(place.x - player.x, place.z - player.z);
  if (travelled <= 0 || moved >= travelled * MOTION.assist.freeShare) return 0;
  if (player.assistSide !== 0) return player.assistSide;
  if (moved <= travelled * MOTION.assist.stuckShare) return openSide(player, yaw, resolveMove);
  return Math.sign(wrapAngle(Math.atan2(player.x - place.x, player.z - place.z) - yaw)) || 1;
}

export const playerAt = ({ x, z, yaw }) => Object.freeze({ ...initialPlayer, x, z, yaw });

const NO_BEND = () => 0;

export function stepPlayer(player, { cadence, mode, targetTurnRate }, dt, resolveMove = withinBounds, bendOf = NO_BEND) {
  const targetSpeed = speedFor(mode, cadence);
  const speed = approach(player.speed, targetSpeed, MOTION.speedSmoothingPerSecond, dt);
  const turnRate = approach(player.turnRate, targetTurnRate, STEERING.turnSmoothingPerSecond, dt);
  const steered = player.yaw + turnRate * DEG_TO_RAD * dt;
  const travelled = speed * dt;
  const place = resolveMove(player, ahead(player, steered, travelled));
  const assisted = assistSide(player, steered, place, travelled, targetSpeed, resolveMove);
  const side = assisted !== 0 && targetTurnRate !== 0 ? Math.sign(targetTurnRate) : assisted;
  const yaw = steered + bendOf(player, place, steered) + side * MOTION.assist.turnDegPerSecond * DEG_TO_RAD * dt;

  return {
    x: place.x,
    z: place.z,
    yaw,
    speed,
    turnRate,
    assistSide: side,
    distance: player.distance + Math.hypot(place.x - player.x, place.z - player.z),
  };
}
