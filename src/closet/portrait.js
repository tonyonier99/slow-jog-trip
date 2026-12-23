import { PORTRAIT } from "./closetConfig.js";

const FULL_TURN = Math.PI * 2;

export function openArea(panel, width, height) {
  const aside = panel.width < width * PORTRAIT.sideShare;
  const [left, right, bottom] = aside ? [panel.right, width, height] : [0, width, panel.top];
  return Object.freeze({
    center: Object.freeze([(left + right) / width - 1, 1 - bottom / height]),
    wide: (right - left) / width,
    tall: bottom / height,
  });
}

const eased = (from, to, share) => Object.freeze({ height: from.height + (to.height - from.height) * share, span: from.span + (to.span - from.span) * share, wide: from.wide + (to.wide - from.wide) * share });

export function shotAfter(shot, tab, dt) {
  const wanted = PORTRAIT.shots[tab];
  return shot ? eased(shot, wanted, Math.min(1, PORTRAIT.easePerSecond * dt)) : wanted;
}

export function portraitCamera({ x, z, facing, floor, shot, area, fovDegrees, aspect }) {
  const slope = Math.tan((fovDegrees * Math.PI) / 360);
  const back = Math.max(shot.span / area.tall, shot.wide / (area.wide * aspect)) / (2 * slope);
  const yaw = facing + Math.PI;
  const across = -area.center[0] * back * slope * aspect;
  return Object.freeze({
    x: x + Math.sin(yaw) * back + Math.cos(yaw) * across,
    y: floor + shot.height,
    z: z + Math.cos(yaw) * back - Math.sin(yaw) * across,
    yaw,
    pitch: -Math.atan(area.center[1] * slope),
  });
}

function clearAhead(probe, { x, z }, facing) {
  return Array.from({ length: PORTRAIT.steps }, (_, index) => (PORTRAIT.clear * (index + 1)) / PORTRAIT.steps).every((reach) => {
    const [ahead, beside] = [x - Math.sin(facing) * reach, z - Math.cos(facing) * reach];
    return !probe.inBuilding(ahead, beside) && !(probe.inTrunk?.(ahead, beside) ?? false);
  });
}

export function facingFor(probe, at, [sunX, , sunZ]) {
  const sunny = Math.atan2(-sunX, -sunZ) + PORTRAIT.sunSide;
  const turns = Array.from({ length: PORTRAIT.tries }, (_, index) => sunny + ((index % 2 ? -1 : 1) * Math.ceil(index / 2) * FULL_TURN) / PORTRAIT.tries);
  return turns.find((facing) => clearAhead(probe, at, facing)) ?? at.yaw;
}
