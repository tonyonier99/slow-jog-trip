import { POSE } from "./config.js";

const RAD_TO_DEG = 180 / Math.PI;
const NO_LIMBS = Object.freeze({ legs: null, arms: null, hands: null });

// MediaPipe 對畫面外的點仍會回報座標與不低的可見度，所以另外檢查有沒有在畫面裡。
const inFrame = (point) => point.x >= 0 && point.x <= 1 && point.y >= 0 && point.y <= 1;
export const visible = (point) => Boolean(point) && point.visibility >= POSE.minVisibility && inFrame(point);

function heightGap(points, leftIndex, rightIndex) {
  const [left, right] = [points[leftIndex], points[rightIndex]];
  return visible(left) && visible(right) ? left.y - right.y : null;
}

function limbsOf(points, center) {
  const { leftKnee, rightKnee, leftWrist, rightWrist } = POSE.landmark;
  const wrists = [points[leftWrist], points[rightWrist]];
  return {
    legs: heightGap(points, leftKnee, rightKnee),
    arms: heightGap(points, leftWrist, rightWrist),
    hands: wrists.every(visible) ? wrists.map((wrist) => [wrist.x - center.x, wrist.y - center.y]) : null,
  };
}

// MediaPipe 的 z 越小越靠近鏡頭：身體往左轉時右肩靠近鏡頭，角度為正。
function turnDegOf(world) {
  const left = world[POSE.landmark.leftShoulder];
  const right = world[POSE.landmark.rightShoulder];
  return Math.atan2(left.z - right.z, left.x - right.x) * RAD_TO_DEG;
}

export function measureBody(points, world) {
  const left = points[POSE.landmark.leftShoulder];
  const right = points[POSE.landmark.rightShoulder];
  if (!visible(left) || !visible(right)) return { tracked: false };
  const shoulderWidth = Math.abs(left.x - right.x);
  if (shoulderWidth === 0) return { tracked: false };

  const center = { x: (left.x + right.x) / 2, y: (left.y + right.y) / 2 };
  const nose = points[POSE.landmark.nose];
  const wrists = [points[POSE.landmark.leftWrist], points[POSE.landmark.rightWrist]];
  return {
    tracked: true,
    turnDeg: turnDegOf(world),
    centerY: center.y,
    tilt: left.y - right.y,
    shoulderWidth,
    handsUp: visible(nose) && wrists.every((wrist) => visible(wrist) && wrist.y < nose.y),
    limbs: shoulderWidth < POSE.minShoulderWidth ? NO_LIMBS : limbsOf(points, center),
  };
}
