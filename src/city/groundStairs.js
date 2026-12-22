// 規則見 docs/技術規範.md 第 9 節第 72 條：階梯一階一階、入口雕塑的基座與掛點。高度是絕對值，不再被地面抬一次。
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

// CITY.stepTint：見 docs/技術規範.md 第 9 節第 174 條「第四輪」。沒設照舊。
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

function hangSign(model, statue, mount, faces) {
  const sign = statue.sign;
  if (!sign) return;
  const length = Math.hypot(...statue.facing);
  const [nx, nz] = statue.facing.map((value) => value / length);
  const [[ax, az]] = sign.wall;
  const toWall = (ax - statue.at[0]) * nx + (az - statue.at[1]) * nz;
  const road = groundAt(statue.at[0] + nx * (toWall + sign.reach), statue.at[1] + nz * (toWall + sign.reach));
  const centre = road + sign.gap + sign.height / 2 - mount.position.y;
  [sign.board, sign.face].forEach((name) => {
    const node = model.getObjectByName(name);
    if (!node) return;
    node.position.set(node.position.x, centre, toWall + sign.out + sign.depth / 2);
    if (name === sign.face) signFace(node, { ...sign, faces });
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
