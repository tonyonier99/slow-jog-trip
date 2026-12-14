import { ARM_POSE } from "./config.js";
import { across, add, angleBetween, cross, dot, scale, sub, unit } from "./vec3.js";

const DEG = Math.PI / 180;
const FINGERS = Object.freeze(Object.keys(ARM_POSE.hand.fingers));

// MediaPipe 的手部世界座標跟人體的同一套：x 往畫面右、y 往下、z 遠離鏡頭。
// 手掌很小或側對鏡頭時，它會把手掌正反面看反，回報的是「以畫面為鏡面」的鏡像，所以兩種都算、挑手腕轉得動的那一個。
const toModel = ({ x, y, z }) => [x, -y, -z];
const mirrored = ([x, y, z]) => [x, y, -z];
const middle = (one, other) => scale(add(one, other), 0.5);
const clampDeg = (radians, [min, max]) => Math.min(max * DEG, Math.max(min * DEG, radians));
const over = (radians, limitDeg) => Math.max(0, Math.abs(radians) - limitDeg * DEG);

function frameOf(points) {
  const { wrist, along, indexSide, pinkySide } = ARM_POSE.hand;
  const y = unit(sub(middle(points[along[0]], points[along[1]]), points[wrist]));
  const z = y && across(sub(points[indexSide], points[pinkySide]), y);
  return y && z ? { x: cross(y, z), y, z } : null;
}

function fingerOf(points, joints, frame, palmward) {
  const [knuckle, mid, tip, end] = joints.map((index) => points[index]);
  const bones = [unit(sub(mid, knuckle)), unit(sub(tip, mid)), unit(sub(end, tip))];
  const reach = unit(sub(end, knuckle));
  if (bones.includes(null) || !reach) return null;
  const { limitsDeg } = ARM_POSE.hand;
  return {
    inward: palmward * dot(reach, frame.x),
    angles: {
      knuckle: clampDeg(Math.atan2(palmward * dot(bones[0], frame.x), dot(bones[0], frame.y)), limitsDeg.knuckle),
      spread: clampDeg(Math.asin(Math.max(-1, Math.min(1, dot(bones[0], frame.z)))), limitsDeg.spread),
      middle: clampDeg(angleBetween(bones[0], bones[1]), limitsDeg.middle),
      tip: clampDeg(angleBetween(bones[1], bones[2]), limitsDeg.tip),
    },
  };
}

function thumbOf(points, frame) {
  const [base, knuckle, mid, end] = ARM_POSE.hand.thumb.map((index) => points[index]);
  const bones = [unit(sub(knuckle, base)), unit(sub(mid, knuckle)), unit(sub(end, mid))];
  if (bones.includes(null)) return null;
  const { limitsDeg } = ARM_POSE.hand;
  return {
    aim: [dot(bones[0], frame.x), dot(bones[0], frame.y), dot(bones[0], frame.z)],
    middle: clampDeg(angleBetween(bones[0], bones[1]), limitsDeg.thumb),
    tip: clampDeg(angleBetween(bones[1], bones[2]), limitsDeg.thumb),
  };
}

function strain(frame, fingers, { fore, hinge, previous }) {
  const { twistDeg, bendDeg, backBend, steadiness } = ARM_POSE.hand.strain;
  const normal = across(frame.x, fore);
  const twist = normal ? Math.atan2(dot(cross(hinge, normal), fore), dot(hinge, normal)) : 0;
  const backward = Math.max(0, backBend - Math.min(...fingers.map((finger) => finger.inward)));
  const jump = previous ? angleBetween(previous.z, frame.z) / Math.PI : 0;
  return over(twist, twistDeg) + over(angleBetween(fore, frame.y), bendDeg) + backward + jump * steadiness;
}

function reading(points, arm) {
  const frame = frameOf(points);
  if (!frame) return null;
  const fingers = FINGERS.map((name) => fingerOf(points, ARM_POSE.hand.fingers[name], frame, arm.palmward));
  const thumb = thumbOf(points, frame);
  if (fingers.includes(null) || !thumb) return null;
  return {
    strain: strain(frame, fingers, arm),
    palm: { y: frame.y, z: frame.z, fingers: Object.fromEntries(FINGERS.map((name, index) => [name, fingers[index].angles])), thumb },
  };
}

export function palmOf(landmarks, arm) {
  const points = landmarks.map(toModel);
  const readings = [reading(points, arm), reading(points.map(mirrored), arm)].filter(Boolean);
  if (readings.length === 0) return null;
  const best = readings.reduce((kept, next) => (next.strain < kept.strain ? next : kept));
  return best.strain > ARM_POSE.hand.strain.most ? null : best.palm;
}
