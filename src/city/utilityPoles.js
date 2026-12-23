import * as THREE from "three";
import { POLES } from "./cityConfig.js";
import { part, placeInstances } from "./instances.js";

function poleParts() {
  const concrete = new THREE.MeshStandardMaterial({ color: POLES.color, roughness: 0.9 });
  const dark = new THREE.MeshStandardMaterial({ color: POLES.wireColor, roughness: 0.6, metalness: 0.3 });
  const top = POLES.height - POLES.armDrop;
  return [
    part(new THREE.CylinderGeometry(POLES.radius * 0.7, POLES.radius, POLES.height, 10), concrete, [0, POLES.height / 2, 0]),
    part(new THREE.BoxGeometry(0.09, 0.09, POLES.arm), dark, [0, top, 0]),
    part(new THREE.BoxGeometry(0.07, 0.07, POLES.arm * 0.6), dark, [0, top - 2, 0]),
  ];
}

function transformerParts() {
  const steel = new THREE.MeshStandardMaterial({ color: 0x9a9da0, roughness: 0.5, metalness: 0.5 });
  return [part(new THREE.CylinderGeometry(0.32, 0.32, 0.9, 12), steel, [0.42, POLES.height - 3.4, 0]), part(new THREE.BoxGeometry(0.5, 0.06, 0.5), steel, [0.3, POLES.height - 3.9, 0])];
}

function armPoint(pole, [across, height]) {
  return [pole.x + Math.sin(pole.yaw) * across, height, pole.z + Math.cos(pole.yaw) * across];
}

function pushWire(positions, from, to) {
  const half = POLES.wireWidth / 2;
  for (let step = 0; step < POLES.steps; step += 1) {
    const [t0, t1] = [step / POLES.steps, (step + 1) / POLES.steps];
    const at = (t) => [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t - POLES.sag * 4 * t * (1 - t), from[2] + (to[2] - from[2]) * t];
    const [p, q] = [at(t0), at(t1)];
    positions.push(p[0], p[1] - half, p[2], q[0], q[1] - half, q[2], q[0], q[1] + half, q[2], p[0], p[1] - half, p[2], q[0], q[1] + half, q[2], p[0], p[1] + half, p[2]);
  }
}

function wireMesh(wires) {
  const positions = [];
  wires.forEach(([from, to]) => (from.slots ?? POLES.wires).forEach((slot) => pushWire(positions, armPoint(from, slot), armPoint(to, slot))));
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  return new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color: POLES.wireColor, side: THREE.DoubleSide }));
}

export function buildPoles(poles, wires) {
  const group = new THREE.Group();
  if (poles.length === 0) return group;
  group.add(placeInstances(poleParts(), poles, { castShadow: true }), placeInstances(transformerParts(), poles.filter((pole) => pole.transformer)), wireMesh(wires));
  return group;
}
