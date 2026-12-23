import * as THREE from "three";
import { PEOPLE } from "../config.js";
import { DOLL } from "./dollConfig.js";

const isId = (value) => typeof value === "string" && /^[a-z0-9_]+$/.test(value);
const isColor = (value) => typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);
const isPart = (part, looks) => isId(part?.id) && ["m", "f"].includes(part.gender) && (looks ? PEOPLE.lookOrder.includes(part.look) : isColor(part.skin));
let pieces = null;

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

export function dollOf(body, face, standard) {
  const [from, to] = [linear(standard[body.gender]), linear(face.skin)];
  return Object.freeze({
    ...body,
    id: `${body.id}~${face.id}`,
    eastAsian: true,
    skin: face.skin,
    skinShift: Object.freeze(to.map((value, channel) => value / from[channel])),
    doll: Object.freeze({ body: body.id, face: face.id }),
  });
}

const plain = (entry) => entry.eastAsian && entry.age === "adult" && !entry.warm && !entry.only && DOLL.looks.includes(entry.look);

function bodiesFor(entries, list, random) {
  const racks = new Map();
  return entries.map(({ gender, look }) => {
    const key = `${gender}|${look}`;
    if (!racks.get(key)?.length) racks.set(key, shuffled(list.bodies.filter((body) => body.gender === gender && body.look === look), random));
    return racks.get(key).pop();
  }).filter(Boolean);
}

export function dressed(entries, list, random) {
  const stand = entries.filter(plain);
  const others = entries.filter((entry) => !plain(entry));
  const bodies = [...new Set(bodiesFor(stand, list, random))];
  const faces = Object.fromEntries(Object.entries(DOLL.faces).map(([gender, most]) => [gender, shuffled(list.faces.filter((face) => face.gender === gender), random).slice(0, most)]));
  const dolls = Array.from({ length: DOLL.wearers }, (_, wearer) => ["m", "f"].flatMap((gender) => {
    const [worn, seen] = [bodies.filter((body) => body.gender === gender), faces[gender]];
    const step = worn.length % seen.length === 0 ? worn.length + 1 : worn.length;
    return worn.map((body, index) => dollOf(body, seen[(index + wearer * step) % seen.length], list.skin));
  }));
  return [...dolls.flatMap((round) => shuffled(round, random)), ...others];
}
