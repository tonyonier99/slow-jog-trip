import { CLUTTER } from "../city/cityConfig.js";
import { hash } from "../city/planMath.js";
import { QUALITY } from "../quality.js";
import { CURB_PARKING, STREET_PAINT } from "./streetPaintConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 57、86 條。
// 規則見 docs/技術規範.md 第 9 節第 108 條（"loose"：只停車、不畫格線）。
const PARKED_KINDS = Object.freeze(["bays", "loose"]);
const EMPTY = Object.freeze({ cars: Object.freeze([]), scooters: Object.freeze([]) });

function slotsOf({ from, to, pitch }) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const [dx, dz] = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
  const count = Math.floor(length / pitch);
  const yaw = Math.atan2(-dz, dx);
  return Array.from({ length: count }, (_, index) => ({ x: from[0] + dx * pitch * (index + 0.5), z: from[1] + dz * pitch * (index + 0.5), yaw }));
}

// 見 docs/技術規範.md 第 9 節第 163 條「招呼站混停」（mark.park 指定停哪一種；沒設照舊用格距認）。
function bayKind(mark) {
  if (mark.park) return CURB_PARKING.kinds[mark.park] ?? null;
  return Object.values(CURB_PARKING.kinds).find((kind) => kind.pitch === mark.pitch) ?? null;
}

// 規則見 docs/技術規範.md 第 9 節第 109 條（kind 有 tints 就每台挑一色、fixed: false 讓車型照一般車隨機；沒設照舊）。
const tintOf = (kind, salt) => (kind.tints ? kind.tints[Math.floor(hash(salt, CURB_PARKING.salt + 3) * kind.tints.length)] : kind.tint);

// 見 docs/技術規範.md 第 9 節第 226 條「機車」（kind.tints；沒設照舊用 CLUTTER.tints）。
function scooterTint(kind, salt) {
  const tints = kind.tints ?? CLUTTER.tints;
  return tints[Math.floor(hash(salt, CURB_PARKING.salt + 2) * tints.length)];
}

// 規則見 docs/技術規範.md 第 9 節第 131 條（saltShift）。
const carOf = (x, z, yaw, salt, kind) => ({ x, z, yaw, salt, model: kind.model, tint: tintOf(kind, salt), fixed: kind.fixed ?? true });

export function curbParkingOf(venueId) {
  if (QUALITY.id === "low") return EMPTY;
  const marks = (STREET_PAINT[venueId] ?? []).filter((mark) => PARKED_KINDS.includes(mark.kind) && bayKind(mark));
  const taken = (mark, index, kind, salt) => (mark.filled ? mark.filled.includes(index) : hash(salt, CURB_PARKING.salt) < kind.share);
  const filled = marks.flatMap((mark, row) => slotsOf(mark).map((slot, index) => ({ ...slot, kind: bayKind(mark), salt: row * 131 + index, index, mark })).filter(({ mark: from, index, kind, salt }) => taken(from, index, kind, salt)));
  const scooters = filled.filter(({ kind }) => kind.vehicle === "scooter").map(({ x, z, yaw, salt, kind }) => ({ x, z, yaw: yaw + Math.PI / 2 + (hash(salt, CURB_PARKING.salt + 1) - 0.5) * CURB_PARKING.wobble, tint: scooterTint(kind, salt) }));
  const cars = filled.filter(({ kind }) => kind.vehicle === "car").map(({ x, z, yaw, salt, kind }) => carOf(x, z, yaw, salt + (kind.saltShift ?? 0), kind));
  return { cars, scooters };
}
