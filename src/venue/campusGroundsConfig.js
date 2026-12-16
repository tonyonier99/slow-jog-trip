// 規則見 docs/技術規範.md 第 9 節第 37 條。
import { PONDS } from "../city/pondConfig.js";

const at = (x, z) => Object.freeze([x, z]);
const look = (tint, roughness, weather, extra = {}) => Object.freeze({ tint, roughness, metalness: 0, weather, ...extra });
const NORTH = Math.PI;
const SOUTH = 0;
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));

export const GROUND_LOOK = Object.freeze({
  granite: look(0xb3afa7, 0.7, "masonry", { texture: "granite_tile_04", meters: 1.6, gain: 1.35 }),
  paving: look(0x9a9c9b, 0.85, null, { texture: "granite_tile_04", meters: 2, gain: 1.2, flat: true }),
  terrazzo: look(0x7a604c, 0.6, "masonry", { texture: "concrete_wall_008", meters: 2.4, gain: 1.05 }),
  steel: look(0xd4d7d9, 0.28, "metal", { metalness: 0.85 }),
  grate: look(0x2c2d2e, 0.6, "metal", { metalness: 0.55 }),
  darkStone: look(0x3a3634, 0.3, null, { texture: "granite_tile_04", meters: 4, gain: 0.55 }),
  redTile: look(0x9a5a48, 0.75, "masonry", { texture: "brick_4", meters: 1.2, gain: 1.1 }),
  blocks: look(0x9fb3ae, 0.18, null, { metalness: 0.15 }),
  boardFace: look(0xd8d6ce, 0.6, null),
  pondWater: look(0x2a3320, 0.82, null, { metalness: 0 }),
});

export const POND = Object.freeze({ water: 0.05, rim: Object.freeze([0.45, 0.4]) });

export const GLOWING = Object.freeze({
  lamp: Object.freeze({ tint: 0xfff1d6, roughness: 0.4, glow: 0.25, aimedGlow: 6 }),
  litGlass: Object.freeze({ tint: 0x3a4852, glowTint: 0xffd9a0, roughness: 0.12, metalness: 0.45, glow: 0.015, aimedGlow: 4.5 }),
});

export const ROOF_GLASS = Object.freeze({ color: 0xc7d8de, opacity: 0.32, roughness: 0.05, metalness: 0.1 });
export const BLOCK_GRID = Object.freeze({ color: 0xe8eae5, pitch: 0.2, wire: 0.14, far: Object.freeze([0.25, 0.6]), opacity: 0.95, roughness: 0.6, metalness: 0, diagonal: false });

export const ENTRANCE = Object.freeze({
  podium: Object.freeze({ width: 12.5, depth: 3.4, height: 0.6 }),
  steps: Object.freeze({ count: 3, tread: 0.35, lip: 0.4 }),
  canopy: Object.freeze({ width: 13.5, depth: 4.6, lift: 3.9, thick: 0.28, lip: Object.freeze([0.42, 0.14]), lights: 3, light: Object.freeze([0.5, 0.06, 0.5]) }),
  door: Object.freeze({ width: 9, height: 3.4, out: 0.06, mullions: 7, mullion: Object.freeze([0.1, 0.08]), transom: 2.5 }),
  ramp: Object.freeze({ length: 7.5, width: 1.5, inset: 0.2, low: 0.04, thick: 0.18 }),
  rail: Object.freeze({ height: 0.9, radius: 0.025, every: 1.25, tube: 0.045, sides: 8 }),
  wing: Object.freeze({ thick: 0.5, height: 0.95 }),
  hedge: Object.freeze({ length: 6, out: 1.1, scale: 0.55, lift: 0.0, gap: 0.4 }),
  rampSide: 1,
});

export const PORCH = Object.freeze({
  width: 7.6,
  depth: 4.4,
  eave: 3.1,
  ridge: 4.4,
  post: 0.16,
  frame: Object.freeze([0.12, 0.16]),
  bays: 3,
  lights: 2,
});

export const NAME_WALL = Object.freeze({
  stone: Object.freeze([6.4, 1.25, 0.45]),
  plinth: Object.freeze([7.4, 0.3, 1.6]),
  bed: Object.freeze({ scale: 0.5, lift: 0.3 }),
});

const LETTER_FONT = '"Kaiti TC", "STKaiti", "BiauKai", "DFKai-SB", "Songti TC", "Noto Serif CJK TC", serif';
const letters = (spec) => Object.freeze({ font: LETTER_FONT, roughness: 0.4, metalness: 0.45, ...spec });

export const SIGN_LETTERS = Object.freeze({
  pylonName: letters({ text: "逢甲大學", upright: true, rtl: false, size: Object.freeze([1.5, 6.66]), lift: 9.05, across: 0, gap: 0.015, ink: 0xc09a4e }),
  wallName: letters({ text: "人言大樓", upright: false, rtl: true, size: Object.freeze([4.43, 0.66]), lift: 0.925, across: 0, gap: 0.01, ink: 0xb89048 }),
  qiuName: letters({ text: "丘逢甲先生紀念館", upright: false, rtl: true, size: Object.freeze([6.2, 0.5]), lift: 4.6, across: 0, gap: 0.02, ink: 0x57524b, metalness: 0.15 }),
  adminName: letters({ text: "行政大樓", upright: false, rtl: false, size: Object.freeze([4.4, 0.85]), lift: 9.3, across: 0, gap: 0.03, ink: 0xb8913f }),
  sciName: letters({ text: "科學與航太館", upright: false, rtl: false, size: Object.freeze([4.6, 0.62]), lift: 4.75, across: 0, gap: 0.02, ink: 0x5b5e60, metalness: 0.2 }),
  hallName: letters({ text: "理學大樓", upright: false, rtl: true, size: Object.freeze([3.0, 0.56]), lift: 2.97, across: 4.65, gap: 0.2, ink: 0xb8913f }),
  hualienName: letters({ text: "國立花蓮高級中學", upright: true, rtl: false, size: Object.freeze([0.62, 5.2]), lift: 4.35, across: 0, gap: 0.015, ink: 0xc09a4e }),
  libraryName: letters({ text: "圖資大樓", upright: true, rtl: false, size: Object.freeze([0.6, 2.5]), lift: 8.2, across: 2.2, gap: 0.015, ink: 0xc09a4e }),
});

