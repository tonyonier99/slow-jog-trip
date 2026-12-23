import * as THREE from "three";
import { PEOPLE } from "../config.js";
import { DOLL } from "./dollConfig.js";

const isId = (value) => typeof value === "string" && /^[a-z0-9_]+$/.test(value);
const isColor = (value) => typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);
const isPart = (part, looks) => isId(part?.id) && ["m", "f"].includes(part.gender) && (looks ? PEOPLE.lookOrder.includes(part.look) : isColor(part.skin));
const areLooks = (looks) => Array.isArray(looks) && looks.length > 0 && looks.every((look) => PEOPLE.lookOrder.includes(look));
const isTint = (tint, parts) => parts.every((part) => isColor(tint?.[part]));
const isRoom = (room) => Array.isArray(room) && room.length > 1 && room.every((row) => row.length === room[0].length && row.length > 0 && row.every(Number.isFinite));
const isHalf = (half, parts) => isId(half?.id) && ["m", "f"].includes(half.gender) && areLooks(half.looks) && isTint(half.tint, parts);
let pieces = null;

function mixable({ tops, lows, waist }) {
  if (!lows?.every((low) => isHalf(low, ["bottom", "shoes"]) && isId(low.frame)) || !(waist?.step > 0) || !Number.isFinite(waist.from)) return false;
  const known = new Set(lows.map(({ id }) => id));
  return Boolean(tops?.every((top) => isHalf(top, ["top"]) && isRoom(top.room) && isRoom([top.hem, top.hem]) && top.lows?.length > 0 && top.lows.every((id) => known.has(id))));
}

async function readPieces() {
  const response = await fetch(PEOPLE.folder + DOLL.list).catch((error) => {
    throw new Error(`紙娃娃清單連不上（${error.message}）`);
  });
  if (!response.ok) throw new Error(`紙娃娃清單讀取失敗（${response.status}）`);
  const list = await response.json().catch(() => {
    throw new Error("紙娃娃清單不是合法的 JSON");
  });
  const sound = list?.bodies?.every((part) => isPart(part, true)) && list.faces?.every((part) => isPart(part, false)) && ["m", "f"].every((gender) => isColor(list.skin?.[gender]));
  if (!sound) throw new Error("紙娃娃清單的內容不對");
  if (!mixable(list)) throw new Error("混搭清單的內容不對");
  return Object.freeze(list);
}

export function loadPieces() {
  pieces ??= readPieces().catch((error) => {
    pieces = null;
    throw error;
  });
  return pieces;
}

function shuffled(list, random) {
  const left = [...list];
  return list.map(() => left.splice(Math.floor(random() * left.length), 1)[0]);
}

const linear = (hex) => new THREE.Color(hex).toArray();

function faced(clothes, face, standard) {
  const [from, to] = [linear(standard[clothes.gender]), linear(face.skin)];
  return { ...clothes, id: `${clothes.id}~${face.id}`, age: "adult", eastAsian: true, skin: face.skin, skinShift: Object.freeze(to.map((value, channel) => value / from[channel])) };
}

export const dollOf = (body, face, standard) => Object.freeze({ ...faced(body, face, standard), doll: Object.freeze({ body: body.id, face: face.id }) });

export function mixOf(list, { top, low, look }, face) {
  const whole = list.bodies.find(({ id }) => id === top.id);
  const clothes = { id: `${top.id}+${low.id}`, gender: top.gender, look, warm: false, label: `${top.label}＋${low.label}`, tint: Object.freeze({ ...top.tint, ...low.tint }) };
  return Object.freeze({
    ...faced(clothes, face, list.skin),
    masks: Object.freeze({ [PEOPLE.tint.material]: `${DOLL.masks.top}${top.id}.png`, [DOLL.low]: `${DOLL.masks.low}${low.id}.png` }),
    fit: Object.freeze({ room: top.room, hem: top.hem, waist: list.waist }),
    doll: Object.freeze({ top: top.id, low: low.id, frame: low.frame, face: face.id }),
    spare: whole && dollOf(whole, face, list.skin),
  });
}

const plain = (entry) => entry.eastAsian && entry.age === "adult" && !entry.warm && !entry.only && DOLL.looks.includes(entry.look);

function rackFor(list, gender, look) {
  const split = new Set(list.tops.map(({ id }) => id));
  const tops = list.tops.filter((top) => top.gender === gender && top.looks.includes(look)).map((top) => ({ gender, look, top }));
  const wholes = list.bodies.filter((body) => body.gender === gender && body.look === look && !split.has(body.id)).map((whole) => ({ gender, look, whole }));
  return [...tops, ...wholes];
}

const idOf = ({ top, whole }) => (top ?? whole).id;

function clothesFor(entries, list, random) {
  const racks = new Map();
  const picked = entries.map(({ gender, look }) => {
    const key = `${gender}|${look}`;
    if (!racks.get(key)?.length) racks.set(key, shuffled(rackFor(list, gender, look), random));
    return racks.get(key).pop();
  }).filter(Boolean);
  return picked.filter((clothes, index) => picked.findIndex((other) => idOf(other) === idOf(clothes)) === index);
}

function lowFor({ gender, look, top }, picked, list, { most, random }) {
  const worn = picked.filter((item) => item.low?.gender === gender).map(({ low, top: over }) => ({ low: low.id, top: over.id }));
  const used = new Set(worn.map(({ low }) => low));
  const cost = ({ id }) => (worn.some((item) => item.top === top.id && item.low === id) ? DOLL.costs.same : 0)
    + (used.size >= most[gender] && !used.has(id) ? DOLL.costs.fresh : 0) + worn.filter(({ low }) => low === id).length;
  const able = list.lows.filter((low) => low.looks.includes(look) && top.lows.includes(low.id));
  return shuffled(able, random).reduce((best, low) => (cost(low) < cost(best) ? low : best));
}

function rounds(clothes, list, random) {
  const most = Object.fromEntries(["m", "f"].map((gender) => [gender, Math.max(DOLL.leastLows, Math.ceil(clothes.filter((item) => item.gender === gender).length * DOLL.lowShare))]));
  const turns = Array.from({ length: DOLL.wearers }, () => clothes).flat();
  const picked = turns.reduce((done, item) => [...done, item.top ? { ...item, low: lowFor(item, done, list, { most, random }) } : item], []);
  return Array.from({ length: DOLL.wearers }, (_, wearer) => picked.slice(wearer * clothes.length, (wearer + 1) * clothes.length));
}

export function dressed(entries, list, random) {
  const clothes = clothesFor(entries.filter(plain), list, random);
  const faces = Object.fromEntries(Object.entries(DOLL.faces).map(([gender, most]) => [gender, shuffled(list.faces.filter((face) => face.gender === gender), random).slice(0, most)]));
  const personOf = (item, face) => (item.top ? mixOf(list, item, face) : dollOf(item.whole, face, list.skin));
  const dolls = rounds(clothes, list, random).map((round, wearer) => ["m", "f"].flatMap((gender) => {
    const [worn, seen] = [round.filter((item) => item.gender === gender), faces[gender]];
    const step = worn.length % seen.length === 0 ? worn.length + 1 : worn.length;
    return worn.map((item, index) => personOf(item, seen[(index + wearer * step) % seen.length]));
  }));
  return [...dolls.flatMap((round) => shuffled(round, random)), ...entries.filter((entry) => !plain(entry))];
}
