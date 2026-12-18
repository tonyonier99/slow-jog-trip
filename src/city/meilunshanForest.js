// 地點 meilunshan 的山林（路邊立體樹、樹牆貼片、林下灌木與葉片卡、路面上方的樹冠）。規則見 docs/技術規範.md 第 9 節第 73、81、87、92 條。
import { QUALITY } from "../quality.js";
import { START_SLOPE, STATUE, XINXING_SOUTH } from "./meilunshanLook.js";
import { SHRINE } from "./meilunshanShrine.js";

const range = (low, high) => Object.freeze([low, high]);
const ring = (...points) => Object.freeze(points.map(([x, z]) => Object.freeze([x, z])));
const HIGH = QUALITY.id === "high";
const BROAD = Object.freeze({ banyan: 3, spread: 3, canopy: 2 });
// 近處立體樹與遠處貼片的交替帶（公尺）：見 docs/技術規範.md 第 9 節第 92 條。
const NEAR_FADE = 1.5;

const ZONES = Object.freeze([
  Object.freeze({ name: "pines", ring: ring([-125, -112], [-52, -112], [-38, -76], [-44, -10], [-125, -10]), edge: Object.freeze({ pine: 1 }), deep: Object.freeze({ pine: 1 }), open: 0.75, crownKits: Object.freeze(["pine"]), hedge: true }),
  Object.freeze({ name: "hill", ring: ring([-36, 86], [4, 86], [14, 30], [24, -60], [34, -172], [0, -186], [-26, -150], [-34, -60], [-38, 30]), edge: Object.freeze({ tall: 5, canopy: 2, spread: 1 }), deep: Object.freeze({ tall: 4, canopy: 2, banyan: 1 }), open: 0.45 }),
]);

export const FOREST = Object.freeze({
  woods: Object.freeze(["park", "forest", "green", "sacred"]),
  skipAreas: Object.freeze(["lot", "water", "plaza", "shrineLot", "shrineLawn"]),
  woodsReach: 9,
  maskCell: 3,
  roads: Object.freeze(["lane", "path", "street"]),
  clearings: Object.freeze([
    Object.freeze({ at: STATUE.at, radius: 6.5 }),
    Object.freeze({ at: Object.freeze([64.5, 65.5]), radius: 6 }),
    ...SHRINE.clearings,
    Object.freeze({ at: Object.freeze([-20.5, 79.5]), radius: 3.4 }),
  ]),
  bare: Object.freeze([XINXING_SOUTH.ring]),
  groves: Object.freeze([START_SLOPE.ring]),
  groveFill: Object.freeze({ shrub: HIGH ? 1.7 : 2.6, herb: HIGH ? 1.0 : 2.0 }),
  roadClear: 0.9,
  buildingClear: 2.5,
  streetExtra: 1.6,
  zones: ZONES,
  edge: Object.freeze({ gap: range(0.9, 2.4), spacing: 7, jitter: 0.4, scale: range(0.95, 1.35), kits: BROAD, obstacle: 0.45, meshes: 7, fade: NEAR_FADE }),
  deep: Object.freeze({ bands: Object.freeze([range(4.5, 9), range(9, 15), range(15, 24)]), spacing: 5, jitter: 0.45, scale: range(1.05, 1.7), kits: BROAD }),
  shrub: Object.freeze({ gap: range(0.25, 3.2), spacing: HIGH ? 1.6 : 2.4, jitter: 0.45, scale: range(1.2, 2.6), meshes: 6, fade: NEAR_FADE }),
  herb: Object.freeze({ gap: range(0.05, 2.6), spacing: HIGH ? 0.9 : 1.9, jitter: 0.45, broadShare: 0.35, fern: range(0.9, 1.6), broad: range(1.1, 1.9), range: HIGH ? 70 : 26 }),
  crown: Object.freeze({ spacing: 5.5, open: 0.25, jitter: 0.3, lift: 2.4, scale: range(1.05, 1.35), kits: Object.freeze(["canopy", "round"]), range: 40, classes: Object.freeze(["lane", "path"]) }),
  hedge: Object.freeze({ gap: range(0.15, 0.9), spacing: HIGH ? 1.1 : 1.8, jitter: 0.3, scale: range(0.9, 1.3) }),
  salt: Object.freeze({ edge: 11, deep: 23, shrub: 37, herb: 51, crown: 67, hedge: 79 }),
  understory: Object.freeze({
    atlas: "assets/models/understory/atlas.webp",
    grid: Object.freeze([4, 2]),
    ferns: Object.freeze([0, 1, 2, 3]),
    broads: Object.freeze([4, 5, 6, 7]),
    cards: 2,
    alphaTest: 0.45,
    roughness: 0.85,
    rootShade: 0.55,
    tints: Object.freeze([0xffffff, 0xe6efd2, 0xd8e2c0, 0xf2f0dc]),
  }),
});

// 精緻版的樹：立體範圍、立體與貼片的交替帶（公尺）、近處貼片柔化（見 docs/技術規範.md 第 9 節第 92 條）。
export const HILL_PLANT_MESH = Object.freeze({ high: Object.freeze({ treeMesh: 16, shrubMesh: 14, fade: 0.8, impostorSoft: Object.freeze({ reach: 2, normalLod: 2.5, from: 0.25, to: 0.6 }) }) });