export const BOARD = Object.freeze({
  width: 3.4,
  height: 1.45,
  bottom: 0.95,
  frame: 0.09,
  depth: 0.12,
  header: 0.24,
  post: Object.freeze({ radius: 0.075, sides: 12, inset: 0.35 }),
  bed: Object.freeze([4.2, 0.3, 1.3]),
  hedge: Object.freeze({ scale: 0.5, lift: 0.15 }),
});

export const SCREEN = Object.freeze({ height: 2.3, thick: 0.26, base: 0.22, cap: 0.08, pier: 0.3, every: 1.6 });

export const STONE_POST = Object.freeze({ size: 0.42, height: 0.85, cap: 0.06 });

export const PLANTER = Object.freeze({ wall: 0.25, height: 0.55, hedge: Object.freeze({ scale: 0.58, lift: 0.348 }) });

export const ROUTE = Object.freeze({ lift: 0.05, curb: Object.freeze([0.15, 0.13]), grate: Object.freeze({ size: Object.freeze([0.5, 0.5]), thick: 0.03, from: 0.45 }) });

export const FLOOD_LAMP = Object.freeze({ size: Object.freeze([0.42, 0.24, 0.2]), arm: 0.25 });

export const GROUND_VIEW = Object.freeze({ low: 60 });

export const GROUND_SHADELESS = Object.freeze(["paving", "grate", "steel", "lamp", "litGlass", "roofGlass", "blockGrid", "boardFace", ...Object.keys(SIGN_LETTERS)]);

export const GROUND_LOW_SKIP = Object.freeze(["grate", "blockGrid", "lamp"]);

export const GROUND_SITES = Object.freeze({
  fengchia: list(
    { view: 150, ponds: list(...PONDS.fengchia.map((ring) => ({ ring }))) },
    {
      view: 110,
      entrances: list({ at: at(-114.5, -32.03), yaw: NORTH }),
      routes: list({ line: Object.freeze([at(-160, -44.6), at(-109.8, -45.6), at(-104.9, -46.3)]), width: 6, curbs: Object.freeze([1, -1]), grates: 16 }),
      pavings: list({ ring: Object.freeze([at(-125.5, -32.2), at(-103.5, -31.9), at(-103.6, -42.6), at(-125.6, -42.6)]) }),
      lights: list({ at: at(-114.5, -34.4), y: 3.7 }),
    },
    {
      view: 100,
      routes: list({ line: Object.freeze([at(-98.5, 25.7), at(-94.8, 103.8), at(-92.2, 106.9)]), width: 2.6, curbs: Object.freeze([1]), grates: 18 }),
    },
    {
      view: 130,
      porches: list({ at: at(-52.15, 141.2), yaw: SOUTH }),
      nameWalls: list({ at: at(-60.2, 158.5), yaw: SOUTH }),
      hedges: list({ line: Object.freeze([at(-78.5, 143.2), at(-57.5, 142.9)]), scale: 0.75, lift: 0 }, { line: Object.freeze([at(-46.8, 142.8), at(-26, 142.5)]), scale: 0.75, lift: 0 }),
      lights: list({ at: at(-52.15, 143.4), y: 2.9 }),
    },
    { view: 120, plates: list({ key: "qiuName", at: at(-97, 278.66), yaw: NORTH }) },
    { view: 120, plates: list({ key: "adminName", at: at(-223.4, 251.3), yaw: NORTH }), pavings: list({ ring: Object.freeze([at(-234, 238.5), at(-212.5, 238.5), at(-212.5, 252.8), at(-234, 252.8)]), look: "redTile" }) },
    { view: 120, plates: list({ key: "sciName", at: at(-6, 292.45), yaw: NORTH }) },
  ),
});

export const GATE_EXTRAS = Object.freeze({
  fengchia: Object.freeze({
    west: Object.freeze({
      screens: list({ from: at(-255.8, 227), to: at(-255.8, 236.5) }),
      stones: Object.freeze([at(-271.3, 240.6), at(-271.3, 244.2), at(-271.3, 247.8)]),
      planters: list({ ring: Object.freeze([at(-273.6, 214.2), at(-271.2, 214.2), at(-271.2, 225.6), at(-273.6, 225.6)]) }),
      boards: list({ at: at(-247, 249.8), yaw: NORTH }),
      floods: list({ at: at(-269.6, 238.4), yaw: -Math.PI / 2, y: 3.95 }, { at: at(-269.6, 241.2), yaw: -Math.PI / 2, y: 3.95 }),
      lights: list({ at: at(-270.5, 239.8), y: 3.6 }),
    }),
    north: Object.freeze({
      floods: list({ at: at(-93.5, -107.9), yaw: NORTH, y: 3.35 }),
      lights: list({ at: at(-93.5, -108.6), y: 3.2 }),
    }),
  }),
  meilun: Object.freeze({
    gate: Object.freeze({
      view: 170,
      plates: list({ key: "hualienName", at: at(106.67, -267.5), yaw: -0.6634 }, { key: "libraryName", at: at(121.42, -264.26), yaw: -0.62 }),
    }),
  }),
});
