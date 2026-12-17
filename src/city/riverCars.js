// 規則見 docs/技術規範.md 第 9 節第 56 條。
import { CARS, CITY } from "./cityConfig.js";
import { bumpers } from "./parkedCars.js";
import { hash } from "./planMath.js";
import { promenadeSpot as spot } from "./promenadePlan.js";
import { RIVER_CARS as R } from "./riverDressConfig.js";
import { withCarModel } from "./vehicleChoice.js";

const yawAlong = ([dx, dz]) => Math.atan2(-dz, dx);

function slotsOf(piece) {
  const first = Math.ceil(piece.start / CARS.slot);
  const last = Math.floor((piece.start + piece.length) / CARS.slot);
  return Array.from({ length: Math.max(0, last - first + 1) }, (_, index) => first + index).map((mark) => ({ mark, s: mark * CARS.slot - piece.start })).filter(({ s }) => s >= 0 && s < piece.length);
}

function carsOf(piece, share, probe) {
  const t = piece.near + CARS.width / 2 + CARS.kerbGap;
  return slotsOf(piece).flatMap(({ mark, s }) => {
    const salt = mark * 31 + (piece.side === "left" ? 0 : 17);
    if (hash(salt, R.salt) >= share) return [];
    const [x, z] = spot(piece.frame, s, t);
    const flip = hash(salt, R.salt + 1) < R.flipShare ? Math.PI : 0;
    const base = { x, z, yaw: yawAlong(piece.frame.along) + flip, tint: R.tints[Math.floor(hash(salt, R.salt + 2) * R.tints.length)], model: R.models[Math.floor(hash(salt, R.salt + 3) * R.models.length)] };
    const car = CITY.vehicles ? withCarModel(base, salt) : base;
    const clear = bumpers(car).every((bumper) => probe.onRoadSurface(bumper.x, bumper.z) && !probe.inBuilding(bumper.x, bumper.z) && !probe.onDeck(bumper.x, bumper.z));
    return clear ? [car] : [];
  });
}

export function planRiverCars(promenade, probe) {
  if (!promenade || !R.on) return { cars: [], obstacles: [] };
  const cars = promenade.pieces.filter((piece) => piece.near !== null && R.share[piece.styleId]).flatMap((piece) => carsOf(piece, R.share[piece.styleId], probe));
  return { cars, obstacles: cars.flatMap(bumpers) };
}
