import * as THREE from "three";
import { CITY, CLUTTER, INSTANCES } from "./cityConfig.js";
import { createFoliageMaterial, leafBlob } from "./foliage.js";
import { part, placeInstances } from "./instances.js";
import { withScooterModel } from "./vehicleChoice.js";
import { placeVehicles } from "./vehicleKit.js";

const mat = (color, roughness = 0.6, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const LOOK = CLUTTER.look;
const rubber = mat(LOOK.rubber, 0.9);
const steel = mat(LOOK.steel, 0.4, 0.7);
const paint = () => mat(0xffffff, 0.5, 0.2);
const wheel = (radius, x) => part(new THREE.TorusGeometry(radius, radius * 0.09, 6, 16), rubber, [x, radius, 0]);
const bar = (length, thick, angle, material, at) => part(new THREE.BoxGeometry(length, thick, thick).rotateZ(angle), material, at, material !== steel && material !== rubber);

function bicycle() {
  const frame = paint();
  return [
    wheel(0.33, -0.52), wheel(0.33, 0.52),
    bar(0.62, 0.035, 0.1, frame, [-0.05, 0.78, 0]), bar(0.66, 0.035, -0.85, frame, [0.12, 0.55, 0]), bar(0.6, 0.035, 1.05, frame, [-0.33, 0.56, 0]),
    bar(0.5, 0.03, 1.25, steel, [0.44, 0.62, 0]),
    part(new THREE.BoxGeometry(0.24, 0.05, 0.12), rubber, [-0.3, 0.9, 0]),
    part(new THREE.BoxGeometry(0.04, 0.04, 0.5), steel, [0.36, 0.98, 0]),
    part(new THREE.BoxGeometry(0.3, 0.2, 0.28), steel, [0.52, 0.78, 0]),
  ];
}

function scooter() {
  const body = paint();
  return [
    wheel(0.22, -0.6), wheel(0.22, 0.6),
    part(new THREE.BoxGeometry(0.75, 0.3, 0.32), body, [-0.3, 0.5, 0], true),
    part(new THREE.BoxGeometry(0.5, 0.1, 0.3), body, [0.18, 0.3, 0], true),
    part(new THREE.BoxGeometry(0.14, 0.62, 0.34).rotateZ(-0.28), body, [0.52, 0.6, 0], true),
    part(new THREE.BoxGeometry(0.62, 0.09, 0.3), rubber, [-0.3, 0.7, 0]),
    part(new THREE.BoxGeometry(0.05, 0.05, 0.6), rubber, [0.6, 0.98, 0]),
    part(new THREE.BoxGeometry(0.06, 0.14, 0.16), mat(LOOK.lamp, 0.3), [0.66, 0.82, 0]),
    part(new THREE.BoxGeometry(0.28, 0.26, 0.3), rubber, [-0.72, 0.84, 0]),
  ];
}

function moto() {
  const body = paint();
  const M = CLUTTER.moto;
  const tail = new THREE.CapsuleGeometry(M.tail[1], M.tail[0], 2, 8).rotateZ(Math.PI / 2).scale(1, 1, M.tail[2]);
  const motoWheel = (x) => part(new THREE.TorusGeometry(M.wheel, M.wheel * 0.3, 4, 10), rubber, [x, M.wheel, 0]);
  return [
    motoWheel(-M.base / 2), motoWheel(M.base / 2),
    part(tail, body, [-0.3, 0.6, 0], true),
    part(new THREE.CapsuleGeometry(0.05, 0.6, 2, 6).rotateZ(Math.PI / 2).scale(1, 1, 2.6), rubber, [-0.28, 0.83, 0]),
    part(new THREE.BoxGeometry(0.46, 0.08, 0.3), rubber, [0.14, 0.3, 0]),
    part(new THREE.BoxGeometry(0.1, 0.6, 0.34).rotateZ(-0.3), body, [0.47, 0.58, 0], true),
    part(new THREE.BoxGeometry(0.22, 0.18, 0.28), body, [0.6, 0.98, 0], true),
    part(new THREE.CylinderGeometry(0.018, 0.018, 0.68, 6).rotateX(Math.PI / 2), steel, [0.58, 1.06, 0]),
    part(new THREE.BoxGeometry(0.3, 0.07, 0.15), body, [0.66, 0.46, 0], true),
    part(new THREE.BoxGeometry(0.05, 0.06, 0.18), mat(M.tailLight, 0.4), [-0.82, 0.66, 0]),
    part(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 6).rotateZ(0.25), steel, [-0.62, 0.36, 0.14]),
  ];
}

