// 規則見 docs/技術規範.md 第 9 節第 55 條。
import * as THREE from "three";
import { part, placeInstances } from "./instances.js";
import { TREE_GROUND as G } from "./qijiaochuanBanks.js";

const UP = new THREE.Vector3(0, 1, 0);
const FULL_TURN = Math.PI * 2;

function pole(angle, material) {
  const { foot, grip, height, radius, sides } = G.stake;
  const base = new THREE.Vector3(Math.cos(angle) * foot, 0, Math.sin(angle) * foot);
  const top = new THREE.Vector3(Math.cos(angle) * grip, height, Math.sin(angle) * grip);
  const span = top.clone().sub(base);
  const geometry = new THREE.CylinderGeometry(radius, radius * 1.2, span.length(), sides);
  geometry.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, span.clone().normalize()));
  const mid = base.clone().add(top).multiplyScalar(0.5);
  return part(geometry, material, [mid.x, mid.y, mid.z]);
}

function stakeParts() {
  const material = new THREE.MeshStandardMaterial({ color: G.stake.color, roughness: G.stake.roughness });
  const poles = Array.from({ length: G.stake.count }, (_, index) => pole((index / G.stake.count) * FULL_TURN, material));
  const tie = part(new THREE.CylinderGeometry(G.stake.grip + G.stake.radius, G.stake.grip + G.stake.radius, G.stake.tie, G.stake.sides * 2, 1, true), material, [0, G.stake.height - G.stake.tie, 0]);
  return [...poles, tie];
}

function pitParts(look) {
  const { size, rim, rimHeight, rimColor } = G.pit;
  const fill = new THREE.MeshStandardMaterial({ color: look.color, roughness: 1 });
  const edge = new THREE.MeshStandardMaterial({ color: rimColor, roughness: 0.9 });
  const half = size / 2;
  const side = (x, z, wide, deep) => part(new THREE.BoxGeometry(wide, rimHeight, deep), edge, [x, rimHeight / 2, z]);
  return [
    part(new THREE.BoxGeometry(size - rim * 2, look.lift, size - rim * 2), fill, [0, look.lift / 2, 0]),
    side(0, -half + rim / 2, size, rim),
    side(0, half - rim / 2, size, rim),
    side(-half + rim / 2, 0, rim, size - rim * 2),
    side(half - rim / 2, 0, rim, size - rim * 2),
  ];
}

const spotOf = ({ x, z, yaw }) => ({ x, z, yaw });

export function buildTreeGround(trees) {
  const group = new THREE.Group();
  const staked = trees.filter((tree) => tree.look?.stake).map(spotOf);
  if (staked.length > 0) group.add(placeInstances(stakeParts(), staked, { castShadow: true, range: G.range }));
  Object.entries(G.pit.looks).forEach(([kind, look]) => {
    const pits = trees.filter((tree) => tree.look?.pit === kind).map((tree) => ({ x: tree.x, z: tree.z, yaw: tree.look.face }));
    if (pits.length > 0) group.add(placeInstances(pitParts(look), pits, { range: G.range }));
  });
  return group;
}
