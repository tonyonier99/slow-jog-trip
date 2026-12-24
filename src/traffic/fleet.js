import * as THREE from "three";
import { bikePiece, riderPiece, vehiclePiece } from "./fleetGeometry.js";
import { fleetMaterial, fleetShadow } from "./fleetMaterial.js";
import { createLights } from "./fleetLights.js";
import { BODIES, GLASS, LEVELS, MOTION, PAINTS, RIDERS } from "./lookConfig.js";
import { clamp } from "./routeMath.js";
import { blinkOn, turningOf } from "./blinker.js";

const STATE = 4;
const PLATES = 8;
const TURN = Math.PI * 2;
const wrapped = (angle) => angle - TURN * Math.round(angle / TURN);
const levelAt = (tiers, distance) => tiers.find(({ upTo }) => distance < upTo).level;

const levelled = (meshes, name) => [0, 1, 2].map((level) => meshes[`${name}_${level}`] ?? null);

const ridersOf = (slot) => slot * 2;
const vehicleOf = (slot) => slot * 2 + 1;
const personKind = ({ kind }) => (kind === "car" ? "driver" : "rider");

function piecesOf(look, meshes, tier, clear) {
  const wanted = (kind) => (level) => tier[kind].some((step) => step.level === level);
  const vehicle = levelled(meshes, look.model).map((geometry, level) => geometry && wanted(look.kind)(level) && (look.kind === "bike" ? bikePiece(geometry, look.model) : vehiclePiece(geometry, look.model, { boxed: look.boxed, clear: clear && level <= GLASS.level })));
  if (!look.rider) return { vehicle: vehicle.map((piece) => (piece ? [piece] : null)), rider: null };
  const frames = look.kind === "bike" ? RIDERS.frames : 0;
  const poses = (level) => {
    if (!wanted(personKind(look))(level)) return null;
    const single = meshes[`${look.rider}_${level}`];
    if (single) return [riderPiece(single)];
    const list = Array.from({ length: frames }, (_, step) => meshes[`${look.rider}_${level}_${step}`]).filter(Boolean);
    return list.length > 0 ? list.map(riderPiece) : null;
  };
  return { vehicle: vehicle.map((piece) => (piece ? [piece] : null)), rider: [0, 1, 2].map(poses) };
}

const filled = (levels) => levels.map((level, index) => level ?? levels.slice(index).find(Boolean) ?? levels.findLast(Boolean));

function sizes(pieces) {
  return pieces.reduce((sum, piece) => ({ points: sum.points + piece.getAttribute("position").count, corners: sum.corners + piece.index.count }), { points: 0, corners: 0 });
}

const keyOf = ({ model, boxed }) => `${model}|${Boolean(boxed)}`;

function batchFor(looks, meshes, material, { tier, clear }) {
  const parts = new Map();
  looks.forEach((look) => {
    const made = piecesOf(look, meshes, tier, clear);
    if (!parts.has(keyOf(look))) parts.set(keyOf(look), made.vehicle);
    if (look.rider && !parts.has(look.rider)) parts.set(look.rider, made.rider);
  });
  const all = [...parts.values()].flat(2).filter(Boolean);
  const { points, corners } = sizes(all);
  const mesh = Object.assign(new THREE.BatchedMesh(looks.length * 2, points, corners, material), { frustumCulled: false, sortObjects: false, renderOrder: clear ? -1 : 0 });
  const ids = new Map([...parts].map(([key, levels]) => [key, filled(levels.map((frames) => frames && frames.map((piece) => mesh.addGeometry(piece))))]));
  all.forEach((piece) => piece.dispose());
  return { mesh, ids };
}

function stateTexture(count) {
  const texture = new THREE.DataTexture(new Float32Array(count * STATE), count, 1, THREE.RGBAFormat, THREE.FloatType);
  texture.needsUpdate = true;
  return texture;
}

const eased = (from, to, rate, dt) => from + (to - from) * Math.min(1, rate * dt);

function carried(car, body, before, heightAt, dt) {
  const [rear, front] = body.wheels.map(({ x }) => heightAt(car.x + car.dx * x, car.z + car.dz * x));
  const yaw = Math.atan2(car.dz, car.dx);
  if (!before) return { front, rear, yaw, steer: 0, lean: 0 };
  const rate = dt > 0 ? wrapped(yaw - before.yaw) / dt : 0;
  const base = body.wheels[1].x - body.wheels[0].x;
  const steer = Math.abs(car.v) > 0.3 ? clamp(Math.atan2(base * rate, Math.abs(car.v)), -MOTION.steerMost, MOTION.steerMost) : before.steer;
  const lean = car.kind === "car" ? 0 : clamp(Math.atan2(car.v * rate, MOTION.gravity), -MOTION.leanMost, MOTION.leanMost);
  return {
    front: eased(before.front, front, MOTION.liftEase, dt), rear: eased(before.rear, rear, MOTION.liftEase, dt), yaw,
    steer: eased(before.steer, steer, MOTION.steerEase, dt), lean: eased(before.lean, lean, MOTION.leanEase, dt),
  };
}

