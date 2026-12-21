import { CITY, CLUTTER } from "../city/cityConfig.js";
import { yawOf } from "../city/furniturePlacement.js";
import { hash } from "../city/planMath.js";
import { QUALITY, thinned } from "../quality.js";
import { stallsOf } from "./lotDetail.js";
import { LOT_CAR, LOT_CAR_LOOK, LOT_PARKED } from "./surroundConfig.js";
import { curbParkingOf } from "./curbParking.js";
import { withCarModel } from "../city/vehicleChoice.js";

const share = () => LOT_PARKED[CITY.venue] ?? null;
const MODELS = Object.entries(LOT_CAR.models);
const TOTAL_WEIGHT = MODELS.reduce((sum, [, spec]) => sum + spec.weight, 0);

function modelOf(roll) {
  let left = roll * TOTAL_WEIGHT;
  return (MODELS.find(([, spec]) => (left -= spec.weight) < 0) ?? MODELS[MODELS.length - 1])[0];
}

const BUMPERS = 2;
const spread = (count) => Array.from({ length: count }, (_, index) => -1 + (2 * index) / (count - 1));

function bumpers({ x, z, yaw, model, length: fixedLength, width: fixedWidth }) {
  const [length, width] = fixedLength ? [fixedLength, fixedWidth] : LOT_CAR.models[model].size;
  const reach = length / 2 - width / 2;
  return spread(share()?.bumpers ?? BUMPERS).map((end) => ({ x: x + Math.cos(yaw) * end * reach, z: z - Math.sin(yaw) * end * reach, radius: width / 2 }));
}

function stallFrame(stall, index) {
  const [x, z] = stall.at(0, 0);
  const [fx, fz] = stall.along ? stall.at(1, 0) : stall.at(0, 1);
  const length = Math.hypot(fx - x, fz - z) || 1;
  const flip = hash(index, LOT_PARKED.salt + 1) < LOT_PARKED.flip ? Math.PI : 0;
  return { x, z, yaw: yawOf([fx - x, fz - z]) + flip, across: [-(fz - z) / length, (fx - x) / length] };
}

const clearOfTrees = (plan, x, z) => plan.points.every((point) => point.kind !== "tree" || Math.hypot(point.at[0] - x, point.at[1] - z) > LOT_PARKED.treeClear);

export function lotParkingOf(plan) {
  const odds = share();
  if (!odds) return { cars: [], scooters: [] };
  const filled = stallsOf(plan).filter((stall) => QUALITY.id !== "low" || stall.lowCars).map((stall, index) => ({ ...stallFrame(stall, index), index, roll: hash(index, LOT_PARKED.salt) })).filter(({ x, z }) => clearOfTrees(plan, x, z));
  const cars = thinned(filled.filter((spot) => spot.roll < odds.car), QUALITY.id === "low" ? QUALITY.crowd : 1).map(({ x, z, yaw, index }) => ({
    x, z, yaw, salt: index, model: modelOf(hash(index, LOT_PARKED.salt + 2)), tint: LOT_CAR_LOOK.tints[Math.floor(hash(index, LOT_PARKED.salt + 3) * LOT_CAR_LOOK.tints.length)],
  }));
  const scooters = QUALITY.id === "low" ? [] : filled.filter((spot) => spot.roll >= odds.car && spot.roll < odds.car + odds.scooter).flatMap(({ x, z, yaw, across, index }) =>
    Array.from({ length: LOT_PARKED.scooters }, (_, slot) => {
      const offset = (slot - (LOT_PARKED.scooters - 1) / 2) * LOT_PARKED.scooterGap;
      return { x: x + across[0] * offset, z: z + across[1] * offset, yaw: yaw + (hash(index * 7 + slot, LOT_PARKED.salt + 4) - 0.5) * 0.2, tint: CLUTTER.tints[Math.floor(hash(index * 7 + slot, LOT_PARKED.salt + 5) * CLUTTER.tints.length)] };
    }));
  const curb = curbParkingOf(CITY.venue);
  const all = [...cars, ...curb.cars];
  return { cars: CITY.vehicles ? all.map((car) => withCarModel(car, car.salt)) : all, scooters: [...scooters, ...curb.scooters] };
}

export const lotParkingBlockers = (plan) => {
  const { cars, scooters } = lotParkingOf(plan);
  return [...cars.flatMap(bumpers), ...scooters.map(({ x, z }) => ({ x, z, radius: LOT_PARKED.scooterGap / 2 }))];
};
