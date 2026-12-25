import { DRESS } from "../city/houseParts/dressConfig.js";
import { edgeSpec } from "../city/houseParts/houseWalls.js";
import { markDress } from "../city/houseParts/partMarks.js";
import { HOUSE_PARTS_ON } from "../city/houseParts/partConfig.js";
import { nearest } from "../city/houseParts/wallDress.js";
import { hash } from "../city/planMath.js";
import { PARTED } from "./partedConfig.js";

export const PARTS_ON = HOUSE_PARTS_ON;
const seedOf = (s, y) => Math.abs(Math.round(s * 37 + y * 101));
const pick = (list, seed, salt) => list[Math.floor(hash(seed, salt) * list.length)];

export function partedWindow([a, b], y, transom) {
  const count = Math.ceil((b - a) / PARTED.widest);
  const step = (b - a) / count;
  const near = nearest(DRESS.windows, step);
  const part = transom && near === "win41" ? "win41t" : near;
  return markDress({ seed: seedOf(a, y[0]), windows: Array.from({ length: count }, (_, index) => ({ s: [a + step * index, a + step * (index + 1)], y, part })) });
}

export const hasPartedFrame = (frame) => PARTS_ON && PARTED.frames.includes(frame);

export function partedGrille(s, y, out, look) {
  const seed = seedOf(s[0], y[0]);
  const sizes = Object.fromEntries(pick(PARTED.cages, seed, 71).map((part) => [part, DRESS.cages[part]]));
  return markDress({ seed, cages: [{ s, y, part: nearest(sizes, s[1] - s[0]), tint: PARTED.irons[look] ?? PARTED.irons.cornerAlu, deep: out / PARTED.cageDeep }] });
}

export function partedCooler([s, y, t], wide) {
  const seed = seedOf(s, y);
  const part = wide < PARTED.smallCooler || hash(seed, 73) < PARTED.smallShare ? "acC" : "acA";
  return markDress({ seed, coolers: [{ part, s, y, t: t > PARTED.wallGap ? t : 0 }] });
}

export const wallWear = (length, top, first, seed) => (PARTS_ON ? [markDress(edgeSpec({ length, roof: top, levelHeight: first, levels: Math.round(top / first), front: true, open: true, seed }), length)] : []);
