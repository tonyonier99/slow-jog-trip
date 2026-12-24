import * as THREE from "three";
import { setSpan } from "../drawSpan.js";
import { uploadOnce } from "../leanMemory.js";

const CORNERS = Object.freeze([[-1, 0], [1, 0], [0, 1]]);
const FULL_TURN = Math.PI * 2;

const angleOf = ([i, j]) => Math.atan2(j, i);

function cellsAround({ range, cell }) {
  const reach = Math.ceil(range / cell) + 1;
  const span = Array.from({ length: reach * 2 + 1 }, (_, index) => index - reach);
  const cells = span.flatMap((i) => span.map((j) => [i, j])).filter(([i, j]) => Math.hypot(i, j) * cell <= range + cell);
  return [...cells].sort((one, other) => angleOf(one) - angleOf(other));
}

function bladeGeometry(cells, perTuft) {
  const blades = Array.from({ length: perTuft }, (_, index) => index);
  const positions = cells.flatMap(() => blades.flatMap((blade) => CORNERS.flatMap(([side, up]) => [side, up, blade])));
  const owners = cells.flatMap((cell) => blades.flatMap(() => CORNERS.flatMap(() => cell)));
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("bladeCell", new THREE.Float32BufferAttribute(owners, 2));
  const total = positions.length / 3;
  geometry.setIndex(Array.from({ length: total * 2 }, (_, corner) => corner % total));
  return geometry;
}

function firstAtLeast(angles, wanted) {
  let [low, high] = [0, angles.length];
  while (low < high) {
    const middle = (low + high) >> 1;
    if (angles[middle] < wanted) low = middle + 1;
    else high = middle;
  }
  return low;
}

function inView(angles, camera, forward, marginDeg) {
  const half = Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * camera.aspect) + THREE.MathUtils.degToRad(marginDeg);
  camera.getWorldDirection(forward);
  const from = THREE.MathUtils.euclideanModulo(Math.atan2(forward.z, forward.x) - half + Math.PI, FULL_TURN) - Math.PI;
  const start = firstAtLeast(angles, from);
  return [start, firstAtLeast(angles, from + 2 * half) - start];
}

export function bladeField(look, material, isNear) {
  const cells = cellsAround(look);
  const angles = [...cells.map(angleOf), ...cells.map((cell) => angleOf(cell) + FULL_TURN)];
  const geometry = bladeGeometry(cells, look.perTuft);
  const perCell = look.perTuft * CORNERS.length;
  const mesh = new THREE.Mesh(uploadOnce(geometry), material);
  const forward = new THREE.Vector3();
  mesh.onBeforeRender = (renderer, scene, camera) => {
    const near = isNear(camera);
    const [start, count] = near && camera.isPerspectiveCamera ? inView(angles, camera, forward, look.viewMarginDeg) : [0, near ? cells.length : 0];
    setSpan(geometry, start * perCell, count * perCell);
  };
  mesh.frustumCulled = false;
  mesh.receiveShadow = true;
  return mesh;
}
