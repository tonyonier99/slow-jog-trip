import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { CITY } from "./cityConfig.js";
import { GROUND } from "./groundConfig.js";
import { groundAt } from "./groundHeight.js";
import { treadTop } from "./stairPlan.js";
import { keepFlat } from "./groundLift.js";
import { singleFace } from "./hillSignFaces.js";
import { QUALITY } from "../quality.js";

function fixedMaterial(color) {
  const material = new THREE.MeshStandardMaterial({ color, roughness: 0.85 });
  material.defines = { GROUND_FIXED: "" };
  return material;
}

function treads(run) {
  const { riser, sideSink } = GROUND.stairs;
  const depth = run.length / run.count;
  const yaw = Math.atan2(run.along[0], run.along[1]);
  return Array.from({ length: run.count }, (_, index) => {
    const top = treadTop(run, index);
    const bottom = run.bottom + ((run.top - run.bottom) * index) / run.count - riser - sideSink;
    const centre = (index + 0.5) * depth;
    const box = new THREE.BoxGeometry(run.half * 2, top - bottom, depth).rotateY(yaw);
    return box.translate(run.low[0] + run.along[0] * centre, (top + bottom) / 2, run.low[1] + run.along[1] * centre);
  });
}

export function buildStairs(runs) {
  const group = new THREE.Group();
  if (runs.length === 0) return group;
  const mesh = new THREE.Mesh(mergeGeometries(runs.flatMap(treads)), fixedMaterial(CITY.stepTint ?? GROUND.stairs.tint));
  Object.assign(mesh, { receiveShadow: true, castShadow: false });
  group.add(mesh);
  return group;
}

function statueBase(statue, ground, yaw) {
  const [x, z] = statue.at;
  const { width, depth, height, tint, sink } = statue.base;
  const base = new THREE.Mesh(new THREE.BoxGeometry(width, height + sink, depth).rotateY(yaw).translate(x, ground + (height - sink) / 2, z), fixedMaterial(tint));
  Object.assign(base, { receiveShadow: true, castShadow: false });
  return base;
}

function signFace(node, sign) {
  const geometry = node.geometry.clone();
  const [width, height] = sign.size;
  const position = geometry.getAttribute("position");
  const uv = geometry.getAttribute("uv").clone();
  for (let i = 0; i < position.count; i += 1) uv.setXY(i, position.getX(i) / width + 0.5, position.getY(i) / height + 0.5);
  geometry.setAttribute("uv", uv);
  node.geometry = geometry;
  node.material = new THREE.MeshStandardMaterial({ map: singleFace(sign.look, sign.faces), roughness: sign.faces.roughness });
}

function signSpot({ wall: [from, to], inset, out, depth, reach }, { at, facing }) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const [dx, dz] = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
  const side = Math.sign(facing[1] * dx - facing[0] * dz);
  const [nx, nz] = [-dz * side, dx * side];
  const foot = [to[0] - dx * inset, to[1] - dz * inset];
  const proud = out + depth / 2;
  return { from: [foot[0] + nx * proud - at[0], foot[1] + nz * proud - at[1]], road: groundAt(foot[0] + nx * reach, foot[1] + nz * reach), yaw: Math.atan2(nx, nz) };
}

function hangSign(model, statue, mount, faces) {
  const sign = statue.sign;
  if (!sign) return;
  const spot = signSpot(sign, statue);
  const turn = mount.rotation.y;
  const [x, z] = [spot.from[0] * Math.cos(turn) - spot.from[1] * Math.sin(turn), spot.from[0] * Math.sin(turn) + spot.from[1] * Math.cos(turn)];
  const centre = spot.road + sign.gap + sign.height / 2 - mount.position.y;
  [sign.board, sign.face].forEach((name) => {
    const node = model.getObjectByName(name);
    if (!node) return;
    const shrink = statue.scale ?? 1;
    node.position.set(x / shrink, centre / shrink, z / shrink);
    node.rotation.y = spot.yaw - turn;
    node.scale.setScalar((sign.scale ?? 1) / shrink);
    if (name === sign.face) signFace(node, { ...sign, faces });
  });
}

function toneDown(model, { tone, sign }) {
  const tint = new THREE.Color(tone);
  model.traverse((node) => {
    if (!node.isMesh || node.name === sign?.face) return;
    node.material = Object.assign(node.material.clone(), { color: node.material.color.clone().multiply(tint) });
  });
}

export function buildStatueSite(statue, loadModel, report, faces = null) {
  const group = new THREE.Group();
  if (!statue) return group;
  const [x, z] = statue.at;
  const yaw = Math.atan2(statue.facing[0], statue.facing[1]);
  const ground = groundAt(x, z);
  const mount = new THREE.Group();
  mount.name = "statue";
  mount.rotation.y = yaw;
  group.add(mount);
  const file = statue.model?.[QUALITY.id] ?? null;
  if (!file || !loadModel) {
    mount.position.set(x, ground + statue.base.height, z);
    group.add(statueBase(statue, ground, yaw));
    return group;
  }
  mount.position.set(x, ground - statue.base.sink, z);
  loadModel(file)
    .then((model) => {
      if (faces) hangSign(model, statue, mount, faces);
      model.scale.setScalar(statue.scale ?? 1);
      if (statue.tone !== undefined) toneDown(model, statue);
      keepFlat(model);
      model.traverse((node) => Object.assign(node, { castShadow: node.isMesh, receiveShadow: node.isMesh }));
      mount.add(model);
    })
    .catch((error) => {
      mount.position.y = ground + statue.base.height;
      group.add(statueBase(statue, ground, yaw));
      report(`入口雕塑模型載入失敗，先只放基座（${error.message}）`);
    });
  return group;
}
