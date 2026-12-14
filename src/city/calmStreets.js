import { CALM } from "./cityConfig.js";
import { bumpers } from "./parkedCars.js";
import { districtFinder } from "./districts/index.js";
import { cleanRing, ringCenter } from "./planMath.js";
import { profileOf } from "./roadProfile.js";

const keyOf = (x, z) => `${Math.floor(x / CALM.cell)},${Math.floor(z / CALM.cell)}`;

function calmTest(buildings) {
  const cells = new Set();
  buildings
    .filter((building) => building.district?.calm === true)
    .forEach(({ center: [x, z] }) => {
      for (let dx = -1; dx <= 1; dx += 1) for (let dz = -1; dz <= 1; dz += 1) cells.add(keyOf(x + dx * CALM.cell, z + dz * CALM.cell));
    });
  return ({ x, z }) => cells.has(keyOf(x, z));
}

const sameSpot = (a, b) => Math.hypot(a.x - b.x, a.z - b.z) < CALM.match;

export function calmStreets(buildings, placed, parked) {
  const calm = calmTest(buildings);
  const gone = placed.poles.filter(calm);
  const cars = parked.cars.filter((car) => !calm(car));
  const keep = (item) => !calm(item);
  return {
    placed: {
      ...placed,
      poles: placed.poles.filter(keep),
      wires: placed.wires.filter(([from, to]) => keep(from) && keep(to)),
      obstacles: placed.obstacles.filter((obstacle) => !gone.some((item) => sameSpot(item, obstacle))),
    },
    parked: { cars, obstacles: cars.flatMap(bumpers) },
  };
}

function pavedPieces(road, calm) {
  const profile = profileOf(road);
  if (!profile?.drivable || !CALM.classes.includes(road.class)) return [road];
  const width = Math.max(profile.width, profile.carriage + 2 * profile.sidewalk);
  const pieces = [];
  road.line.slice(1).forEach((point, index) => {
    const from = road.line[index];
    const quiet = calm({ x: (from[0] + point[0]) / 2, z: (from[1] + point[1]) / 2 });
    const last = pieces.at(-1);
    if (last && last.quiet === quiet) last.line.push(point);
    else pieces.push({ quiet, line: [from, point] });
  });
  return pieces.map(({ quiet, line }) => (quiet ? { ...road, class: CALM.surface, width, lanes: null, line } : { ...road, line }));
}

function surveyedSpots(plan, skipped) {
  const districtAt = districtFinder(plan);
  return plan.buildings
    .filter((building) => !skipped.includes(building))
    .map((building) => ({ building, ring: cleanRing(building.ring) }))
    .filter(({ ring }) => ring.length >= CALM.minRing)
    .map(({ building, ring }) => ({ center: ringCenter(ring), district: districtAt(ringCenter(ring), building) }));
}

export function withPavedStreets(plan, skipped) {
  const calm = calmTest(surveyedSpots(plan, skipped));
  return { ...plan, roads: plan.roads.flatMap((road) => pavedPieces(road, calm)) };
}
