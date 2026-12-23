import { FIRST_ODDS, GEAR, LOOK_CODE } from "../closet/closetConfig.js";
import { tonesOf } from "./carryConfig.js";
import { dollOf } from "./dollCast.js";

const SLOTS = Object.freeze(Object.keys(GEAR));
const BARE = Object.freeze(Object.fromEntries(SLOTS.map((slot) => [slot, null])));
const oneOf = (items, random) => items[Math.floor(random() * items.length)];

export const codeOf = ({ clothes, face, gear }) =>
  [face ? `${clothes}~${face}` : clothes, ...SLOTS.filter((slot) => gear[slot]).map((slot) => `${gear[slot].item}${gear[slot].tone}`)].join(".");

function gearFrom(words) {
  const found = words.map((word) => {
    const [, item, tone] = /^([a-z]+)(\d+)$/.exec(word);
    const slot = SLOTS.find((name) => Object.hasOwn(GEAR[name].items, item));
    return slot && Number(tone) < tonesOf(item).length ? [slot, Object.freeze({ item, tone: Number(tone) })] : null;
  }).filter(Boolean);
  return Object.freeze({ ...BARE, ...Object.fromEntries(found) });
}

export function outfitFrom(code) {
  if (typeof code !== "string" || !LOOK_CODE.test(code)) return null;
  const [who, ...words] = code.split(".");
  const [clothes, face = null] = who.split("~");
  return Object.freeze({ clothes, face, gear: gearFrom(words) });
}

const wornOf = (gear) => Object.freeze(SLOTS.filter((slot) => gear[slot]).map((slot) => Object.freeze({ item: gear[slot].item, tone: tonesOf(gear[slot].item)[gear[slot].tone] })));

function entryOf({ clothes, face }, { pieces, wholes }) {
  if (!face) return wholes.find((entry) => entry.id === clothes) ?? null;
  const body = pieces?.bodies.find((part) => part.id === clothes);
  const head = pieces?.faces.find((part) => part.id === face);
  return body && head && body.gender === head.gender ? dollOf(body, head, pieces.skin) : null;
}

export function personaOf(outfit, parts) {
  const entry = outfit && entryOf(outfit, parts);
  return entry ? Object.freeze({ ...entry, code: codeOf(outfit), worn: wornOf(outfit.gear) }) : null;
}

const someGear = (random) => Object.freeze(Object.fromEntries(SLOTS.map((slot) => {
  if (random() >= FIRST_ODDS[slot]) return [slot, null];
  const item = oneOf(Object.keys(GEAR[slot].items), random);
  return [slot, Object.freeze({ item, tone: Math.floor(random() * tonesOf(item).length) })];
})));

export function randomOutfit({ pieces, wholes }, random, gender = oneOf(["m", "f"], random)) {
  const mine = (list) => list.filter((part) => part.gender === gender);
  if (!pieces) return Object.freeze({ clothes: oneOf(mine(wholes), random).id, face: null, gear: BARE });
  return Object.freeze({ clothes: oneOf(mine(pieces.bodies), random).id, face: oneOf(mine(pieces.faces), random).id, gear: someGear(random) });
}
