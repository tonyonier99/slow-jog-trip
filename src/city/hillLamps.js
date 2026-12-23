import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { CITY, CITY_LIGHTS } from "./cityConfig.js";
import { groundAt } from "./groundHeight.js";
import { HILL_LAMP_LIGHT } from "./hillLampConfig.js";
import { part, placeInstances } from "./instances.js";

// 規則見 docs/技術規範.md 第 9 節第 219 條。
const { arm, head, within, pole: POLE, garden: GARDEN } = HILL_LAMP_LIGHT;

function footOn([ax, az], [bx, bz], x, z) {
  const [dx, dz] = [bx - ax, bz - az];
  const share = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
  return [ax + dx * share, az + dz * share];
}

function towardRoad(roads, { x, z }) {
  const feet = roads.flatMap(({ line, class: kind }) => line.slice(1).map((point, index) => ({ kind, foot: footOn(line[index], point, x, z) })));
  const farOf = ({ foot }) => Math.hypot(foot[0] - x, foot[1] - z);
  const { kind, foot: [fx, fz] } = feet.reduce((best, item) => (farOf(item) < farOf(best) ? item : best));
  return { yaw: Math.atan2(-(fz - z), fx - x), share: kind === "street" ? POLE.share : POLE.lane };
}

const inside = ({ x, z }) => x > within[0] && z > within[1] && x < within[2] && z < within[3];
const armedPoles = ({ placed, plan }) => (CITY.poleLamps ? placed.poles.filter(inside).map(({ x, z }) => ({ x, z, ...towardRoad(plan.roads, { x, z }) })) : []);

const poleGlow = ({ x, z, yaw, share }) => {
  const [hx, hz] = [x + Math.cos(yaw) * arm.reach, z - Math.sin(yaw) * arm.reach];
  const y = arm.height + arm.rise - head.drop + groundAt(x, z) - groundAt(hx, hz);
  return { x: hx, z: hz, y, share, heads: [{ x: hx, y, z: hz, yaw }] };
};
// 夜晚亮的燈罩比平常的燈罩略小一圈，四角露出來。
const lensOf = ({ radius, height }) => [radius * 2, height, radius * 2].map((length, axis) => (length * GARDEN.lens) / CITY_LIGHTS.lens.size[axis]);
const gardenGlow = ({ at: [x, z], height, head: shade }) => {
  const y = height - shade.capHeight - shade.height / 2;
  return { x, z, y, share: GARDEN.share, heads: [{ x, y, z, yaw: 0, scale: lensOf(shade) }] };
};

export function hillLampGlows(prepared) {
  if (!CITY.poleLamps) return [];
  return [...armedPoles(prepared).map(poleGlow), ...(CITY.hillProps?.gardenLamps ?? []).map(gardenGlow)];
}

function armGeometry() {
  const run = Math.hypot(arm.reach, arm.rise);
  const tube = new THREE.CylinderGeometry(arm.tube, arm.tube, run, arm.sides).rotateZ(-Math.PI / 2 + Math.atan2(arm.rise, arm.reach)).translate(arm.reach / 2, arm.height + arm.rise / 2, 0);
  const box = new THREE.BoxGeometry(...head.size).translate(arm.reach, arm.height + arm.rise, 0);
  return mergeGeometries([tube, box]);
}

export function buildPoleLamps(prepared) {
  const poles = armedPoles(prepared);
  const material = new THREE.MeshStandardMaterial({ color: arm.color, roughness: 0.55, metalness: 0.45 });
  return Object.assign(poles.length > 0 ? placeInstances([part(armGeometry(), material, [0, 0, 0])], poles) : new THREE.Group(), { name: "hill-pole-lamps" });
}
