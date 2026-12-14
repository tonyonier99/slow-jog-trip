import { INFILL } from "./cityConfig.js";
import { hash, segmentsOf } from "./planMath.js";
import { profileOf } from "./roadProfile.js";

const SIDES = Object.freeze([-1, 1]);
const cellKey = (x, z) => `${Math.floor(x / INFILL.cell)},${Math.floor(z / INFILL.cell)}`;

function lotSamples(front, dir, normal, width, depth) {
  const samples = [];
  for (let across = -width / 2 + INFILL.inset; across <= width / 2 - INFILL.inset + 0.01; across += INFILL.cell) {
    for (let back = INFILL.inset; back <= depth - INFILL.inset + 0.01; back += INFILL.cell) {
      samples.push([front[0] + dir[0] * across + normal[0] * back, front[1] + dir[1] * across + normal[1] * back]);
    }
  }
  return samples;
}

function lotRing(front, dir, normal, width, depth) {
  const corner = (across, back) => [front[0] + dir[0] * across + normal[0] * back, front[1] + dir[1] * across + normal[1] * back];
  return [corner(-width / 2, 0), corner(width / 2, 0), corner(width / 2, depth), corner(-width / 2, depth)].map(([x, z]) => [Math.round(x * 10) / 10, Math.round(z * 10) / 10]);
}

function lotsAlong(road, roadIndex, profile) {
  const lots = [];
  const setback = profile.carriage / 2 + profile.sidewalk + INFILL.gap;
  const [lowLevels, highLevels] = INFILL.levels[road.class];
  segmentsOf(road.line).forEach(([a, b], segmentIndex) => {
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (length < INFILL.width[0]) return;
    const dir = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
    SIDES.forEach((side) => {
      const normal = [-dir[1] * side, dir[0] * side];
      let travelled = 0;
      for (let lot = 0; travelled < length; lot += 1) {
        const salt = roadIndex * 31 + segmentIndex * 7 + lot * 3 + side;
        const width = INFILL.width[0] + hash(salt, 1) * (INFILL.width[1] - INFILL.width[0]);
        if (travelled + width > length) break;
        const along = travelled + width / 2;
        const front = [a[0] + dir[0] * along + normal[0] * setback, a[1] + dir[1] * along + normal[1] * setback];
        const depth = INFILL.depth[0] + hash(salt, 2) * (INFILL.depth[1] - INFILL.depth[0]);
        lots.push({ owner: `${roadIndex}:${segmentIndex}:${side}`, front, dir, normal, width, depth, levels: lowLevels + Math.floor(hash(salt, 3) * (highLevels - lowLevels + 1)) });
        travelled += width;
      }
    });
  });
  return lots;
}

const wanted = (road, only) => !only || (only.classes.includes(road.class) && Boolean(road.name));

export function withInfill(plan, probe, only = null) {
  const limit = plan.size / 2 - INFILL.edge;
  const tooClose = ([x, z]) => only !== null && Math.hypot(x, z) < only.beyond;
  const taken = new Map();
  const blocked = ([x, z]) =>
    Math.abs(x) > limit || Math.abs(z) > limit || probe.inBuilding(x, z) || probe.onRoadSurface(x, z) || probe.inWater(x, z) || probe.inOpenArea(x, z);
  const added = [];
  plan.roads.forEach((road, roadIndex) => {
    const profile = profileOf(road);
    if (!profile || !INFILL.levels[road.class] || !wanted(road, only)) return;
    lotsAlong(road, roadIndex, profile).forEach(({ owner, front, dir, normal, width, depth, levels }) => {
      const samples = lotSamples(front, dir, normal, width, depth);
      if (samples.some(blocked) || samples.some(tooClose) || samples.some(([x, z]) => (taken.get(cellKey(x, z)) ?? owner) !== owner)) return;
      samples.forEach(([x, z]) => taken.set(cellKey(x, z), owner));
      added.push({ levels, name: null, use: "infill", ring: lotRing(front, dir, normal, width, depth) });
    });
  });
  return { ...plan, buildings: [...plan.buildings, ...added] };
}
