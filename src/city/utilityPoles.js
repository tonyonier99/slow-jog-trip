import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { POLES, RICH_POLE } from "./cityConfig.js";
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

const matt = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.9 });

function richParts() {
  const { arms, insulator, box, bands, looks } = RICH_POLE;
  const paint = Object.fromEntries(Object.entries(looks).map(([key, color]) => [key, matt(color)]));
  const crossarms = arms.flatMap(({ y, long }) => [-0.13, 0.13].map((x) => part(new THREE.BoxGeometry(0.07, 0.09, long), paint.steel, [x, y, 0])));
  const pins = arms.flatMap(({ y, pins: spots }) => spots.map((z) => part(new THREE.CylinderGeometry(insulator.top, insulator.radius, insulator.height, 7), paint.pin, [0, y + 0.05 + insulator.height / 2, z])));
  const stripes = Array.from({ length: bands.count }, (_, index) => part(new THREE.CylinderGeometry(POLES.radius + 0.012, POLES.radius + 0.012, bands.height, 10, 1, true), index % 2 ? paint.black : paint.yellow, [0, bands.from + bands.height * (index + 0.5), 0]));
  const stem = poleParts().map((piece) => ({ ...piece, material: matt(piece.material.color) }));
  return [...stem, ...crossarms, ...pins, ...stripes, part(new THREE.BoxGeometry(...box.size), paint.steel, box.at)];
}

function dyed({ geometry, material }) {
  const count = geometry.getAttribute("position").count;
  const tone = material.color.toArray();
  return geometry.clone().setAttribute("color", new THREE.Float32BufferAttribute(Array.from({ length: count }, () => tone).flat(), 3));
}

function richMesh(poles) {
  const plain = mergeGeometries(richParts().map(dyed));
  const loaded = mergeGeometries([plain, ...transformerParts().map(dyed)]);
  const placed = poles.map(({ x, z, yaw = 0, transformer }) => (transformer ? loaded : plain).clone().applyMatrix4(new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z)));
  const mesh = new THREE.Mesh(mergeGeometries(placed), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }));
  mesh.castShadow = true;
  return mesh;
}

function armPoint(pole, [across, height]) {
  return [pole.x + Math.sin(pole.yaw) * across, height, pole.z + Math.cos(pole.yaw) * across];
}

function pushWire(positions, from, to, { sag = POLES.sag, width = POLES.wireWidth }) {
  const half = width / 2;
  for (let step = 0; step < POLES.steps; step += 1) {
    const [t0, t1] = [step / POLES.steps, (step + 1) / POLES.steps];
    const at = (t) => [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t - sag * 4 * t * (1 - t), from[2] + (to[2] - from[2]) * t];
    const [p, q] = [at(t0), at(t1)];
    positions.push(p[0], p[1] - half, p[2], q[0], q[1] - half, q[2], q[0], q[1] + half, q[2], p[0], p[1] - half, p[2], q[0], q[1] + half, q[2], p[0], p[1] + half, p[2]);
  }
}

function wireMesh(wires) {
  const positions = [];
  wires.forEach(([from, to]) => (from.slots ?? POLES.wires).forEach((slot) => pushWire(positions, armPoint(from, slot), armPoint(to, slot), { sag: from.sag && from.sag * (slot[3] ?? 1), width: slot[2] })));
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  return new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color: POLES.wireColor, side: THREE.DoubleSide }));
}

export function buildPoles(poles, wires) {
  const group = new THREE.Group();
  if (poles.length === 0) return group;
  const [plain, rich] = [poles.filter((pole) => !pole.rich), poles.filter((pole) => pole.rich)];
  group.add(placeInstances(poleParts(), plain, { castShadow: true }), placeInstances(transformerParts(), plain.filter((pole) => pole.transformer)), wireMesh(wires));
  if (rich.length > 0) group.add(richMesh(rich));
  return group;
}
