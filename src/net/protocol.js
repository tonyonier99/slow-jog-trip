import { LOOK_CODE } from "../closet/closetConfig.js";
import { ACTIVITY, ARM_POSE, PEOPLE } from "../config.js";
import { unit } from "../vec3.js";
import { NET } from "./netConfig.js";
import { nicknameFor } from "./nickname.js";

const DEG = Math.PI / 180;
const TURN = Math.PI * 2;
const MODES = Object.freeze(Object.keys(ACTIVITY.labels));
const SIDES = Object.freeze(Object.keys(ARM_POSE.sides));
const FINGERS = Object.freeze(Object.keys(ARM_POSE.hand.fingers));
const BENDS = Object.freeze(["spread", "knuckle", "middle", "tip"]);
const LIMB_NUMBERS = 6;
const PALM_AXES = 6;
const THUMB_AT = PALM_AXES + FINGERS.length * BENDS.length;
const HAND_NUMBERS = THUMB_AT + 5;
const LARGEST_PART = 4;
const ID = /^[a-z0-9]{8,32}$/;
const NO_ARM = Object.freeze({ limb: null, palm: null });

const rounded = (value, places) => Number(value.toFixed(places));
const isRecord = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
const wrapped = (yaw) => yaw - TURN * Math.round(yaw / TURN);
const within = (value, least, most) => Math.min(most, Math.max(least, value));
const bent = (radians, [least, most]) => within(radians, least * DEG, most * DEG);
const vectorAt = (numbers, from) => unit(numbers.slice(from, from + 3));

function packedHand(hand) {
  return [...hand.y, ...hand.z, ...FINGERS.flatMap((name) => BENDS.map((bend) => hand.fingers[name][bend])), ...hand.thumb.aim, hand.thumb.middle, hand.thumb.tip];
}

function packedSide(side) {
  if (!side || side.trust < NET.armTrust || !side.upper) return 0;
  const hand = side.hand && side.hand.trust >= NET.armTrust ? packedHand(side.hand) : [];
  return [...side.upper, ...side.fore, ...hand].map((value) => rounded(value, NET.places.parts));
}

export function encodeState({ id, name, lookId, colors, x, z, yaw, speed, cadence, mode, arms, sentMs }) {
  const { meters, radians } = NET.places;
  return JSON.stringify({
    v: NET.version,
    k: "s",
    id,
    n: name,
    l: lookId,
    c: colors,
    p: [rounded(x, meters), rounded(z, meters), rounded(yaw, radians), rounded(speed, meters), Math.round(cadence)],
    m: MODES.indexOf(mode),
    a: SIDES.map((side) => packedSide(arms?.[side])),
    t: Math.round(sentMs),
  });
}

export const encodeBye = (id) => JSON.stringify({ v: NET.version, k: "b", id });

function palmFrom(numbers) {
  const { limitsDeg } = ARM_POSE.hand;
  const [y, z, aim] = [vectorAt(numbers, 0), vectorAt(numbers, 3), vectorAt(numbers, THUMB_AT)];
  if (!y || !z || !aim) return null;
  const fingers = Object.fromEntries(
    FINGERS.map((name, finger) => [name, Object.fromEntries(BENDS.map((bend, index) => [bend, bent(numbers[PALM_AXES + finger * BENDS.length + index], limitsDeg[bend])]))]),
  );
  return { y, z, fingers, thumb: { aim, middle: bent(numbers[THUMB_AT + 3], limitsDeg.thumb), tip: bent(numbers[THUMB_AT + 4], limitsDeg.thumb) } };
}

function armFrom(packed) {
  if (!Array.isArray(packed) || ![LIMB_NUMBERS, LIMB_NUMBERS + HAND_NUMBERS].includes(packed.length)) return NO_ARM;
  if (!packed.every((value) => Number.isFinite(value) && Math.abs(value) <= LARGEST_PART)) return NO_ARM;
  const [upper, fore] = [vectorAt(packed, 0), vectorAt(packed, 3)];
  if (!upper || !fore) return NO_ARM;
  return { limb: { upper, fore }, palm: packed.length > LIMB_NUMBERS ? palmFrom(packed.slice(LIMB_NUMBERS)) : null };
}

function armsFrom(packed) {
  const sides = SIDES.map((_, index) => armFrom(Array.isArray(packed) ? packed[index] : null));
  const pick = (field) => Object.fromEntries(SIDES.map((side, index) => [side, sides[index][field]]));
  return { limbs: pick("limb"), palms: pick("palm") };
}

function coloursFrom(raw) {
  if (!isRecord(raw)) return {};
  return Object.fromEntries(PEOPLE.tint.parts.filter((part) => PEOPLE.tint.colors[part].includes(raw[part])).map((part) => [part, raw[part]]));
}

function stateFrom(data) {
  const place = data.p;
  if (!Array.isArray(place) || place.length !== 5 || !place.every(Number.isFinite)) return null;
  const [x, z, yaw, speed, cadence] = place;
  if (Math.abs(x) > NET.reachMeters || Math.abs(z) > NET.reachMeters) return null;
  if (typeof data.l !== "string" || !LOOK_CODE.test(data.l) || !Number.isInteger(data.m) || !MODES[data.m] || !Number.isFinite(data.t)) return null;
  return {
    kind: "state",
    id: data.id,
    name: nicknameFor(data.n, data.id),
    lookId: data.l,
    colors: coloursFrom(data.c),
    x,
    z,
    yaw: wrapped(yaw),
    speed: within(speed, 0, NET.topSpeed),
    cadence: within(cadence, 0, NET.topCadence),
    mode: MODES[data.m],
    arms: armsFrom(data.a),
    sentMs: data.t,
  };
}

function parsed(raw) {
  if (typeof raw !== "string" || raw.length > NET.maxBytes) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function decode(raw) {
  const data = parsed(raw);
  if (!isRecord(data) || data.v !== NET.version || typeof data.id !== "string" || !ID.test(data.id)) return null;
  if (data.k === "b") return { kind: "bye", id: data.id };
  return data.k === "s" ? stateFrom(data) : null;
}
