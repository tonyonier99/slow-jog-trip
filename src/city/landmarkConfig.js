import { SHRINE } from "./meilunshanShrine.js";

const list = (items) => Object.freeze(items.map((item) => Object.freeze(item)));

export const LANDMARKS = Object.freeze({
  asakusa: list([
    { name: "雷門", kind: "gate", front: Object.freeze([0, 1]), style: "kaminarimon" },
    { name: "宝蔵門", kind: "gate", front: Object.freeze([0, 1]), style: "hozomon" },
    { name: "五重塔", kind: "pagoda", front: Object.freeze([0, 1]) },
    { name: "本殿", kind: "hall", front: Object.freeze([0, 1]) },
  ]),
  dadaocheng: list([
    { name: "霞海城隍廟", kind: "temple", front: Object.freeze([-1, 0]), style: "chenghuang" },
    { name: "法主公廟", kind: "temple", front: Object.freeze([0, -1]), style: "fazhu" },
  ]),
  strasbourg: list([
    { name: "Cathédrale Notre-Dame", kind: "cathedral", front: Object.freeze([-1, 0]) },
    { name: "Église protestante Saint-Thomas", kind: "church", front: Object.freeze([-1, 0]) },
  ]),
  kamogawa: Object.freeze([]),
  yuigahama: Object.freeze([]),
  chishang: Object.freeze([]),
  fengchia: Object.freeze([]),
  meilun: Object.freeze([]),
  qijiaochuan: Object.freeze([]),
  meilunshan: list([{ name: "花蓮縣忠烈祠（推測外框）", kind: "palace", front: SHRINE.front, at: SHRINE.hall, fit: SHRINE.hallFit }]),
});

export const LANDMARK_TEXT = Object.freeze({
  font: '"Hiragino Mincho ProN", "Songti TC", "Noto Serif CJK TC", serif',
  weight: 900,
  fill: 0.86,
  anisotropy: 8,
  lanternHeight: 512,
  lanternTop: 0.16,
  lanternWide: 0.36,
  plaqueShort: 224,
  plaqueEdge: 0.08,
  panelBreak: "　",
  glow: 0.22,
  roughness: 0.6,
});

export const LANDMARK_LOOK = Object.freeze({
  kawara: Object.freeze({ texture: "grey_roof_01", tint: 0x8c9198, meters: 6 }),
  planks: Object.freeze({ texture: "white_planks_clean", tint: 0xd43c30, meters: 1.6 }),
  plaster: Object.freeze({ texture: "white_stucco_02", tint: 0xbab5aa, meters: 2.4 }),
  stone: Object.freeze({ texture: "japanese_stone_wall", tint: 0xc9c6bd, meters: 2.4 }),
  lacquer: Object.freeze({ tint: 0xb5332a, roughness: 0.5 }),
  white: Object.freeze({ tint: 0xa9a59c, roughness: 0.8 }),
  green: Object.freeze({ tint: 0x3f6b55, roughness: 0.7 }),
  gold: Object.freeze({ tint: 0xc9a544, roughness: 0.35, metalness: 0.8 }),
  bronze: Object.freeze({ tint: 0x2a2622, roughness: 0.45, metalness: 0.5 }),
  dark: Object.freeze({ tint: 0x14161a, roughness: 0.6 }),
  tile: Object.freeze({ tint: 0x3b4046, roughness: 0.7 }),
  lantern: Object.freeze({ tint: 0xc62a22, roughness: 0.5, glow: 0.35 }),
});

export const LANDMARK_SIGNS = Object.freeze({
  red: Object.freeze({ ground: 0xc62a22, ink: 0x14110f }),
  bronze: Object.freeze({ ground: 0x2a2622, ink: 0xc9a544 }),
  plaque: Object.freeze({ ground: 0x1c2a26, ink: 0xc9a544 }),
});

const TIMBER = Object.freeze({
  column: 0.34,
  footing: Object.freeze({ spread: 1.35, height: 0.3 }),
  tie: Object.freeze([0.38, 0.32]),
  frieze: 0.8,
  bracket: Object.freeze({ height: 0.9, block: 0.3, spacing: 0.78, out: 0.42, arm: 0.16, plate: 0.2 }),
  rafter: Object.freeze({ spacing: 0.45, size: Object.freeze([0.1, 0.14]), tip: 0.1, swell: 1.3, hip: 1.8 }),
  eave: Object.freeze({ thick: 0.14, fascia: 0.16, drop: 0.3, inset: 0.08 }),
  ridge: Object.freeze({ width: 0.5, height: 0.55, cap: 0.16, end: 0.45, hip: Object.freeze([0.34, 0.3]), lift: 0.12, steps: 6 }),
  gable: Object.freeze({ recess: 0.6, board: 0.5, proud: 0.06, post: 0.3, ties: Object.freeze([0, 0.4]), struts: Object.freeze([0.3, 0.62]), pendant: Object.freeze([1, 1.5, 0.12]), scan: 48 }),
  lattice: Object.freeze({ bar: 0.08, gap: 0.24, sill: 1.15, inset: 0.14, deep: 0.55, shallow: 0.24, wall: 0.2, back: 0.08 }),
  railing: Object.freeze({ height: 0.95, post: 0.14, rail: 0.09, spacing: 1.8, mid: 0.45 }),
  slab: 0.18,
  ceiling: 0.15,
  roofSteps: Object.freeze([10, 18]),
  liftPower: 3,
});

