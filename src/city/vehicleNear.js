// 近處的車：鏡頭旁最近、看得到的幾台換成最細的模型，其餘用中等模型；影子由另一份簡化外形投。規則見 docs/技術規範.md 第 9 節第 209 條。
import * as THREE from "three";
import { INSTANCES } from "./cityConfig.js";
import { instanceSlot, spotsOf } from "./instances.js";
import { setSpan } from "../drawSpan.js";
import { VEHICLES } from "./vehicleConfig.js";

const eye = new THREE.Vector3();
const ahead = new THREE.Vector3();

// 這一幀畫面用的鏡頭位置與方向，下一幀挑車時用；不送出繪製。
function eyeProbe(onSee) {
  const speck = new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array(9), 3));
  const probe = new THREE.Mesh(speck, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
  setSpan(probe.geometry, 0, 0);
  probe.frustumCulled = false;
  probe.onBeforeRender = (_renderer, _scene, camera) => {
    if (camera.isPerspectiveCamera) onSee(camera);
  };
  return probe;
}

function shadowOnly(mesh) {
  mesh.receiveShadow = false;
  mesh.onBeforeRender = () => setSpan(mesh.geometry, 0, 0);
  mesh.onBeforeShadow = () => mesh.geometry.setDrawRange(0, Infinity);
}

function modelSlots(kit, model, members, { castShadow, layered }) {
  const spots = spotsOf(members);
  const slot = (geometry, material, casts = false) => instanceSlot({ geometry, material, tinted: true, loaded: true, layered }, spots, casts);
  const own = (name) => kit.meshes[`${model}_${name}`];
  const caster = castShadow ? slot(own("cast"), kit.caster, true) : null;
  const finest = (meshes) => ({
    hero: slot(meshes[`${model}_close`], kit.fine),
    glass: meshes[`${model}_close_glass`] ? slot(meshes[`${model}_close_glass`], kit.fineGlass) : null,
  });
  return { members, middle: slot(own(VEHICLES.near.high.level), kit.fine), caster, finest };
}

const keyOf = (picks) => picks.map(({ hero, middle }) => `${hero.join(",")}|${middle.join(",")}`).join(";");

function chooser(models, { heroes, reach, behind, margin }) {
  // 回傳每個車種 { hero: 列號, middle: 列號 }；near 是 rebuild 時留下來的候選，ready 是最細的模型到了沒。
  return (near, view, ready) => {
    const seen = near.map((rows, index) => rows.map((row) => {
      const { x, z } = models[index].members[row];
      const dx = x - view.x;
      const dz = z - view.z;
      const distance = Math.hypot(dx, dz);
      return { index, row, distance, visible: distance < behind || (dx * view.dx + dz * view.dz) / distance > view.edge - margin };
    }).filter(({ visible }) => visible));
    const closest = seen.flat().filter(({ distance }) => distance < reach).sort((a, b) => a.distance - b.distance).slice(0, ready ? heroes : 0);
    const chosen = new Set(closest.map(({ index, row }) => `${index}:${row}`));
    return seen.map((items, index) => ({
      hero: items.filter(({ row }) => chosen.has(`${index}:${row}`)).map(({ row }) => row),
      middle: items.filter(({ row }) => !chosen.has(`${index}:${row}`)).map(({ row }) => row),
    }));
  };
}

function viewOf(camera) {
  camera.getWorldPosition(eye);
  camera.getWorldDirection(ahead);
  const flat = Math.hypot(ahead.x, ahead.z) || 1;
  const half = Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect);
  return { x: eye.x, z: eye.z, dx: ahead.x / flat, dz: ahead.z / flat, edge: Math.cos(Math.min(half, Math.PI / 2)) };
}

export function nearVehicles(kit, list, kind, { range, castShadow, shadowReach }) {
  const { near } = VEHICLES;
  const group = new THREE.Group();
  const names = [...new Set(list.map(({ model }) => model))];
  const models = names.map((model) => modelSlots(kit, model, list.filter((item) => item.model === model), { castShadow, layered: kind === "scooter" }));
  const choose = chooser(models, { ...near.high, ...near.high[kind] });
  const reach = range + INSTANCES.refreshStep;
  const castReach = Math.min(reach, shadowReach ?? near.high.shadowReach);
  let candidates = models.map(() => []);
  let view = null;
  let drawn = "";
  let fine = null;
  const probe = eyeProbe((camera) => { view = viewOf(camera); });
  models.forEach(({ middle, caster }) => group.add(...[middle, caster].filter(Boolean).map((slot) => slot.group)));
  group.add(probe);

  const within = (members, center, limit) => members.flatMap(({ x, z }, row) => (Math.hypot(x - center.x, z - center.z) <= limit ? [row] : []));
  function show() {
    const picks = choose(candidates, view, fine !== null);
    const key = keyOf(picks);
    if (key === drawn) return;
    drawn = key;
    models.forEach(({ middle }, index) => {
      fine?.[index].hero.set(picks[index].hero);
      fine?.[index].glass?.set(picks[index].hero);
      middle.set(picks[index].middle);
    });
  }
  kit.close.then((meshes) => {
    fine = models.map(({ finest }) => finest(meshes));
    fine.forEach(({ hero, glass }) => group.add(...[hero, glass].filter(Boolean).map((slot) => slot.group)));
  }, (error) => { throw new Error(`近看的車輛模型載入失敗：${error.message}`); });
  group.userData.rebuild = (center) => {
    candidates = models.map(({ members }) => within(members, center, reach));
    models.forEach(({ members, caster }) => { if (caster) shadowOnly(caster.set(within(members, center, castReach))); });
    view = view ?? { x: center.x, z: center.z, dx: 0, dz: 1, edge: -1 };
    show();
  };
  group.userData.follow = () => { if (view) show(); };
  return group;
}
