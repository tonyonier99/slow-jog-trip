import { hash } from "./planMath.js";
import { VEHICLES } from "./vehicleConfig.js";

function weighted(entries, roll) {
  const total = entries.reduce((sum, [, spec]) => sum + spec.weight, 0);
  let left = roll * total;
  return (entries.find(([, spec]) => (left -= spec.weight) < 0) ?? entries[entries.length - 1])[0];
}

const CAR_ENTRIES = Object.entries(VEHICLES.cars);
const SCOOTER_ENTRIES = Object.entries(VEHICLES.scooters);
const pick = (list, roll) => list[Math.floor(roll * list.length) % list.length];

export function withCarModel(car, salt) {
  const model = car.fixed ? car.model : weighted(CAR_ENTRIES, hash(salt, VEHICLES.salt));
  const { length, width } = VEHICLES.cars[model];
  const tint = model === "truck" && !car.fixed ? pick(VEHICLES.truckTints, hash(salt, VEHICLES.salt + 1)) : car.tint;
  return { ...car, model, length, width, tint };
}

const ACCESSORY_ODDS = Object.values(VEHICLES.accessories);

const accessoriesOf = (salt) => ACCESSORY_ODDS.reduce((mask, odds, bit) => (hash(salt, VEHICLES.salt + 4 + bit) < odds ? mask + 2 ** bit : mask), 0);

export function withScooterModel({ tints = VEHICLES.scooterTints, ...scooter }) {
  const salt = Math.round(scooter.x * 7.1) * 131 + Math.round(scooter.z * 5.3);
  const model = scooter.model ?? weighted(SCOOTER_ENTRIES, hash(salt, VEHICLES.salt + 2));
  const tint = scooter.keepTint ? scooter.tint : pick(tints, hash(salt, VEHICLES.salt + 3));
  return { ...scooter, model, tint, layer: accessoriesOf(salt) };
}
