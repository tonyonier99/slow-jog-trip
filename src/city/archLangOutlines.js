// 規則見 docs/技術規範.md 第 9 節第 188 條「外框」：建築館拆成穿堂南北兩塊、一樓穿堂可走；語文外框對齊同一塊北段。
import { ARCH_LANG } from "./archLangConfig.js";

const { slab, wing, inset } = ARCH_LANG;
const ring = (...points) => Object.freeze(points.map((point) => Object.freeze(point)));
const around = ([x, z]) => ring([x - 1, z - 1], [x + 1, z - 1], [x + 1, z + 1], [x - 1, z + 1]);
const at = (x, z) => Object.freeze([x, z]);
export const ARCH_SOUTH = "建築館南段";

export const ARCH_LANG_OUTLINES = Object.freeze([
  Object.freeze({ name: "建築館", use: "university", levels: 4, inPlace: true, takes: around([-259.9, 165.4]), ring: ring([slab.x[0], slab.z[0]], [slab.split, slab.z[0]], [slab.split, wing.passage[0]], [slab.x[0], wing.passage[0]]) }),
  Object.freeze({ name: ARCH_SOUTH, use: "university", levels: 4, ring: ring([wing.x[0], wing.passage[1]], [wing.x[1], wing.passage[1]], [wing.x[1], wing.south], [wing.x[0], wing.south]) }),
  Object.freeze({ name: "語文大樓", use: "university", levels: 4, inPlace: true, takes: around([-241.3, 119.2]), ring: ring([slab.split, slab.z[0]], [slab.x[1], slab.z[0]], [slab.x[1], slab.z[1]], [slab.split, slab.z[1]]) }),
]);

const blank = (point, back = inset) => Object.freeze({ at: point, within: 0.6, wide: 0, inset: back });
const middle = ([a, b]) => (a + b) / 2;
const northMid = middle([slab.z[0], wing.passage[0]]);
const southMid = middle([wing.passage[1], wing.south]);
const wingMid = middle(wing.x);
export const ARCH_EDGES = Object.freeze([blank(at(wingMid, slab.z[0])), blank(at(slab.x[0], northMid)), blank(at(slab.split, northMid)), blank(at(wingMid, wing.passage[0]), 0), blank(at(wingMid, wing.passage[1]), 0), blank(at(wing.x[0], southMid)), blank(at(wing.x[1], southMid)), blank(at(wingMid, wing.south), 0)]);
const langMid = middle([slab.split, slab.x[1]]);
const slabMid = middle(slab.z);
export const LANG_EDGES = Object.freeze([blank(at(langMid, slab.z[0])), blank(at(langMid, slab.z[1])), blank(at(slab.x[1], slabMid)), blank(at(slab.split, slabMid), 0)]);
