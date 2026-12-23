import { PEOPLE } from "../config.js";
import { dressed } from "./dollCast.js";

const GENDERS = Object.freeze(["m", "f"]);
const AGES = Object.freeze(["adult", "senior", "child"]);
const isColor = (value) => typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);
const isText = (value) => typeof value === "string" && value.length > 0;
const isFile = (value) => typeof value === "string" && /^[a-z0-9_/]+\.(png|jpg)$/.test(value);
const isFlag = (value) => typeof value === "boolean";
const isRecord = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
const optional = (test) => (value) => value === undefined || test(value);
const isTint = (tint) => isRecord(tint) && Object.entries(tint).every(([part, color]) => PEOPLE.tint.parts.includes(part) && isColor(color));
const isMasks = (masks) => isRecord(masks) && Object.entries(masks).every(([name, file]) => /^[a-z0-9_]+$/.test(name) && isFile(file));

const CHECKS = Object.freeze({
  id: (value) => typeof value === "string" && /^[a-z0-9_]+$/.test(value),
  gender: (value) => GENDERS.includes(value),
  age: (value) => AGES.includes(value),
  look: (value) => PEOPLE.lookOrder.includes(value),
  skin: isColor,
  top: isColor,
  label: isText,
  thumb: isFile,
  legs: isText,
  warm: isFlag,
  eastAsian: isFlag,
  mask: optional(isFile),
  masks: optional(isMasks),
  tint: optional(isTint),
  only: optional((value) => Array.isArray(value) && value.every(isText)),
});

function faultOf(entry) {
  if (!isRecord(entry)) return "整筆資料";
  const field = Object.keys(CHECKS).find((name) => !CHECKS[name](entry[name]));
  if (field) return field;
  if (entry.mask && entry.masks) return "mask 與 masks（只能擇一）";
  return (entry.mask || entry.masks) && !entry.tint ? "tint（有遮罩就要有原色）" : null;
}

export const masksOf = (entry) => entry.masks ?? (entry.mask ? { [PEOPLE.tint.material]: entry.mask } : {});

let cast = null;

async function readCast() {
  const response = await fetch(PEOPLE.folder + PEOPLE.castFile).catch((error) => {
    throw new Error(`人物名單連不上（${error.message}）`);
  });
  if (!response.ok) throw new Error(`人物名單讀取失敗（${response.status}）`);
  const list = await response.json().catch(() => {
    throw new Error("人物名單不是合法的 JSON");
  });
  if (!Array.isArray(list) || list.length === 0) throw new Error("人物名單是空的");
  const faults = list.map(faultOf);
  const at = faults.findIndex(Boolean);
  if (at >= 0) throw new Error(`人物名單第 ${at + 1} 筆（${list[at]?.id ?? "沒有 id"}）的「${faults[at]}」不對`);
  return Object.freeze(list.map((entry) => Object.freeze({ ...entry })));
}

export function loadCast() {
  cast ??= readCast().catch((error) => {
    cast = null;
    throw error;
  });
  return cast;
}

function allowedIn(entry, cityId, rules) {
  if (entry.only && !entry.only.includes(cityId)) return false;
  if ((rules.looks[entry.look] ?? 0) <= 0) return false;
  return !(rules.climate === "hot" && entry.warm);
}

function chill(entry, rules) {
  if (rules.climate !== "cool") return 1;
  return entry.warm ? PEOPLE.coolBoost : entry.legs === "short" ? PEOPLE.coolShorts : 1;
}

export function castFor(list, cityId, rules) {
  const allowed = list.filter((entry) => allowedIn(entry, cityId, rules));
  const groupOf = (entry) => `${entry.age === "child" ? "child" : entry.look}|${entry.eastAsian ? "local" : "visitor"}`;
  const sizes = allowed.reduce((counts, entry) => ({ ...counts, [groupOf(entry)]: (counts[groupOf(entry)] ?? 0) + 1 }), {});
  const allLooks = Object.values(rules.looks).reduce((sum, share) => sum + share, 0);
  return allowed.map((entry) => {
    const kind = entry.age === "child" ? rules.children : (rules.looks[entry.look] / allLooks) * (1 - rules.children);
    const origin = entry.eastAsian ? rules.locals : 1 - rules.locals;
    return { entry, weight: (kind * origin * chill(entry, rules)) / sizes[groupOf(entry)] };
  });
}

export function pickWeighted(weighted, roll) {
  const total = weighted.reduce((sum, item) => sum + item.weight, 0);
  let passed = 0;
  return weighted.find((item) => {
    passed += item.weight / total;
    return roll < passed;
  }) ?? weighted[weighted.length - 1];
}

export function troupeFor(weighted, size, random) {
  const pool = [...weighted].filter((item) => item.weight > 0);
  const chosen = [];
  while (chosen.length < size && pool.length > 0) {
    const picked = pickWeighted(pool, random());
    chosen.push(picked.entry);
    pool.splice(pool.indexOf(picked), 1);
  }
  return chosen;
}

export function squadFor(weighted, random, pieces = null) {
  const sporty = weighted.filter(({ entry }) => PEOPLE.runnerLooks.includes(entry.look));
  const troupe = (from, size) => (pieces ? dressed(troupeFor(from, size, random), pieces, random) : troupeFor(from, size, random));
  return { street: troupe(weighted, PEOPLE.troupe), runners: troupe(sporty, PEOPLE.runners) };
}

export function wardrobeFor(list, cityId, rules) {
  const rank = (entry) => PEOPLE.lookOrder.indexOf(entry.look);
  const wearable = (entry) => PEOPLE.playerLooks.includes(entry.look) && !PEOPLE.wardrobeSkips.includes(entry.id);
  const adults = list.filter((entry) => entry.age !== "child" && allowedIn(entry, cityId, rules) && wearable(entry));
  const byGender = GENDERS.map((gender) => adults.filter((entry) => entry.gender === gender).sort((a, b) => rank(a) - rank(b)));
  const longest = Math.max(...byGender.map((group) => group.length));
  return Array.from({ length: longest }, (_, index) => byGender.map((group) => group[index]).filter(Boolean)).flat().slice(0, PEOPLE.wardrobeSize);
}