function planter() {
  const leaves = createFoliageMaterial();
  return [
    part(new THREE.CylinderGeometry(0.26, 0.2, 0.4, 10), mat(LOOK.pot, 0.9), [0, 0.2, 0]),
    part(leafBlob(0.36), leaves, [0, 0.68, 0], true),
    part(leafBlob(0.24), leaves, [0.14, 0.98, 0.08], true),
  ];
}

function standSign() {
  const board = mat(LOOK.board, 0.7);
  return [
    part(new THREE.BoxGeometry(0.55, 0.95, 0.03).rotateX(0.2), board, [0, 0.47, 0.1]),
    part(new THREE.BoxGeometry(0.55, 0.95, 0.03).rotateX(-0.2), board, [0, 0.47, -0.1]),
    part(new THREE.BoxGeometry(0.45, 0.55, 0.01).rotateX(0.2), paint(), [0, 0.55, 0.125], true),
    part(new THREE.BoxGeometry(0.45, 0.55, 0.01).rotateX(-0.2), paint(), [0, 0.55, -0.125], true),
  ];
}

function cone() {
  return [
    part(new THREE.BoxGeometry(0.36, 0.03, 0.36), mat(LOOK.cone, 0.7), [0, 0.015, 0]),
    part(new THREE.CylinderGeometry(0.03, 0.15, 0.68, 10), mat(LOOK.cone, 0.7), [0, 0.37, 0]),
    part(new THREE.CylinderGeometry(0.075, 0.1, 0.12, 10), mat(0xf2f2f2, 0.5), [0, 0.42, 0]),
  ];
}

function cafe() {
  const seat = paint();
  const chair = (x) => [
    part(new THREE.BoxGeometry(0.4, 0.04, 0.4), seat, [x, 0.45, 0], true),
    part(new THREE.BoxGeometry(0.04, 0.42, 0.4), seat, [x + Math.sign(x) * 0.18, 0.68, 0], true),
    part(new THREE.CylinderGeometry(0.02, 0.02, 0.45, 6), steel, [x, 0.225, 0]),
  ];
  return [
    part(new THREE.CylinderGeometry(0.36, 0.36, 0.03, 16), mat(LOOK.table, 0.4), [0, 0.73, 0]),
    part(new THREE.CylinderGeometry(0.03, 0.03, 0.72, 8), steel, [0, 0.36, 0]),
    part(new THREE.CylinderGeometry(0.2, 0.22, 0.03, 12), steel, [0, 0.015, 0]),
    ...chair(-0.62), ...chair(0.62),
  ];
}

const MODELS = Object.freeze({ bicycle, scooter, moto, planter, standSign, cone, cafe });

export const clutterParts = (kind) => MODELS[kind]();

const TWO_WHEELERS = Object.freeze(["scooter", "moto"]);

export function buildClutter(byKind, loaded, textures = null) {
  const group = new THREE.Group();
  const kit = CITY.vehicles && textures !== null;
  if (kit) group.add(placeVehicles(TWO_WHEELERS.flatMap((kind) => byKind[kind] ?? []).map(withScooterModel), textures, "scooter", { range: INSTANCES.clutterRange, shadowReach: INSTANCES.smallShadowReach }));
  const usable = Object.keys(byKind).filter((kind) => (loaded[kind] || Object.hasOwn(MODELS, kind)) && !(kit && TWO_WHEELERS.includes(kind)));
  usable.forEach((kind) => {
    const placed = placeInstances(loaded[kind] ?? MODELS[kind](), byKind[kind], { castShadow: true, range: INSTANCES.clutterRange, shadowReach: INSTANCES.smallShadowReach });
    placed.userData.settles = true;
    group.add(placed);
  });
  return group;
}
