import * as THREE from "three";
import { CARS, INSTANCES } from "../city/cityConfig.js";
import { part, placeInstances } from "../city/instances.js";
import { LOT_CAR_LOOK } from "./surroundConfig.js";

const mat = (color, roughness, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });

function shell(profile, width, bevel) {
  const shape = new THREE.Shape(profile.map(([x, y]) => new THREE.Vector2(x, y)));
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: width - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 4 });
  return geometry.translate(0, 0, -(width - bevel * 2) / 2);
}

function wheels(axles) {
  const tyre = mat(CARS.look.tyre, 0.9);
  const hub = mat(LOT_CAR_LOOK.hub, 0.5, 0.4);
  return axles.flatMap((x) => [-1, 1].flatMap((side) => [
    part(new THREE.CylinderGeometry(CARS.wheel, CARS.wheel, 0.2, 14).rotateX(Math.PI / 2), tyre, [x, CARS.wheel, side * (CARS.width / 2 - 0.12)]),
    part(new THREE.CylinderGeometry(CARS.wheel * 0.58, CARS.wheel * 0.58, 0.21, 10).rotateX(Math.PI / 2), hub, [x, CARS.wheel, side * (CARS.width / 2 - 0.115)]),
  ]));
}

function carParts(model) {
  const spec = CARS.models[model];
  const { paint, glass, trim } = LOT_CAR_LOOK;
  const body = mat(0xffffff, paint.roughness, paint.metalness);
  const front = spec.body[spec.body.length - 2][0];
  const [back] = spec.body[0];
  const lamp = (x, color, z) => part(new THREE.BoxGeometry(0.06, 0.14, 0.32), mat(color, 0.3), [x, spec.lampHeight, z]);
  return [
    part(shell(spec.body, CARS.width, 0.08), body, [0, 0, 0], true),
    part(shell(spec.cabin, CARS.width - 0.1, 0.06), mat(glass, 0.12, 0.3), [0, 0, 0]),
    part(shell(spec.roof, CARS.width - 0.16, 0.05), body, [0, 0, 0], true),
    part(new THREE.BoxGeometry(CARS.length * 0.82, 0.16, CARS.width - 0.2), mat(CARS.look.tyre, 0.9), [0, 0.24, 0]),
    part(new THREE.BoxGeometry(0.12, 0.2, CARS.width - 0.1), mat(trim, 0.7), [front + 0.02, 0.38, 0]),
    part(new THREE.BoxGeometry(0.12, 0.2, CARS.width - 0.1), mat(trim, 0.7), [back - 0.02, 0.38, 0]),
    ...wheels(spec.axles),
    ...[-1, 1].flatMap((side) => [lamp(front - 0.02, CARS.look.headlight, side * (CARS.width / 2 - 0.28)), lamp(back + 0.02, CARS.look.taillight, side * (CARS.width / 2 - 0.27))]),
  ];
}

export function buildLotCars(cars) {
  const group = new THREE.Group();
  Object.keys(CARS.models).forEach((model) => group.add(placeInstances(carParts(model), cars.filter((car) => car.model === model), { castShadow: true, range: INSTANCES.farRange })));
  return group;
}
