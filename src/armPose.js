import { visible } from "./bodyMeasure.js";
import { ARM_POSE } from "./config.js";
import { follow } from "./filter.js";
import { palmOf } from "./palmPose.js";
import { across, cross, length, mix, sub, unit } from "./vec3.js";

const DEG = Math.PI / 180;
const FORWARD = Object.freeze([0, 0, 1]);
const UP = Object.freeze([0, 1, 0]);
const SIDES = Object.freeze(Object.keys(ARM_POSE.sides));
const FINGERS = Object.freeze(Object.keys(ARM_POSE.hand.fingers));
const NO_SIDE = Object.freeze({ trust: 0, unseenFor: 0, upper: null, fore: null, hinge: null, hand: null });
const NEITHER = Object.freeze(Object.fromEntries(SIDES.map((name) => [name, null])));

export const initialArms = Object.freeze(Object.fromEntries(SIDES.map((name) => [name, NO_SIDE])));
export const NOTHING_SEEN = Object.freeze({ limbs: NEITHER, palms: NEITHER });

// MediaPipe 的世界座標：x 往畫面右、y 往下、z 遠離鏡頭；人物模型：x 往人物左手邊、y 往上、z 往人物前方。
const toModel = ({ x, y, z }) => [x, -y, -z];

const share = (ratePerSecond, seconds) => Math.min(1, ratePerSecond * seconds);
const eased = (previous, next, by) => (previous ? unit(mix(previous, next, by)) ?? next : next);

function limbOf(seen, { shoulder, elbow, wrist }) {
  const joints = [shoulder, elbow, wrist];
  if (!joints.every((index) => visible(seen.points[index]))) return null;
  const [top, middle, end] = joints.map((index) => toModel(seen.world[index]));
  const [upper, fore] = [unit(sub(middle, top)), unit(sub(end, middle))];
  return upper && fore ? { upper, fore } : null;
}

function limbsIn(seen) {
  return Object.fromEntries(SIDES.map((name) => [name, limbOf(seen, ARM_POSE.sides[name])]));
}

export function seeBody(sight, seen, wanted) {
  if (!seen) return NOTHING_SEEN;
  return { limbs: limbsIn(seen), palms: Object.fromEntries(SIDES.map((name) => [name, wanted[name] ? sight.palms[name] : null])) };
}

export function seeHand(sight, arms, name, landmarks) {
  const arm = arms[name];
  const palm = landmarks && arm.fore ? palmOf(landmarks, { fore: arm.fore, hinge: arm.hinge, palmward: ARM_POSE.sides[name].palmward, previous: arm.hand }) : null;
  return { ...sight, palms: { ...sight.palms, [name]: palm } };
}

function hingeOf(upper, fore, previous) {
  const turn = cross(upper, fore);
  if (length(turn) >= Math.sin(ARM_POSE.hingeFromDeg * DEG)) return unit(turn);
  const kept = previous && across(previous, upper);
  return kept ?? across(cross(upper, FORWARD), upper) ?? across(cross(upper, UP), upper);
}

const easedAngles = (previous, next, by) =>
  Object.fromEntries(Object.keys(next).map((key) => [key, key === "aim" ? eased(previous?.aim, next.aim, by) : previous ? previous[key] + (next[key] - previous[key]) * by : next[key]]));

function trusted(previous, seenNow, seconds) {
  const unseenFor = seenNow ? 0 : previous.unseenFor + seconds;
  const held = !seenNow && unseenFor <= ARM_POSE.holdSeconds;
  return { unseenFor, trust: held ? previous.trust : follow(previous.trust, seenNow ? 1 : 0, ARM_POSE.trustPerSecond, seconds) };
}

function handAfter(previous, palm, seconds) {
  if (!previous && !palm) return null;
  const kept = trusted(previous ?? NO_SIDE, Boolean(palm), seconds);
  if (!palm) return { ...previous, ...kept };
  const by = previous ? share(ARM_POSE.hand.followPerSecond, seconds) : 1;
  const y = eased(previous?.y, palm.y, by);
  return {
    ...kept,
    y,
    z: across(eased(previous?.z, palm.z, by), y) ?? palm.z,
    fingers: Object.fromEntries(FINGERS.map((name) => [name, easedAngles(previous?.fingers[name], palm.fingers[name], by)])),
    thumb: easedAngles(previous?.thumb, palm.thumb, by),
  };
}

function sideAfter(previous, limb, palm, seconds) {
  const kept = trusted(previous, Boolean(limb), seconds);
  if (!limb) return { ...previous, ...kept, hand: handAfter(previous.hand, null, seconds) };
  const by = previous.upper ? share(ARM_POSE.followPerSecond, seconds) : 1;
  const upper = eased(previous.upper, limb.upper, by);
  const fore = eased(previous.fore, limb.fore, by);
  const turning = eased(previous.hinge, hingeOf(upper, fore, previous.hinge), by);
  return { ...kept, upper, fore, hinge: across(turning, upper) ?? turning, hand: handAfter(previous.hand, palm, seconds) };
}

export function followArms(state, { limbs, palms }, seconds) {
  return Object.fromEntries(SIDES.map((name) => [name, sideAfter(state[name], limbs[name], palms[name], seconds)]));
}
