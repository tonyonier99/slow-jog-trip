import * as THREE from "three";
import { CITY, CITY_LIGHTS, FURNITURE } from "./cityConfig.js";
import { groundActive, groundAt } from "./groundHeight.js";

const cellOf = (value) => Math.floor(value / CITY_LIGHTS.cell);

function nearestSpots(cells, x, z) {
  const picked = [];
  for (let cx = cellOf(x) - 1; cx <= cellOf(x) + 1; cx += 1) {
    for (let cz = cellOf(z) - 1; cz <= cellOf(z) + 1; cz += 1) {
      (cells.get(`${cx},${cz}`) ?? []).forEach((spot) => {
        const far = (spot.x - x) ** 2 + (spot.z - z) ** 2;
        if (picked.length === CITY_LIGHTS.count && far >= picked[picked.length - 1].far) return;
        const before = picked.findIndex((other) => other.far > far);
        picked.splice(before === -1 ? picked.length : before, 0, { spot, far });
        if (picked.length > CITY_LIGHTS.count) picked.pop();
      });
    }
  }
  return picked.map(({ spot }) => spot);
}

function cellsOf(spots) {
  return spots.reduce((cells, spot) => {
    const key = `${cellOf(spot.x)},${cellOf(spot.z)}`;
    return cells.set(key, [...(cells.get(key) ?? []), spot]);
  }, new Map());
}

function roundLights() {
  const group = new THREE.Group();
  const lights = Array.from({ length: CITY_LIGHTS.count }, () => new THREE.PointLight(CITY_LIGHTS.color, 0, CITY_LIGHTS.reach, CITY_LIGHTS.decay));
  group.add(...lights);
  return { group, lights, intensity: CITY_LIGHTS.intensity, place: (light, spot) => light.position.set(spot.x, spot.y + groundAt(spot.x, spot.z), spot.z) };
}

function aimedLights() {
  const { intensity, reach, decay, angle, penumbra } = CITY_LIGHTS.aimed;
  const group = new THREE.Group();
  const lights = Array.from({ length: CITY_LIGHTS.count }, () => new THREE.SpotLight(CITY_LIGHTS.color, 0, reach, angle, penumbra, decay));
  group.add(...lights, ...lights.map((light) => light.target));
  const place = (light, spot) => {
    const ground = groundAt(spot.x, spot.z);
    light.position.set(spot.x, spot.y + ground, spot.z);
    light.target.position.set(spot.x, ground, spot.z);
  };
  return { group, lights, intensity, place };
}

// 見 docs/技術規範.md 第 9 節第 155 條「D01、D09 路燈」：雙臂燈是同一點擺兩盞，光源只算一個，否則最近幾盞的名額被同一支桿子佔掉。
const onePerPole = (lamps) => lamps.filter(({ x, z }, index) => lamps.findIndex((other) => Math.hypot(other.x - x, other.z - z) < CITY_LIGHTS.samePole) === index);

// 燈頭底面：只在路燈亮的時段看得到，全部合成一次繪製。
function lampLenses(glows) {
  const heads = glows.flatMap(({ heads: list = [] }) => list);
  if (heads.length === 0) return null;
  const { size, color } = CITY_LIGHTS.lens;
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(...size), new THREE.MeshBasicMaterial({ color }), heads.length);
  const pose = new THREE.Object3D();
  heads.forEach(({ x, y, z, yaw, scale = [1, 1, 1] }, index) => {
    // 有地形的地點，整批零件之後會一起貼到地面上，這裡再加一次就浮起來。
    pose.position.set(x, y + (groundActive() ? 0 : groundAt(x, z)), z);
    pose.rotation.set(0, yaw, 0);
    pose.scale.set(...scale);
    pose.updateMatrix();
    mesh.setMatrixAt(index, pose.matrix);
  });
  mesh.computeBoundingSphere();
  return mesh;
}

export function createCityLamps(lamps, glows, floodPoles) {
  const poleTop = (CITY.lampHeight ?? FURNITURE.lampHeight) - CITY_LIGHTS.lampDrop;
  const street = [...onePerPole(lamps).map(({ x, z }) => ({ x, z, y: poleTop, share: 1 })), ...glows];
  const extras = new Map();
  const looks = { round: roundLights(), aimed: aimedLights() };
  const fillCells = () => {
    const added = [...extras.values()].flat();
    looks.round.cells = cellsOf([...street, ...added, ...floodPoles]);
    looks.aimed.cells = cellsOf([...street, ...added]);
  };
  fillCells();
  const group = new THREE.Group();
  group.visible = false;
  group.add(looks.round.group, looks.aimed.group);
  const lenses = lampLenses(glows);
  if (lenses) group.add(lenses);

  let look = looks.round;
  let aimedAt = null;
  let level = 0;
  const showIf = () => {
    group.visible = level > 0 && look.cells.size > 0;
  };
  return {
    group,
    setIntensity(intensity, lookId) {
      look = looks[lookId];
      level = intensity;
      looks.round.group.visible = look === looks.round;
      looks.aimed.group.visible = look === looks.aimed;
      showIf();
      aimedAt = null;
    },
    setExtra(key, spots) {
      if (spots && spots.length > 0) extras.set(key, spots);
      else extras.delete(key);
      fillCells();
      showIf();
      aimedAt = null;
    },
    follow(player) {
      if (!group.visible) return;
      if (aimedAt && Math.hypot(player.x - aimedAt.x, player.z - aimedAt.z) < CITY_LIGHTS.refresh) return;
      aimedAt = { x: player.x, z: player.z };
      const close = nearestSpots(look.cells, player.x, player.z);
      look.lights.forEach((light, index) => {
        const spot = close[index];
        light.intensity = spot ? look.intensity * spot.share : 0;
        if (spot) look.place(light, spot);
      });
    },
  };
}
