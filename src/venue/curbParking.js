import { CLUTTER } from "../city/cityConfig.js";
import { hash } from "../city/planMath.js";
import { QUALITY } from "../quality.js";
import { CURB_PARKING, STREET_PAINT } from "./streetPaintConfig.js";

const PARKED_KINDS = Object.freeze(["bays", "loose"]);
const EMPTY = Object.freeze({ cars: Object.freeze([]), scooters: Object.freeze([]) });

function slotsOf({ from, to, pitch }) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const [dx, dz] = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
  const count = Math.floor(length / pitch);
  const yaw = Math.atan2(-dz, dx);
  return Array.from({ length: count }, (_, index) => ({ x: from[0] + dx * pitch * (index + 0.5), z: from[1] + dz * pitch * (index + 0.5), yaw }));
}

function bayKind(mark) {
  if (mark.park) return CURB_PARKING.kinds[mark.park] ?? null;
  return Object.values(CURB_PARKING.kinds).find((kind) => kind.pitch === mark.pitch) ?? null;
}

const tintOf = (kind, salt) => (kind.tints ? kind.tints[Math.floor(hash(salt, CURB_PARKING.salt + 3) * kind.tints.length)] : kind.tint);

function scooterTint(kind, salt) {
  const tints = kind.tints ?? CLUTTER.tints;
  return tints[Math.floor(hash(salt, CURB_PARKING.salt + 2) * tints.length)];
}

const modelOf = (kind, salt) => (kind.models ? kind.models[Math.floor(hash(salt, CURB_PARKING.salt + 5) * kind.models.length)] : kind.model);

const carOf = (x, z, yaw, salt, kind) => ({ x, z, yaw, salt, model: modelOf(kind, salt), tint: tintOf(kind, salt), fixed: kind.fixed ?? true });

export function curbParkingOf(venueId) {
  if (QUALITY.id === "low") return EMPTY;
  const marks = (STREET_PAINT[venueId] ?? []).filter((mark) => PARKED_KINDS.includes(mark.kind) && bayKind(mark));
  const taken = (mark, index, kind, salt) => (mark.filled ? mark.filled.includes(index) : hash(salt, CURB_PARKING.salt) < kind.share);
  const filled = marks.flatMap((mark, row) => slotsOf(mark).map((slot, index) => ({ ...slot, kind: bayKind(mark), salt: row * 131 + index, index, mark })).filter(({ mark: from, index, kind, salt }) => taken(from, index, kind, salt)));
  const scooters = filled.filter(({ kind }) => kind.vehicle === "scooter").map(({ x, z, yaw, salt, kind }) => ({ x, z, yaw: yaw + Math.PI / 2 + (hash(salt, CURB_PARKING.salt + 1) - 0.5) * CURB_PARKING.wobble, tint: scooterTint(kind, salt), ...(kind.keepTint ? { keepTint: true } : {}) }));
  const cars = filled.filter(({ kind }) => kind.vehicle === "car").map(({ x, z, yaw, salt, kind }) => carOf(x, z, yaw, salt + (kind.saltShift ?? 0), kind));
  return { cars, scooters };
}
