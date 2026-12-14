import * as THREE from "three";
import { ARM_POSE, PEOPLE } from "../config.js";

const SIDES = Object.freeze(Object.keys(ARM_POSE.sides));
const AXIS = Object.freeze({ x: new THREE.Vector3(1, 0, 0), y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1) });
const vector = (list) => new THREE.Vector3(...list);
const turned = (axis, radians) => new THREE.Quaternion().setFromAxisAngle(axis, radians);

function facing(x, y) {
  const across = x.clone().projectOnPlane(y).normalize();
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(across, y, across.clone().cross(y)));
}

function chainOf(model, side) {
  const { suffix, segments, fingers, thumb, shoulder, upper, fore, hand } = PEOPLE.arm;
  const bone = (name) => {
    const found = model.getObjectByName(THREE.PropertyBinding.sanitizeNodeName(`${name}${suffix[side]}`));
    if (!found) throw new Error(`人物骨架裡找不到 ${name}${suffix[side]}`);
    return found;
  };
  const digit = (stem) => segments.map((segment) => bone(`${stem}${segment}`)).map((joint) => ({ joint, rest: joint.quaternion.clone() }));
  const thumbJoints = digit(thumb);
  return {
    sign: ARM_POSE.sides[side].palmward,
    parent: bone(shoulder),
    upper: bone(upper),
    fore: bone(fore),
    hand: bone(hand),
    fingers: Object.fromEntries(Object.entries(fingers).map(([name, stem]) => [name, digit(stem)])),
    thumb: thumbJoints,
    thumbRestAim: thumbJoints[1].joint.position.clone().applyQuaternion(thumbJoints[0].rest).normalize(),
  };
}

function twistAbout(turn, share) {
  return turned(AXIS.y, 2 * Math.atan2(turn.y, turn.w) * share);
}

function curl(chain, target, weight) {
  Object.entries(chain.fingers).forEach(([name, joints]) => {
    const angles = target.fingers[name];
    const bends = [turned(AXIS.z, chain.sign * angles.spread).multiply(turned(AXIS.x, angles.knuckle)), turned(AXIS.x, angles.middle), turned(AXIS.x, angles.tip)];
    joints.forEach(({ joint, rest }, index) => joint.quaternion.slerp(rest.clone().multiply(bends[index]), weight));
  });
  const [base, middle, tip] = chain.thumb;
  base.joint.quaternion.slerp(new THREE.Quaternion().setFromUnitVectors(chain.thumbRestAim, vector(target.thumb.aim)).multiply(base.rest), weight);
  middle.joint.quaternion.slerp(middle.rest.clone().multiply(turned(AXIS.x, target.thumb.middle)), weight);
  tip.joint.quaternion.slerp(tip.rest.clone().multiply(turned(AXIS.x, target.thumb.tip)), weight);
}

function poseArm(chain, target, intoModel) {
  if (target.trust <= 0 || !target.upper) return;
  const parent = intoModel.clone().multiply(chain.parent.getWorldQuaternion(new THREE.Quaternion()));
  const hinge = vector(target.hinge);
  const upper = facing(hinge, vector(target.upper));
  const straightFore = facing(hinge, vector(target.fore));
  const held = target.hand && target.hand.trust > 0 ? target.hand : null;
  const palm = held ? facing(vector(held.y).cross(vector(held.z)), vector(held.y)) : null;
  const twist = palm ? twistAbout(straightFore.clone().invert().multiply(palm), PEOPLE.arm.forearmTwistShare * held.trust) : new THREE.Quaternion();
  const fore = straightFore.clone().multiply(twist);
  chain.upper.quaternion.slerp(parent.invert().multiply(upper), target.trust);
  chain.fore.quaternion.slerp(upper.clone().invert().multiply(fore), target.trust);
  if (!palm) return;
  chain.hand.quaternion.slerp(fore.clone().invert().multiply(palm), target.trust * held.trust);
  curl(chain, held, target.trust * held.trust);
}

export function createArmRig(model) {
  const chains = Object.fromEntries(SIDES.map((side) => [side, chainOf(model, side)]));
  return {
    thumbAim: (side) => chains[side].thumbRestAim.toArray(),
    handAt: (side) => chains[side].hand.getWorldPosition(new THREE.Vector3()),
    pose(arms) {
      const intoModel = model.getWorldQuaternion(new THREE.Quaternion()).invert();
      SIDES.forEach((side) => poseArm(chains[side], arms[side], intoModel));
    },
  };
}
