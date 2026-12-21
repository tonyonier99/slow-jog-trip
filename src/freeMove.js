import { MOTION, SCENIC } from "./config.js";
import { speedFor } from "./gait.js";

const DEG_TO_RAD = Math.PI / 180;
const wrapAngle = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle));
const approach = (current, target, ratePerSecond, dt) => current + (target - current) * Math.min(1, ratePerSecond * dt);

export function stepFree(player, { forward, strafe, turnDeg, pace }, dt, resolveMove) {
  const push = Math.min(1, Math.hypot(forward, strafe));
  const targetSpeed = speedFor(pace.mode, pace.cadence) * push * (forward < 0 ? SCENIC.backShare : 1);
  const speed = approach(player.speed, targetSpeed, MOTION.speedSmoothingPerSecond, dt);
  const yaw = player.yaw + turnDeg * DEG_TO_RAD;
  const slide = push > 0 ? Math.atan2(-strafe, forward) : (player.slide ?? 0);
  const heading = yaw + slide;
  const faced = player.face ?? 0;
  const faceTarget = push === 0 && speed < SCENIC.restFaceSpeed ? 0 : slide;
  const face = faced + wrapAngle(faceTarget - faced) * Math.min(1, SCENIC.faceTurnPerSecond * dt);
  const wanted = { x: player.x - Math.sin(heading) * speed * dt, z: player.z - Math.cos(heading) * speed * dt };
  const place = resolveMove(player, wanted);
  return {
    ...player,
    x: place.x,
    z: place.z,
    yaw,
    speed,
    turnRate: 0,
    assistSide: 0,
    slide,
    face,
    distance: player.distance + Math.hypot(place.x - player.x, place.z - player.z),
  };
}
