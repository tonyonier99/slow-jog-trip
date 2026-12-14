import * as THREE from "three";

const DEG = Math.PI / 180;
const FINGERS = Object.freeze(["index", "middle", "ring", "pinky"]);
const SIDES = Object.freeze(["left", "right"]);
const FULL = Object.freeze({ knuckle: 80, middle: 95, tip: 60, thumbMiddle: 35, thumbTip: 60 });

const unit = (list) => new THREE.Vector3(...list).normalize();

function curled(amount, thumbAim) {
  const finger = { knuckle: FULL.knuckle * amount * DEG, spread: 0, middle: FULL.middle * amount * DEG, tip: FULL.tip * amount * DEG };
  return {
    fingers: Object.fromEntries(FINGERS.map((name) => [name, finger])),
    thumb: { aim: thumbAim, middle: FULL.thumbMiddle * amount * DEG, tip: FULL.thumbTip * amount * DEG },
  };
}

function heldSide(spec, thumbAim, amount) {
  const [upper, fore] = [unit(spec.upper), unit(spec.fore)];
  const hinge = spec.hinge ? unit(spec.hinge) : upper.clone().cross(fore).normalize();
  const y = unit(spec.palm.y);
  const z = unit(spec.palm.z).projectOnPlane(y).normalize();
  const hand = { trust: 1, y: y.toArray(), z: z.toArray(), ...curled(amount, thumbAim) };
  return { trust: 1, upper: upper.toArray(), fore: fore.toArray(), hinge: hinge.toArray(), hand };
}

export function armsFromSpec(spec, amount, rig) {
  return Object.fromEntries(SIDES.map((side) => [side, heldSide(spec[side], rig.thumbAim(side), amount)]));
}
