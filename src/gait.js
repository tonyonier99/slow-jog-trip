import { AVATAR, GAIT, MOTION } from "./config.js";

const SECONDS_PER_MINUTE = 60;
const STEPPING = Object.freeze(Object.keys(GAIT.strides));

export function along(points, x) {
  const next = points.findIndex(([at]) => at >= x);
  if (next === 0) return points[0][1];
  if (next < 0) return points[points.length - 1][1];
  const [[fromX, fromY], [toX, toY]] = [points[next - 1], points[next]];
  return fromY + ((toY - fromY) * (x - fromX)) / (toX - fromX);
}

export const strideFor = (mode, cadence) => (STEPPING.includes(mode) ? along(GAIT.strides[mode], cadence) : GAIT.handStrideMeters);

export const isStepping = (mode) => STEPPING.includes(mode);

export const loggedMeters = (mode, steps) => (isStepping(mode) ? steps * GAIT.loggedStride[mode] : 0);

export const speedFor = (mode, cadence) => (cadence / SECONDS_PER_MINUTE) * strideFor(mode, cadence);

export function gaitFor(mode, speed, playing) {
  if (mode === "punch") return "punch";
  if (speed < AVATAR.idleBelow) return "idle";
  if (STEPPING.includes(mode)) return mode;
  return STEPPING.includes(playing) ? playing : STEPPING[0];
}

export const eyeHeightFor = (headRise) => MOTION.eyeHeight + headRise * GAIT.view.bobShare;
