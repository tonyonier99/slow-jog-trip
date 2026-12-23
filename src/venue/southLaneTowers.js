import { box, posed } from "../city/landmarkParts.js";
import { hash } from "../city/planMath.js";
import { QUALITY } from "../quality.js";
import { TOWER } from "./southLaneConfig.js";

// 巷子南邊那排十幾層住宅：前後兩條長方體夾一個樓電梯間，窗、陽台、線腳、屋頂樓冠。規則見 docs/技術規範.md 第 9 節第 203 條「住宅大樓」。
const range = (count, from = 0) => Array.from({ length: count }, (_, index) => from + index);
const HALF_TURN = Math.PI;

function windowParts(s, wide, y, seed) {
  const { low, high } = TOWER.window;
  const pane = hash(seed, TOWER.salt) < 0.25 ? "towerPaneLit" : "towerPane";
  const sill = QUALITY.id === "low" ? [] : [box("towerTrim", [wide + 0.2, 0.1, 0.14], [s, y + low - 0.1, 0.07])];
  return [box(pane, [wide, high - low, 0.05], [s, y + low, 0.025]), ...sill];
}

function coolerParts(s, y, seed) {
  if (QUALITY.id === "low" || hash(seed, TOWER.salt + 1) < 0.45) return [];
  return [box("towerCooler", TOWER.cooler, [s, y + 0.25, TOWER.cooler[2] / 2])];
}

function balconyParts(s, wide, y, seed) {
  const { rail, out, head } = TOWER.balcony;
  return [
    box("towerSlot", [wide, head, 0.04], [s, y, 0.02]), box("towerPane", [wide * 0.62, head - 0.45, 0.05], [s - wide * 0.1, y + 0.05, 0.04]),
    box("towerTrim", [wide + 0.2, rail, 0.14], [s, y - 0.1, out]), box("towerSlot", [wide + 0.2, 0.14, out], [s, y - 0.12, out / 2]),
    ...[-1, 1].map((side) => box("towerTrim", [0.14, rail, out], [s + (side * (wide + 0.06)) / 2, y - 0.1, out / 2])),
    ...coolerParts(s + wide * 0.32, y + 0.9, seed),
  ];
}

const slotParts = (s, wide, y, seed) => [box("towerSlot", [wide, TOWER.floor, 0.04], [s, y, 0.02]), box("towerPane", [wide * 0.55, 1.1, 0.05], [s, y + 1.1, 0.04]), ...coolerParts(s, y, seed)];

const KINDS = Object.freeze({ window: windowParts, balcony: balconyParts, slot: slotParts });

function faceParts(length, floors, bays, seed) {
  const upper = range(floors - TOWER.base, TOWER.base).flatMap((level) => bays.flatMap(({ kind, s, w }, index) => KINDS[kind]((s - 0.5) * length, w, level * TOWER.floor, seed + level * 13 + index)));
  const lower = range(TOWER.base - 1, 1).flatMap((level) => bays.filter(({ kind }) => kind !== "slot").flatMap(({ s, w }, index) => windowParts((s - 0.5) * length, w * 0.8, level * TOWER.floor, seed + level * 17 + index).map((item) => posed(item, { at: [0, 0, TOWER.baseGrow] }))));
  return [...upper, ...lower];
}

const ringBox = (look, [wide, deep], out, y, high) => box(look, [wide + out * 2, high, deep + out * 2], [0, y, 0]);

function barParts(wide, floors, seed, faces) {
  const { bar, floor, base, baseGrow, belt, cornice, crown } = TOWER;
  const top = floors * floor;
  const body = [ringBox("towerWall", [wide, bar], 0, 0, top), ringBox("towerBase", [wide, bar], baseGrow, 0, base * floor - 0.35), ringBox("towerTrim", [wide, bar], baseGrow + 0.2, base * floor - 0.35, 0.35), ringBox("towerTrim", [wide, bar], cornice.out, top - 0.2, cornice.thick)];
  const belts = range(Math.floor((floors - base) / 3), 1).map((index) => ringBox("towerTrim", [wide, bar], belt.out, (base + index * 3) * floor - 0.1, belt.thick));
  const crowns = [-1, 1].flatMap((side) => {
    const at = [side * (wide / 2 - crown.inset - 2.4), 0, 0];
    return [box("towerWall", [4.8, crown.high, bar - crown.inset], [0, top + 0.3, 0]), box("towerTrim", [4.8 + crown.capOut * 2, crown.cap, bar - crown.inset + crown.capOut * 2], [0, top + 0.3 + crown.high, 0])].map((item) => posed(item, { at }));
  });
  const face = { north: [HALF_TURN, [0, -bar / 2], wide, TOWER.long], south: [0, [0, bar / 2], wide, TOWER.long], east: [HALF_TURN / 2, [wide / 2, 0], bar, TOWER.short], west: [-HALF_TURN / 2, [-wide / 2, 0], bar, TOWER.short] };
  const details = faces.flatMap((name, index) => { const [yaw, [x, z], length, bays] = face[name]; return faceParts(length, floors, bays, seed + index * 997).map((item) => posed(item, { yaw, at: [x, 0, z] })); });
  return [...body, ...belts, ...crowns, ...details];
}

export function towerPieces({ at: [x, z], size: [wide, deep], floors }) {
  const { bar, core } = TOWER;
  const seed = Math.round(Math.abs(x * 31 + z * 7));
  const shift = (item, depth) => posed(item, { at: [x + wide / 2, 0, z + depth] });
  return [
    ...barParts(wide, floors, seed, ["north", "east", "west"]).map((item) => shift(item, bar / 2)),
    ...barParts(wide, floors, seed + 5003, ["east", "west"]).map((item) => shift(item, deep - bar / 2)),
    shift(box("towerWall", [core[0], floors * TOWER.floor, deep - bar * 2], [0, 0, 0]), deep / 2),
  ];
}

export const towerSolid = ({ at: [x, z], size: [wide, deep] }) => [[x - TOWER.baseGrow, z - TOWER.baseGrow], [x + wide + TOWER.baseGrow, z - TOWER.baseGrow], [x + wide + TOWER.baseGrow, z + deep], [x - TOWER.baseGrow, z + deep]];
