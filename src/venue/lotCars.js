import * as THREE from "three";
import { CARS, CITY, CLUTTER, INSTANCES } from "../city/cityConfig.js";
import { bumpers } from "../city/parkedCars.js";
import { buildLotCars } from "./lotCarModel.js";
import { yawOf } from "../city/furniturePlacement.js";
import { placeInstances } from "../city/instances.js";
import { clutterParts } from "../city/streetClutter.js";
import { hash } from "../city/planMath.js";
import { QUALITY, thinned } from "../quality.js";
import { stallsOf } from "./lotDetail.js";
import { LOT_CAR_LOOK, LOT_PARKED } from "./surroundConfig.js";

const share = () => LOT_PARKED[CITY.venue] ?? null;

function stallFrame(stall, index) {
  const [x, z] = stall.at(0, 0);
  const [fx, fz] = stall.at(0, 1);
  const length = Math.hypot(fx - x, fz - z) || 1;
  const flip = hash(index, LOT_PARKED.salt + 1) < LOT_PARKED.flip ? Math.PI : 0;
  return { x, z, yaw: yawOf([fx - x, fz - z]) + flip, across: [-(fz - z) / length, (fx - x) / length] };
}

const clearOfTrees = (plan, x, z) => plan.points.every((point) => point.kind !== "tree" || Math.hypot(point.at[0] - x, point.at[1] - z) > LOT_PARKED.treeClear);

export function lotParkingOf(plan) {
  const odds = share();
  if (!odds) return { cars: [], scooters: [] };
  const filled = stallsOf(plan).map((stall, index) => ({ ...stallFrame(stall, index), index, roll: hash(index, LOT_PARKED.salt) })).filter(({ x, z }) => clearOfTrees(plan, x, z));
  const cars = thinned(filled.filter((spot) => spot.roll < odds.car), QUALITY.id === "low" ? QUALITY.crowd : 1).map(({ x, z, yaw, index }) => ({
    x, z, yaw, salt: index, model: hash(index, LOT_PARKED.salt + 2) < CARS.vanShare ? "van" : "sedan", tint: LOT_CAR_LOOK.tints[Math.floor(hash(index, LOT_PARKED.salt + 3) * LOT_CAR_LOOK.tints.length)],
  }));
  const scooters = QUALITY.id === "low" ? [] : filled.filter((spot) => spot.roll >= odds.car && spot.roll < odds.car + odds.scooter).flatMap(({ x, z, yaw, across, index }) =>
    Array.from({ length: LOT_PARKED.scooters }, (_, slot) => {
      const offset = (slot - (LOT_PARKED.scooters - 1) / 2) * LOT_PARKED.scooterGap;
      return { x: x + across[0] * offset, z: z + across[1] * offset, yaw: yaw + (hash(index * 7 + slot, LOT_PARKED.salt + 4) - 0.5) * 0.2, tint: CLUTTER.tints[Math.floor(hash(index * 7 + slot, LOT_PARKED.salt + 5) * CLUTTER.tints.length)] };
    }));
  return { cars, scooters };
}

export function buildLotParking(plan) {
  const { cars, scooters } = lotParkingOf(plan);
  const group = new THREE.Group();
  if (cars.length > 0) group.add(buildLotCars(cars));
  if (scooters.length > 0) group.add(placeInstances(clutterParts("scooter"), scooters, { castShadow: true, range: INSTANCES.clutterRange, shadowReach: INSTANCES.smallShadowReach }));
  return group;
}

export const lotParkingBlockers = (plan) => {
  const { cars, scooters } = lotParkingOf(plan);
  return [...cars.flatMap(bumpers), ...scooters.map(({ x, z }) => ({ x, z, radius: LOT_PARKED.scooterGap / 2 }))];
};
