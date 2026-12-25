import * as THREE from "three";
import { asDrawn } from "./buildingLooks.js";
import { CITY, DETAIL } from "./cityConfig.js";
import { createDressStore } from "./houseParts/dressStore.js";

const REACH = { radius: CITY.detailReach?.radius ?? DETAIL.radius, keep: CITY.detailReach?.keep ?? DETAIL.keep };

const keyOf = (cx, cz) => `${cx},${cz}`;
const cellOf = (value) => Math.floor(value / DETAIL.cell);

function groupByCell(buildings) {
  const cells = new Map();
  buildings.map(asDrawn).forEach((building) => {
    const [x, z] = building.named?.detailAt ?? building.center;
    const key = keyOf(cellOf(x), cellOf(z));
    cells.set(key, [...(cells.get(key) ?? []), building]);
  });
  return cells;
}

function wantedKeys(player) {
  const reach = Math.ceil(REACH.radius / DETAIL.cell);
  const [cx, cz] = [cellOf(player.x), cellOf(player.z)];
  const keys = [];
  for (let dx = -reach; dx <= reach; dx += 1) {
    for (let dz = -reach; dz <= reach; dz += 1) {
      const centre = [(cx + dx + 0.5) * DETAIL.cell, (cz + dz + 0.5) * DETAIL.cell];
      const distance = Math.hypot(centre[0] - player.x, centre[1] - player.z);
      if (distance <= REACH.radius) keys.push({ key: keyOf(cx + dx, cz + dz), centre, distance });
    }
  }
  return keys.sort((a, b) => a.distance - b.distance);
}

export function createDetailCells(buildings, start, obstacles, store = createDressStore()) {
  const group = new THREE.Group();
  const byCell = groupByCell(buildings);
  const built = new Map();
  let job = null;

  function dropFar(player) {
    built.forEach((entry, key) => {
      if (Math.hypot(entry.centre[0] - player.x, entry.centre[1] - player.z) <= REACH.keep) return;
      group.remove(entry.object);
      entry.object.children.forEach((child) => child.geometry.dispose());
      obstacles.delete(key);
      store.delete(key);
      built.delete(key);
    });
  }

  function nextJob(player) {
    const next = wantedKeys(player).find(({ key }) => !built.has(key) && byCell.has(key));
    return next ? { ...next, work: start(byCell.get(next.key)) } : null;
  }

  function update(player) {
    dropFar(player);
    job = job ?? nextJob(player);
    if (!job || !job.work.advance(performance.now() + DETAIL.buildMs)) return;
    const done = job.work.finish();
    group.add(done.object);
    built.set(job.key, { object: done.object, centre: job.centre });
    obstacles.set(job.key, done.obstacles);
    store.set(job.key, done.dress);
    job = null;
  }

  return { group, update };
}
