// 規則見 docs/技術規範.md 第 9 節第 55 條。
import * as THREE from "three";
import { part, placeInstances } from "./instances.js";
import { TREE_GROUND as G } from "./qijiaochuanBanks.js";
import { CITY } from "./cityConfig.js";
import { GUY_WIRES, STAKE_KINDS, stakeKind } from "./stakeConfig.js";

// 見 docs/技術規範.md 第 9 節第 145 條「樹穴」：城市設 treePitLooks 可多加幾種樹穴（各自的邊長、框寬、框高、框色）；沒設照舊。
const PIT_LOOKS = { ...G.pit.looks, ...(CITY.treePitLooks ?? {}) };
// 見 docs/技術規範.md 第 9 節第 145 條「樹穴」：城市設 treePitRoughness 時，土與水泥框用同一個粗糙度，兩種材質合成一組，少一次繪製；沒設照舊（土 1、框 0.9）。
const FILL_ROUGHNESS = CITY.treePitRoughness ?? G.pit.fillRoughness;
const RIM_ROUGHNESS = CITY.treePitRoughness ?? G.pit.rimRoughness;
// 見 docs/技術規範.md 第 9 節第 145 條「樹穴」：城市設 treeGroundRange 時樹穴與支架只畫到這個距離；沒設照舊。
const RANGE = CITY.treeGroundRange ?? G.range;

const UP = new THREE.Vector3(0, 1, 0);
const FULL_TURN = Math.PI * 2;

function pole(angle, material, { foot, grip, height, radius, sides }) {
  const base = new THREE.Vector3(Math.cos(angle) * foot, 0, Math.sin(angle) * foot);
  const top = new THREE.Vector3(Math.cos(angle) * grip, height, Math.sin(angle) * grip);
  const span = top.clone().sub(base);
  const geometry = new THREE.CylinderGeometry(radius, radius * 1.2, span.length(), sides);
  geometry.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, span.clone().normalize()));
  const mid = base.clone().add(top).multiplyScalar(0.5);
  return part(geometry, material, [mid.x, mid.y, mid.z]);
}

function stakeParts({ color, roughness, ...stake }) {
  const material = new THREE.MeshStandardMaterial({ color, roughness });
  const poles = Array.from({ length: stake.count }, (_, index) => pole((index / stake.count) * FULL_TURN, material, stake));
  const girth = stake.grip + stake.radius;
  const tie = part(new THREE.CylinderGeometry(girth, girth, stake.tie, stake.sides * 2, 1, true), material, [0, stake.height - stake.tie, 0]);
  return [...poles, tie];
}

function wireParts({ color, roughness, count, turn, ...wire }) {
  const material = new THREE.MeshStandardMaterial({ color, roughness });
  return Array.from({ length: count }, (_, index) => pole(turn + (index / count) * FULL_TURN, material, { ...wire, grip: 0 }));
}

function pitParts(look) {
  const { size, rim, rimHeight, rimColor } = { ...G.pit, ...look };
  const fill = new THREE.MeshStandardMaterial({ color: look.color, roughness: FILL_ROUGHNESS });
  const edge = new THREE.MeshStandardMaterial({ color: rimColor, roughness: RIM_ROUGHNESS });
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
  Object.entries(STAKE_KINDS).forEach(([kind, stake]) => {
    const staked = trees.filter((tree) => stakeKind(tree.look) === kind).map(spotOf);
    if (staked.length > 0) group.add(placeInstances(stakeParts(stake), staked, { castShadow: true, range: RANGE }));
  });
  const wired = trees.filter((tree) => GUY_WIRES.kinds.includes(stakeKind(tree.look))).map(spotOf);
  if (wired.length > 0) group.add(placeInstances(wireParts(GUY_WIRES), wired, { castShadow: false, range: GUY_WIRES.range }));
  Object.entries(PIT_LOOKS).forEach(([kind, look]) => {
    const pits = trees.filter((tree) => tree.look?.pit === kind).map((tree) => ({ x: tree.x, z: tree.z, yaw: tree.look.face }));
    if (pits.length > 0) group.add(placeInstances(pitParts(look), pits, { range: RANGE }));
  });
  return group;
}
