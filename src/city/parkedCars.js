import * as THREE from "three";
import { CARS, CITY } from "./cityConfig.js";
import { yawOf } from "./furniturePlacement.js";
import { part, placeInstances, PROP_FAR_RANGE } from "./instances.js";
import { stallCars } from "./lotStalls.js";
import { hash } from "./planMath.js";
import { offsetPieces, profileOf } from "./roadProfile.js";
import { withCarModel } from "./vehicleChoice.js";
import { placeVehicles } from "./vehicleKit.js";
import { VEHICLES } from "./vehicleConfig.js";
import { groundAt } from "./groundHeight.js";

const mat = (color, roughness, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });

function carAt(piece, index, side) {
  const salt = index * 53 + piece.order;
  const reverse = side < 0 ? Math.PI : 0;
  const car = { x: piece.mid[0], z: piece.mid[1], yaw: yawOf(piece.dir) + reverse, tint: CARS.tints[Math.floor(hash(salt, 61) * CARS.tints.length)], model: hash(salt, 62) < CARS.vanShare ? "van" : "sedan", salt };
  return CITY.vehicles ? withCarModel(car, salt) : car;
}

function alongRoad(road, index, probe) {
  const profile = profileOf(road);
  if (!profile?.drivable || !CARS.classes.includes(road.class) || profile.carriage < CARS.minCarriage) return [];
  const side = index % 2 === 0 ? 1 : -1;
  const [first, last] = [road.line[0], road.line[road.line.length - 1]];
  const clearOfEnds = ([x, z]) => Math.hypot(x - first[0], z - first[1]) > CARS.cornerGap && Math.hypot(x - last[0], z - last[1]) > CARS.cornerGap;
  return offsetPieces(road.line, side * (profile.carriage / 2 - CARS.width / 2 - CARS.kerbGap), CARS.slot)
    .filter((piece) => clearOfEnds(piece.mid))
    .map((piece) => carAt(piece, index, side))
    .filter(({ x, z, salt }) => hash(salt, 60) < CITY.parkedCars && !probe.inBuilding(x, z) && !probe.inWater(x, z) && !probe.inCarriageway(x, z, index))
    .filter((car) => bumpers(car).every((bumper) => probe.offFootway(bumper.x, bumper.z, bumper.radius + CITY.bodyRadius)[0] === bumper.x));
}

export function bumpers({ x, z, yaw, length = CARS.length, width = CARS.width }) {
  const reach = length / 2 - width / 2;
  return [-1, 1].map((end) => ({ x: x + Math.cos(yaw) * end * reach, z: z - Math.sin(yaw) * end * reach, radius: width / 2 }));
}

export function placeCars(plan, probe) {
  const street = CITY.parkedCars > 0 ? plan.roads.flatMap((road, index) => alongRoad(road, index, probe)) : [];
  const cars = CITY.lotStalls ? [...street, ...stallCars(CITY.lotStalls)] : street;
  return { cars, obstacles: cars.flatMap(bumpers) };
}

function shell(profile, width, bevel) {
  const shape = new THREE.Shape(profile.map(([x, y]) => new THREE.Vector2(x, y)));
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: width - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 4 });
  return geometry.translate(0, 0, -(width - bevel * 2) / 2);
}

function wheels(axles) {
  const tyre = mat(CARS.look.tyre, 0.9);
  const hub = mat(CARS.look.hub, 0.4, 0.7);
  return axles.flatMap((x) => [-1, 1].flatMap((side) => [
    part(new THREE.CylinderGeometry(CARS.wheel, CARS.wheel, 0.2, 16).rotateX(Math.PI / 2), tyre, [x, CARS.wheel, side * (CARS.width / 2 - 0.12)]),
    part(new THREE.CylinderGeometry(CARS.wheel * 0.58, CARS.wheel * 0.58, 0.21, 10).rotateX(Math.PI / 2), hub, [x, CARS.wheel, side * (CARS.width / 2 - 0.115)]),
  ]));
}

function carParts(model) {
  const spec = CARS.models[model];
  const paint = mat(0xffffff, 0.35, 0.5);
  const glass = mat(CARS.look.glass, 0.18, 0.15);
  const front = spec.body[spec.body.length - 2][0];
  const lights = [-1, 1].flatMap((side) => [
    part(new THREE.BoxGeometry(0.06, 0.14, 0.32), mat(CARS.look.headlight, 0.2), [front - 0.02, spec.lampHeight, side * (CARS.width / 2 - 0.28)]),
    part(new THREE.BoxGeometry(0.06, 0.14, 0.3), mat(CARS.look.taillight, 0.4), [spec.body[0][0] + 0.02, spec.lampHeight, side * (CARS.width / 2 - 0.27)]),
  ]);
  return [
    part(shell(spec.body, CARS.width, 0.08), paint, [0, 0, 0], true),
    part(shell(spec.cabin, CARS.width - 0.1, 0.06), glass, [0, 0, 0]),
    part(shell(spec.roof, CARS.width - 0.16, 0.05), paint, [0, 0, 0], true),
    part(new THREE.BoxGeometry(CARS.length * 0.82, 0.16, CARS.width - 0.2), mat(CARS.look.tyre, 0.9), [0, 0.24, 0]),
    ...wheels(spec.axles),
    ...lights,
  ];
}

// CITY.carTilt：停在坡上的車順著地面前後、左右傾（車頭朝模型 +X）；沒設定照舊平放（見 docs/技術規範.md 第 9 節第 96 條）。
function tilted(car) {
  const { length, width } = VEHICLES.cars[car.model] ?? { length: CARS.length, width: CARS.width };
  const [ax, az] = [Math.cos(car.yaw), -Math.sin(car.yaw)];
  const [sx, sz] = [Math.sin(car.yaw), Math.cos(car.yaw)];
  const rise = (dx, dz, reach) => groundAt(car.x + dx * reach, car.z + dz * reach) - groundAt(car.x - dx * reach, car.z - dz * reach);
  // CITY.carTilt.most：前後、左右傾最多幾弧度（車邊緊貼擋土牆時取到牆上高度會整台翻起來）：見 docs/技術規範.md 第 9 節第 144 條。
  const most = CITY.carTilt.most;
  const limit = (angle) => Math.max(-most, Math.min(most, angle));
  return { ...car, pitch: limit(Math.atan2(rise(ax, az, length / 2), length)), roll: limit(Math.atan2(-rise(sx, sz, width / 2), width)) };
}

export function buildCars(cars, textures = null) {
  if (CITY.vehicles && textures) return placeVehicles(CITY.carTilt ? cars.map(tilted) : cars, textures, "car", { range: PROP_FAR_RANGE });
  const group = new THREE.Group();
  Object.keys(CARS.models).forEach((model) => group.add(placeInstances(carParts(model), cars.filter((car) => car.model === model), { castShadow: true, range: PROP_FAR_RANGE })));
  return group;
}