const LANTERN = Object.freeze({ neck: 0.8, swell: 0.2, bulge: 0.7, ribs: 22, ribDepth: 0.012, points: 44, band: 0.3, bandSwell: 1.03, ring: 0.06, ringSwell: 1.04, hang: 0.25, cord: 0.08, sides: 28 });
const PLAQUE = Object.freeze({ frame: 0.1, thick: 0.12, proud: 0.07 });

const KAMINARIMON = Object.freeze({
  overhang: 3,
  columnsAt: Object.freeze([-0.5, -0.2, 0.2, 0.5]),
  rowsAt: Object.freeze([-0.46, 0, 0.46]),
  closedBays: Object.freeze([0, 2]),
  columnHeight: 6.4,
  plinth: 0.35,
  roof: Object.freeze({ kind: "gable", rise: 4.2, curve: 0.4, lift: 0.3 }),
  lanterns: list([{ bay: 1, front: "雷門", back: "風雷神門", radius: 1.65, height: 3.9, tone: "red" }]),
  plaque: Object.freeze({ text: "山龍金", size: Object.freeze([2.6, 1.15]), tilt: 0.2 }),
});

const HOZOMON = Object.freeze({
  overhang: 5,
  columnsAt: Object.freeze([-0.5, -0.3, -0.1, 0.1, 0.3, 0.5]),
  rowsAt: Object.freeze([-0.45, 0, 0.45]),
  closedBays: Object.freeze([0, 4]),
  columnHeight: 7,
  plinth: 0.35,
  lowerRoof: Object.freeze({ kind: "hip", rise: 4, curve: 0.45, lift: 0.5 }),
  upper: Object.freeze({ widthShare: 0.9, depthShare: 0.84, lift: 0.35, height: 4.2, balcony: 1.1, windowBays: Object.freeze([1, 2, 3]) }),
  roof: Object.freeze({ kind: "irimoya", rise: 6.2, curve: 0.5, lift: 0.55, gableAt: 0.66, scale: 0.95 }),
  lanterns: list([
    { bay: 2, front: "小舟町", radius: 1.35, height: 3.75, tone: "red" },
    { bay: 1, front: "魚がし", radius: 1, height: 2.75, tone: "bronze" },
    { bay: 3, front: "魚がし", radius: 1, height: 2.75, tone: "bronze" },
  ]),
  plaque: Object.freeze({ text: "寺草浅", size: Object.freeze([3.2, 1.4]), tilt: 0.12 }),
});

const PAGODA = Object.freeze({
  podium: Object.freeze({ share: 0.96, height: 2.2, stairs: Object.freeze({ width: 4.2, steps: 8, run: 0.36 }) }),
  sideShare: 0.46,
  storeys: 5,
  taper: 0.075,
  columnHeight: Object.freeze([4.6, 3.6]),
  bracket: 0.8,
  overhang: Object.freeze([4.9, 0.25]),
  roof: Object.freeze({ rise: 3.2, curve: 0.45, lift: 0.5, gap: 1.7, topRise: 4.6 }),
  balcony: 0.9,
  door: 0.8,
  spire: Object.freeze({ height: 13, pole: 0.13, base: Object.freeze([1.3, 0.5]), bowl: Object.freeze([0.62, 0.55]), rings: 9, ringFrom: 2, ringStep: 0.78, ringRadius: Object.freeze([0.8, 0.46]), ringThick: 0.12, flame: Object.freeze([0.06, 1.9, 0.95]), jewel: 0.22 }),
});

const HALL = Object.freeze({
  overhang: 7,
  platform: Object.freeze({ height: 2.2, margin: 3.2 }),
  stairs: Object.freeze({ width: 15, steps: 11, run: 0.42 }),
  columnHeight: 8.6,
  column: 0.45,
  door: 0.78,
  bays: 7,
  openBays: Object.freeze([2, 3, 4]),
  recess: 2.4,
  bracket: 1.2,
  roof: Object.freeze({ kind: "irimoya", rise: 16.4, curve: 0.6, lift: 0.9, gableAt: 0.5 }),
  roofSteps: Object.freeze([14, 26]),
  lanterns: list([{ bay: 3, front: "志ん橋", radius: 1.75, height: 4.5, tone: "red" }]),
});

export const LANDMARK_SHAPES = Object.freeze({
  timber: TIMBER,
  lantern: LANTERN,
  plaque: PLAQUE,
  gate: Object.freeze({ kaminarimon: KAMINARIMON, hozomon: HOZOMON }),
  pagoda: PAGODA,
  hall: HALL,
});
