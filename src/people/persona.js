import { FIRST_ODDS, GEAR, LOOK_CODE } from "../closet/closetConfig.js";
import { tonesOf } from "./carryConfig.js";
import { dollOf, mixOf } from "./dollCast.js";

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

export function halvesOf(clothes, pieces) {
  const [topId, lowId = topId] = clothes.split("+");
  const top = pieces?.tops.find((part) => part.id === topId);
  const low = pieces?.lows.find((part) => part.id === lowId);
  return top?.lows.includes(low?.id) ? { top, low } : null;
}

export const clothesOf = (top, low) => `${top.id}+${low.id}`;

export function lowUnder(top, wanted, pieces) {
  const id = [wanted, top.id].find((name) => top.lows.includes(name)) ?? top.lows[0];
  return pieces.lows.find((low) => low.id === id);
}

function bodyOf(clothes, face, pieces) {
  const halves = halvesOf(clothes, pieces);
  if (halves) return mixOf(pieces, { ...halves, look: halves.top.looks.find((look) => halves.low.looks.includes(look)) ?? halves.top.looks[0] }, face);
  const whole = pieces.bodies.find((part) => part.id === clothes);
  return whole ? dollOf(whole, face, pieces.skin) : null;
}

function entryOf({ clothes, face }, { pieces, wholes }) {
  if (!face) return wholes.find((entry) => entry.id === clothes) ?? null;
  const head = pieces?.faces.find((part) => part.id === face);
  const entry = head ? bodyOf(clothes, head, pieces) : null;
  return entry?.gender === head?.gender ? entry : null;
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

function someClothes(mine, pieces, random) {
  const split = new Set(pieces.tops.map(({ id }) => id));
  const picked = oneOf([...mine(pieces.tops), ...mine(pieces.bodies).filter(({ id }) => !split.has(id))], random);
  return split.has(picked.id) ? clothesOf(picked, lowUnder(picked, oneOf(picked.lows, random), pieces)) : picked.id;
}

export function randomOutfit({ pieces, wholes }, random, gender = oneOf(["m", "f"], random)) {
  const mine = (list) => list.filter((part) => part.gender === gender);
  if (!pieces) return Object.freeze({ clothes: oneOf(mine(wholes), random).id, face: null, gear: BARE });
  return Object.freeze({ clothes: someClothes(mine, pieces, random), face: oneOf(mine(pieces.faces), random).id, gear: someGear(random) });
}
