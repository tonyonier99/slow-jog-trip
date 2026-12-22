import * as THREE from "three";
import { metricGrid, piece } from "../city/landmarkParts.js";
import { R } from "./recHallKit.js";

// 見 docs/技術規範.md 第 9 節第 177 條「第三輪」：東側氣根榕粗壯、一條條的樹幹。
const { profile, sides, folds, turn, limb } = R.roots;
const CIRCLE = Math.PI * 2;

const foldAt = (angle, phase) => folds.reduce((sum, [count, depth]) => sum + depth * Math.sin(angle * count + phase), 1);

function trunkAt([x, z], index) {
  const angles = Array.from({ length: sides + 1 }, (_, step) => (step / sides) * CIRCLE);
  const ring = ([radius, y]) => angles.map((angle) => {
    const reach = radius * foldAt(angle, index * turn);
    return [x + Math.cos(angle) * reach, y, z - Math.sin(angle) * reach];
  });
  return piece("recBark", facingOut(metricGrid("recBark", profile.map(ring), [0, 1, 0]).geometry, [x, z]));
}

function facingOut(geometry, [x, z]) {
  const [position, normal, index] = [geometry.getAttribute("position"), geometry.getAttribute("normal"), geometry.index];
  const corner = index.getX(0);
  const outward = normal.getX(corner) * (position.getX(corner) - x) + normal.getZ(corner) * (position.getZ(corner) - z);
  if (outward >= 0) return geometry;
  const flipped = geometry.clone();
  flipped.setIndex([...index.array].reverse());
  flipped.computeVertexNormals();
  return flipped;
}

function limbPiece() {
  const [x, z] = R.rings.trees[limb.tree].at;
  const place = ([dx, y, dz]) => new THREE.Vector3(x + dx, y, z + dz);
  const [from, to] = [place(limb.from), place(limb.to)];
  const direction = to.clone().sub(from);
  const turned = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.clone().normalize());
  const middle = from.clone().lerp(to, 0.5);
  const geometry = new THREE.CylinderGeometry(limb.radius[1], limb.radius[0], direction.length(), limb.sides);
  return piece("recBark", geometry.applyQuaternion(turned).translate(middle.x, middle.y, middle.z));
}

export const rootPieces = () => [...R.rings.trees.map(({ at }, index) => trunkAt(at, index)), limbPiece()];