function matrixOf(car, body, ride, target) {
  const [rear, front] = body.wheels;
  const pitch = Math.atan2(ride.front - ride.rear, front.x - rear.x);
  const middle = ride.rear + (ride.front - ride.rear) * (-rear.x / (front.x - rear.x));
  target.rotation.set(ride.lean, -ride.yaw, pitch, "YZX");
  target.position.set(car.x, middle, car.z);
  target.updateMatrix();
  return { y: middle, pitch: Math.tan(pitch) };
}

function enrol(looks, mesh, ids, stateMap) {
  Object.assign(mesh, { name: "traffic", customDepthMaterial: fleetShadow() });
  const tint = new THREE.Color();
  looks.forEach((look, slot) => {
    const rider = mesh.addInstance(look.rider ? ids.get(look.rider)[1][0] : ids.get(keyOf(look))[1][0]);
    const vehicle = mesh.addInstance(ids.get(keyOf(look))[1][0]);
    mesh.setColorAt(vehicle, tint.set(look.paint));
    mesh.setColorAt(rider, tint.set(0xffffff));
    mesh.setVisibleAt(vehicle, false).setVisibleAt(rider, false);
    stateMap.image.data[vehicleOf(slot) * STATE + 3] = (slot * 5 + 3) % PLATES;
  });
}

export function createFleet({ looks, meshes, maps, tier, clear }) {
  const stateMap = stateTexture(looks.length * 2);
  const { mesh, ids } = batchFor(looks, meshes, fleetMaterial({ ...maps, stateMap }, clear), { tier, clear });
  enrol(looks, mesh, ids, stateMap);
  const lights = createLights(looks.length);
  const spot = new THREE.Object3D();
  let rides = new Map();

  function place(car, ride, { eye, now }) {
    const look = looks[car.slot];
    const body = BODIES[look.model];
    const at = { x: car.x, z: car.z, ...matrixOf(car, body, ride, spot) };
    const far = Math.hypot(car.x - eye.x, car.z - eye.z);
    const [vehicle, rider] = [vehicleOf(car.slot), ridersOf(car.slot)];
    const step = Math.floor((((car.roll / MOTION.perTurn) % 1) + 1) % 1 * RIDERS.frames);
    mesh.setGeometryIdAt(vehicle, ids.get(keyOf(look))[levelAt(tier[look.kind], far)][0]).setMatrixAt(vehicle, spot.matrix).setVisibleAt(vehicle, true);
    const near = look.rider ? levelAt(tier[personKind(look)], far) : null;
    mesh.setVisibleAt(rider, near !== null);
    if (near !== null) {
      const poses = ids.get(look.rider)[near];
      mesh.setGeometryIdAt(rider, poses[step % poses.length]).setMatrixAt(rider, spot.matrix);
    }
    const crank = body.crank ? Math.PI - body.crank.rest - (TURN * step) / RIDERS.frames : 0;
    stateMap.image.data.set([car.roll, -ride.steer, crank], vehicle * STATE);
    return { body, at, dir: [car.dx, car.dz], kind: look.kind, braking: car.slowing, blink: blinkOn(now, car.id) ? turningOf(car) : 0 };
  }

  return Object.freeze({
    parts: [mesh, lights.mesh],
    show(cars, { dt, eye, now, dark, heightAt }) {
      const used = new Set(cars.map(({ slot }) => slot));
      looks.forEach((_, slot) => { if (!used.has(slot)) mesh.setVisibleAt(vehicleOf(slot), false).setVisibleAt(ridersOf(slot), false); });
      rides = new Map(cars.map((car) => [car.id, carried(car, BODIES[looks[car.slot].model], rides.get(car.id), heightAt, dt)]));
      lights.show(cars.map((car) => place(car, rides.get(car.id), { eye, now })), dark);
      stateMap.needsUpdate = true;
    },
  });
}

export const tierFor = (quality) => LEVELS[quality];
export const paintFor = (kind, model, index) => {
  const list = PAINTS[model] ?? PAINTS[kind];
  return list[index % list.length];
};
