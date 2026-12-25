import { QUALITY } from "../../quality.js";
import { ACTIVE_CITY } from "../cityConfig.js";

const box = (x, y, wide, high) => Object.freeze([x / 2048, 1 - (y + high) / 1024, (x + wide) / 2048, 1 - y / 1024]);
const FOLDER = "assets/models/house_parts";

export const PARTS = Object.freeze({
  model: `${FOLDER}/house_parts.glb`,
  maps: Object.freeze({ color: `${FOLDER}/color.webp`, packed: `${FOLDER}/packed.webp`, normal: `${FOLDER}/normal.webp`, grime: `${FOLDER}/grime.webp`, panes: `${FOLDER}/panes.webp` }),
  anisotropy: 8,
  reach: Object.freeze({ high: Object.freeze([20, 48, 130]), max: Object.freeze([40, 90, 200]) }),
  room: 48,
  crumbs: Object.freeze({ most: 1800, total: 11000 }),
  step: 2,
  relief: 1,
});

export const GRIME = Object.freeze({
  cells: Object.freeze({
    runA: box(0, 0, 1024, 384), runB: box(1024, 0, 1024, 384), runC: box(0, 384, 1024, 384),
    footA: box(1024, 384, 1024, 128), footB: box(1024, 512, 1024, 128), footC: box(1024, 640, 1024, 128),
    rust: box(0, 768, 128, 256), drip: box(128, 768, 128, 256), dripB: box(256, 768, 128, 256),
    blob: box(384, 768, 256, 256), edge: box(640, 768, 256, 256),
  }),
  proud: 0.012,
  layer: 0.0015,
  bleed: 0.0025,
});

export const PANES = Object.freeze({
  cells: Object.freeze(["sheer", "drape", "blinds", "board", "screen", "film", "room", "clutter"]),
  share: Object.freeze({ sheer: 0.17, drape: 0.11, blinds: 0.07, board: 0.13, screen: 0.12, film: 0.24, room: 0.12, clutter: 0.04 }),
  size: Object.freeze([0.9, 1.35]),
  dim: Object.freeze([0.6, 0.92]),
  tilt: 0.035,
  roughness: 0.07,
  setback: -0.1,
  bleed: 0.004,
  paired: 0.45,
  awake: 0.45,
  glow: 0.9,
  warm: Object.freeze([1, 0.82, 0.58]),
});

const HOUSES_IN = Object.freeze(["fengchia", "meilun"]);
export const HOUSE_PARTS_ON = QUALITY.id === "high" && HOUSES_IN.includes(ACTIVE_CITY);
