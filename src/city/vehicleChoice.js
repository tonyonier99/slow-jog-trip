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

const { steer, leaning } = VEHICLES.pose;
const around = (salt, shift) => hash(salt, VEHICLES.salt + shift) * 2 - 1;

function steerOf(salt) {
  if (hash(salt, VEHICLES.salt + 21) < steer.locked) return steer.middle + steer.reach;
  return steer.middle + Math.round(around(salt, 22) * steer.loose);
}

function posed({ x, z, yaw = 0 }, salt) {
  const along = around(salt, 23) * VEHICLES.pose.along;
  const turned = yaw + around(salt, 24) * VEHICLES.pose.yaw;
  const roll = hash(salt, VEHICLES.salt + 25) < leaning.share ? { roll: leaning.roll } : {};
  return { x: x + Math.cos(yaw) * along, z: z - Math.sin(yaw) * along, yaw: turned, ...roll };
}

export function withScooterModel({ tints = VEHICLES.scooterTints, ...scooter }) {
  const salt = Math.round(scooter.x * 7.1) * 131 + Math.round(scooter.z * 5.3);
  const model = scooter.model ?? weighted(SCOOTER_ENTRIES, hash(salt, VEHICLES.salt + 2));
  const tint = scooter.keepTint ? scooter.tint : pick(tints, hash(salt, VEHICLES.salt + 3));
  return { ...scooter, ...posed(scooter, salt), model, tint, layer: accessoriesOf(salt) + steer.unit * steerOf(salt) };
}
