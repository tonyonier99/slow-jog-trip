import * as THREE from "three";
import { CITY_LIGHTS, FURNITURE } from "./cityConfig.js";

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

export function createCityLamps(lamps, glows) {
  const cells = new Map();
  const poleTop = FURNITURE.lampHeight - CITY_LIGHTS.lampDrop;
  const spots = [...lamps.map(({ x, z }) => ({ x, z, y: poleTop, share: 1 })), ...glows];
  spots.forEach((spot) => {
    const key = `${cellOf(spot.x)},${cellOf(spot.z)}`;
    if (!cells.has(key)) cells.set(key, []);
    cells.get(key).push(spot);
  });
  const lights = Array.from({ length: CITY_LIGHTS.count }, () => new THREE.PointLight(CITY_LIGHTS.color, 0, CITY_LIGHTS.reach, CITY_LIGHTS.decay));
  const group = new THREE.Group();
  group.visible = false;
  lights.forEach((light) => group.add(light));

  let level = 0;
  let aimed = null;
  return {
    group,
    setIntensity(intensity) {
      level = intensity > 0 ? CITY_LIGHTS.intensity : 0;
      group.visible = level > 0 && spots.length > 0;
      aimed = null;
    },
    follow(player) {
      if (!group.visible) return;
      if (aimed && Math.hypot(player.x - aimed.x, player.z - aimed.z) < CITY_LIGHTS.refresh) return;
      aimed = { x: player.x, z: player.z };
      const close = nearestSpots(cells, player.x, player.z);
      lights.forEach((light, index) => {
        const spot = close[index];
        light.intensity = spot ? level * spot.share : 0;
        if (spot) light.position.set(spot.x, spot.y, spot.z);
      });
    },
  };
}
