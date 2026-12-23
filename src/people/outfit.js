import * as THREE from "three";
import { clone as cloneSkinned } from "three/addons/utils/SkeletonUtils.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { PEOPLE } from "../config.js";
import { DOLL } from "./dollConfig.js";

const MILLIMETRES = 0.001;
const hipsName = THREE.PropertyBinding.sanitizeNodeName(PEOPLE.hips);
const outfits = new WeakMap();

export const outfitOf = (geometry) => outfits.get(geometry) ?? null;

function hipsAt(scene) {
  scene.updateMatrixWorld(true);
  return scene.getObjectByName(hipsName).getWorldPosition(new THREE.Vector3());
}

function skinsOf(scene) {
  const found = new Map();
  scene.traverse((node) => { if (node.isSkinnedMesh) found.set(node.material.name, node); });
  return found;
}

function roomAt({ room, waist }, x, height, z) {
  const row = (height - waist.from) / waist.step;
  if (row < 0 || row > room.length - 1) return Infinity;
  const turns = room[0].length;
  const turn = ((Math.atan2(x, z) + Math.PI) / (2 * Math.PI)) * turns;
  const [low, left] = [Math.min(room.length - 2, Math.floor(row)), Math.floor(turn)];
  const at = (up, along) => room[low + up][(left + along) % turns];
  const across = (up) => at(up, 0) + (at(up, 1) - at(up, 0)) * (turn - left);
  return (across(0) + (across(1) - across(0)) * (row - low)) * MILLIMETRES;
}

function coverAt({ hem }, x, height, z) {
  const turn = ((Math.atan2(x, z) + Math.PI) / (2 * Math.PI)) * hem.length;
  const left = Math.floor(turn);
  const [one, two] = [hem[left % hem.length], hem[(left + 1) % hem.length]];
  return THREE.MathUtils.clamp((height - (one + (two - one) * (turn - left)) * MILLIMETRES) / DOLL.easeBelow + 1, 0, 1);
}

function skinAt({ skinIndex, skinWeight }, vertex, share) {
  return Array.from({ length: 4 }, (_, slot) => [skinIndex.getComponent(vertex, slot), skinWeight.getComponent(vertex, slot) * share]);
}

function nearestSkin(top, near, [x, y, z], share) {
  const { position } = top;
  const ranked = near.map((vertex) => [Math.hypot(position.getX(vertex) - x, position.getY(vertex) - y, position.getZ(vertex) - z), vertex])
    .sort((one, other) => one[0] - other[0]).slice(0, DOLL.followed);
  const pulls = ranked.map(([away]) => 1 / (away + MILLIMETRES));
  const total = pulls.reduce((sum, pull) => sum + pull, 0);
  return ranked.flatMap(([, vertex], rank) => skinAt(top, vertex, (share * pulls[rank]) / total));
}

function writeSkin({ skinIndex, skinWeight }, vertex, pairs) {
  const sums = pairs.reduce((all, [bone, weight]) => all.set(bone, (all.get(bone) ?? 0) + weight), new Map());
  const kept = [...sums].sort((one, other) => other[1] - one[1]).slice(0, 4);
  const total = kept.reduce((sum, [, weight]) => sum + weight, 0);
  for (let slot = 0; slot < 4; slot += 1) {
    skinIndex.setComponent(vertex, slot, kept[slot]?.[0] ?? 0);
    skinWeight.setComponent(vertex, slot, (kept[slot]?.[1] ?? 0) / total);
  }
}

function following(geometry, topGeometry, hips, fit) {
  const out = geometry.clone();
  const [own, top] = [out.attributes, topGeometry.attributes];
  const near = Array.from({ length: top.position.count }, (_, vertex) => vertex).filter((vertex) => Math.abs(top.position.getY(vertex) - hips.y) < DOLL.waistReach);
  for (let vertex = 0; vertex < own.position.count; vertex += 1) {
    const at = [own.position.getX(vertex), own.position.getY(vertex), own.position.getZ(vertex)];
    const share = coverAt(fit, at[0] - hips.x, at[1] - hips.y, at[2] - hips.z);
    if (share > 0) writeSkin(own, vertex, [...skinAt(own, vertex, 1 - share), ...nearestSkin(top, near, at, share)]);
  }
  return out;
}

function tucked(geometry, hips, fit) {
  const out = geometry.clone();
  const position = out.getAttribute("position");
  for (let vertex = 0; vertex < position.count; vertex += 1) {
    const [x, y, z] = [position.getX(vertex) - hips.x, position.getY(vertex) - hips.y, position.getZ(vertex) - hips.z];
    const away = Math.hypot(x, z);
    const room = roomAt(fit, x, y, z);
    if (away > room) position.setXYZ(vertex, hips.x + (x * room) / away, position.getY(vertex), hips.z + (z * room) / away);
  }
  return out;
}

function marked(geometry, isLow) {
  const count = geometry.getAttribute("position").count;
  return geometry.setAttribute(DOLL.lowMark, new THREE.BufferAttribute(new Float32Array(count).fill(isLow), 1));
}

const pieceOf = (name, geometry, { map, normalMap }) => Object.freeze({ name, geometry, map, normalMap });

export function outfitScene(topScene, lowScene, fit, ids) {
  const scene = cloneSkinned(lowScene);
  const [top, neck, low] = [skinsOf(topScene).get(PEOPLE.tint.material), skinsOf(topScene).get(DOLL.neck), skinsOf(scene).get(PEOPLE.tint.material)];
  if (!top || !neck || !low) throw new Error(`混搭的零件不齊：${ids.top}、${ids.low}`);
  const hips = hipsAt(scene);
  const shift = hips.clone().sub(hipsAt(topScene));
  const moved = ({ geometry }) => geometry.clone().translate(shift.x, shift.y, shift.z);
  const over = moved(top);
  const under = following(tucked(low.geometry, hips, fit), over, hips, fit);
  const pieces = [pieceOf(PEOPLE.tint.material, over, top.material), pieceOf(DOLL.low, under, low.material)];
  const whole = mergeGeometries(pieces.map(({ geometry }, index) => marked(geometry.clone(), index)));
  if (!whole) throw new Error(`混搭的零件接不起來：${ids.top}、${ids.low}`);
  outfits.set(whole, Object.freeze(pieces));
  low.geometry = whole;
  low.material = top.material;
  const collar = new THREE.SkinnedMesh(moved(neck), neck.material);
  collar.bind(low.skeleton, low.bindMatrix);
  low.parent.add(collar);
  return scene;
}
