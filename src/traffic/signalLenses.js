import * as THREE from "three";
import { ACTIVE_CITY, CITY, FURNITURE } from "../city/cityConfig.js";
import { SIGNAL_SHAPE } from "../city/furnitureConfig.js";
import { signalPlacements } from "../city/furniturePlacement.js";
import { footingAt, surfaceAt } from "../city/groundHeight.js";
import { LENS } from "./signalConfig.js";
import { colorAt, phaseOf } from "./signals.js";

const OWN_HEADS = Object.freeze({
  meilun: () => import("../venue/gateCrossing.js").then(({ gateLenses }) => gateLenses()),
  fengchia: () => import("../venue/westStreet.js").then(({ westLenses }) => westLenses()),
});

function postLenses({ x, z, yaw }) {
  const { lens, lamps } = SIGNAL_SHAPE;
  const [cos, sin] = [Math.cos(yaw), Math.sin(yaw)];
  const y = FURNITURE.signalHeight + footingAt(x, z);
  return [1, -1].flatMap((face) => lamps.map(({ at }, index) => {
    const out = face * (lens.front + lens.depth / 2);
    return { at: [x + cos * at + sin * out, y, z - sin * at + cos * out], normal: [sin * face, cos * face], index: face > 0 ? index : lamps.length - 1 - index, radius: lens.radius };
  }));
}

const onGround = (lens) => ({ ...lens, at: [lens.at[0], lens.at[1] + surfaceAt(lens.at[0], lens.at[2]), lens.at[2]] });

function wired(lenses, signals) {
  return lenses.flatMap((lens) => {
    const light = signals.closest([lens.at[0], lens.at[2]]);
    if (!light || Math.hypot(light.at[0] - lens.at[0], light.at[1] - lens.at[2]) > LENS.follows) return [];
    return [{ ...lens, light, phase: phaseOf(light, lens.normal.map((value) => -value)), color: LENS.order[lens.index] }];
  });
}

function placed(lenses) {
  const spot = new THREE.Object3D();
  return lenses.map(({ at: [x, y, z], normal: [nx, nz], radius }) => {
    spot.position.set(x + nx * LENS.proud, y, z + nz * LENS.proud);
    spot.rotation.set(0, Math.atan2(nx, nz), 0);
    spot.scale.setScalar(radius);
    spot.updateMatrix();
    return spot.matrix.clone();
  });
}

function lensMesh(count) {
  const material = new THREE.MeshBasicMaterial({ color: 0xffffff });
  material.defines = { GROUND_FIXED: "" };
  const mesh = new THREE.InstancedMesh(new THREE.CircleGeometry(1, LENS.sides), material, count);
  mesh.setColorAt(0, new THREE.Color());
  return Object.assign(mesh, { name: "signalLenses", frustumCulled: false, count: 0 });
}

const lit = (lenses, now) => lenses.flatMap(({ light, phase, color }, index) => (colorAt(light, phase, now) === color ? [index] : []));

function relit(mesh, { matrices, colors }, showing) {
  showing.forEach((index, at) => {
    mesh.setMatrixAt(at, matrices[index]);
    mesh.setColorAt(at, colors[index]);
  });
  Object.assign(mesh, { count: showing.length, visible: showing.length > 0 });
  Object.assign(mesh.instanceMatrix, { needsUpdate: true });
  Object.assign(mesh.instanceColor, { needsUpdate: true });
}

export async function signalLenses(plan, probe, signals) {
  const own = await (OWN_HEADS[CITY.venue ? ACTIVE_CITY : null]?.() ?? []);
  const lenses = wired([...signalPlacements(plan, probe).flatMap(postLenses), ...own.map(onGround)], signals);
  const looks = { matrices: placed(lenses), colors: lenses.map(({ color }) => new THREE.Color(...LENS.colors[color])) };
  const mesh = lensMesh(Math.max(1, lenses.length));
  let shown = "";
  return Object.freeze({
    mesh,
    show(now) {
      const showing = lit(lenses, now);
      const key = showing.join();
      if (key === shown) return;
      shown = key;
      relit(mesh, looks, showing);
    },
  });
}
