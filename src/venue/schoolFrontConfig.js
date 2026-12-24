import { POOL_SOLIDS } from "./poolCoastConfig.js";
import { QUALITY } from "../quality.js";
import { spot } from "../city/minquanFrame.js";
import { coastPoint, coastRoadPoint } from "./coastLine.js";
import { LANE_EAST_SOLIDS, LANE_WEST_SOLIDS } from "./laneHomesConfig.js";
import { EIGHTH_SCHOOL_SOLIDS } from "./eighthSchoolConfig.js";
import { EIGHTH_FLATS_SOLIDS, EIGHTH_TOWER_SOLIDS } from "./eighthHomesConfig.js";
import { EIGHTH_BARS, EIGHTH_FLATS_AT, EIGHTH_SCHOOL_AT, EIGHTH_TOWER_AT } from "./eighthStreetConfig.js";
import { MINWU_TEAL } from "./minwuStreetConfig.js";
import { TOWN_FENCES, TOWN_HALLS } from "./coastTownConfig.js";
import { XINYI_HALL } from "./xinyiBackConfig.js";

const at = (x, z) => Object.freeze([x, z]);
const span = (from, to) => Object.freeze([from, to]);
const line = (...points) => Object.freeze(points.map(([x, z]) => at(x, z)));

export const SCHOOL_PAINT = Object.freeze({
  texture: "white_stucco_02",
  meters: 2.5,
  roughness: 0.82,
  colors: Object.freeze({
    salmon: 0xe6c2b6,
    gymWhite: 0xe6e5df,
    porchBrown: 0x93625a,
    concrete: 0xbdbab2,
    white: 0xe9e8e3,
    metal: 0x5a5e62,
    glass: 0x4a5a66,
    roofGreen: 0xb9cdc2,
    poolPanel: 0xe4e3de,
    brick: 0x6e4036,
    pillarBase: 0xb9bbb7,
    plaqueDark: 0x2f2e2c,
    woodBrown: 0x7b3f2d,
    stone: 0x8f8f8a,
    wallGrey: 0xc9c7c0,
    tile: 0xf6f5f1,
    sash: 0x596167,
    soil: 0x4a3f33,
    grout: 0x5e3a31,
    bannerWhite: 0xe6e4dc,
    bannerRed: 0xb5574a,
    bannerTeal: 0x6f9c94,
    bannerPaleBlue: 0x8fa9c9,
    bannerCream: 0xe4dcc4,
    signRed: 0xb3392f,
    bannerNavy: 0x2f4a7a,
    bannerGold: 0xd9b25a,
    steel: 0xc3c7ca,
    drainPipe: 0x8c9094,
    gateGrey: 0x9ea2a3,
    vine: 0x56743c,
    whitewash: 0xeeede8,
    bermGreen: 0x6b8146,
    stoneBeige: 0xc8b496,
    pierGrey: 0x8f8d86,
  }),
  skins: Object.freeze({ tile: Object.freeze({ texture: "rectangular_facade_tiles", meters: 1.6, gain: 3.0 }), glass: Object.freeze({ texture: null, meters: 1, roughness: 0.3, gain: 1.7, pane: true }) }),
});

export const SCHOOL_BARS = Object.freeze({ color: 0xc9cdd1, pitch: 0.12, wire: 0.28, far: Object.freeze([0.25, 0.6]), opacity: 0.97, roughness: 0.55, metalness: 0.2, diagonal: false, bars: true });

export const SCHOOL_BARS_DARK = Object.freeze({ ...SCHOOL_BARS, color: 0x4d5458, pitch: 0.13, wire: 0.3 });

export const GYM_HALL = Object.freeze({
  base: 0.6,
  plinth: 0.1,
  wall: 10,
  rise: 2.2,
  eave: 2.4,
  roofThick: 0.18,
  body: "gymWhite",
  gutter: Object.freeze([0.28, 0.3]),
  ridge: Object.freeze([0.18, 0.5]),
  pilaster: Object.freeze({ every: 6.2, width: 0.6, out: 0.3 }),
  struts: Object.freeze({ drop: 2.6, reach: 0.85, size: Object.freeze([0.28, 0.32]), material: "white" }),
  slits: Object.freeze({ low: 4.0, high: 9.1, width: 0.75, perBay: 3, out: 0.08, sill: Object.freeze([0.12, 0.14]), material: "woodBrown" }),
  clerestory: Object.freeze({ low: 6.4, high: 8.6, inset: 1.2, out: 0.06, mullionEvery: 2, mullion: 0.09 }),
  windows: Object.freeze({ low: 1.3, high: 2.8, width: 3, out: 0.05, every: 6.2 }),
  doors: Object.freeze({ width: 3.2, height: 3.1, out: 0.06 }),
  ends: Object.freeze({ windows: Object.freeze({ low: 1.3, high: 2.8, width: 3, every: 6.2, doorClear: 3.5 }), band: Object.freeze({ low: 6.4, high: 8.6, inset: 3.1, mullionEvery: 2 }), frame: 0.1, out: 0.06 }),
});

export const POOL_HALL = Object.freeze({
  wall: 1.2,
  wallThick: 0.25,
  eave: 12.4,
  rise: 2.6,
  bay: 14.5,
  out: 0.6,
  roofThick: 0.12,
  column: 0.3,
  columnEvery: 6,
  panel: Object.freeze({ low: 1.2, high: 12.4, out: 0.08 }),
  rows: Object.freeze({ lifts: Object.freeze([2.2, 5.9, 9.6]), height: 2.6, width: 3.6, every: 4.2, out: 0.06, mullion: 0.08, light: 1.15, transom: 0.72, curtain: Object.freeze([0.72, 1]) }),
  girt: Object.freeze({ at: 4.6, size: 0.14 }),
  valley: Object.freeze([0.4, 0.3]),
  ends: Object.freeze({ curtain: Object.freeze([0.86, 1]) }),
});

export const SCHOOL_FENCE = Object.freeze({
  curb: Object.freeze([0.25, 0.5]),
  height: 1.8,
  postEvery: 2.5,
  post: 0.09,
  rail: 0.06,
  stopEvery: 1,
  radius: 0.35,
  low: Object.freeze({ wall: Object.freeze([0.3, 1.32]), cap: Object.freeze([0.38, 0.06]), color: "wallGrey" }),
  planter: Object.freeze({ wall: Object.freeze([0.22, 0.7]), width: 1.3, soil: 0.55, color: "wallGrey" }),
  hedge: Object.freeze({ inset: 0.75 }),
  bed: Object.freeze({ curb: Object.freeze([0.15, 0.22]), color: "concrete" }),
  bare: Object.freeze(["bars", "panel", "wave", "solid", "pipeRail"]),
  solid: Object.freeze({ wall: Object.freeze([0.25, 2.2]), cap: Object.freeze([0.32, 0.08]), color: "wallGrey", capColor: "concrete" }),
  lowBars: Object.freeze({ curb: Object.freeze([0.25, 0.35]), height: 0.8, post: 0.07, rail: 0.05, postEvery: 2.5, frame: "metal", bars: "barsDark", pier: Object.freeze({ every: 3.05, size: Object.freeze([0.36, 1.12, 0.32]), foot: Object.freeze([0.62, 0.42, 0.4]), cap: Object.freeze([0.05, 0.07]), material: "pierGrey" }) }),
  wave: Object.freeze({ thick: 0.24, mid: 0.8, swing: 0.13, period: 5.4, step: 0.45, color: "whitewash", mosaic: Object.freeze({ every: 6.5, span: 2.8, height: 0.3, lift: 0.45, proud: 0.012 }) }),
  panel: Object.freeze({ lift: 0.08, height: 1.9, thick: 0.06, frame: 0.07, color: "gateSheet", frameColor: "pipeGrey" }),
  pipeRail: Object.freeze({ height: 1.65, post: 0.08, postEvery: 3.0, shares: Object.freeze([0.05, 0.52, 0.98]), pipe: 0.05, color: "pipeGrey" }),
  gatePier: Object.freeze({ size: Object.freeze([0.5, 2.15, 0.5]), cap: Object.freeze([0.06, 0.06]), material: "wallGrey", radius: 0.4 }),
});

export const SCHOOL_LOT = Object.freeze({ lift: 0.025, color: "concrete", line: Object.freeze({ width: 0.1, lift: 0.006, color: "white" }), stall: Object.freeze({ width: 2.5, depth: 5 }) });

export const SCHOOL_BANNERS = Object.freeze({
  low: 0.78,
  high: Object.freeze([1.55, 1.8]),
  width: Object.freeze([1.8, 3.2]),
  gap: 0.25,
  thick: 0.02,
  out: -0.12,
  post: Object.freeze([0.05, 1.95]),
  patterns: Object.freeze([
    Object.freeze({ body: "bannerWhite", head: "bannerRed", foot: "bannerRed", block: null }),
    Object.freeze({ body: "bannerPaleBlue", head: "bannerNavy", foot: null, block: "bannerWhite" }),
    Object.freeze({ body: "bannerWhite", head: "bannerNavy", foot: "bannerNavy", block: "bannerPaleBlue" }),
    Object.freeze({ body: "bannerCream", head: "bannerRed", foot: null, block: "bannerGold" }),
    Object.freeze({ body: "bannerRed", head: "bannerGold", foot: "bannerGold", block: null }),
    Object.freeze({ body: "bannerWhite", head: "bannerTeal", foot: "bannerTeal", block: "bannerCream" }),
    Object.freeze({ body: "bannerNavy", head: "bannerWhite", foot: null, block: "bannerPaleBlue" }),
  ]),
  layout: Object.freeze({ head: 0.24, foot: 0.08, block: Object.freeze({ low: 0.16, high: 0.68, inset: 0.12, split: 0.5, gap: 0.06 }), proud: 0.006 }),
});

export const GATE_PILLAR = Object.freeze({
  size: Object.freeze([1.4, 8.0, 0.45]),
  base: Object.freeze({ height: 1.35, grow: 0.08, material: "pillarBase" }),
  joints: Object.freeze({ every: 1.9, columns: 1, width: 0.012, proud: 0.004 }),
  radius: 0.8,
});

export const GATE_POST = Object.freeze({ size: Object.freeze([0.55, 1.85, 0.55]), cap: 0.08, material: "white", capMaterial: "concrete", radius: 0.4 });

export const GUARD_HUT = Object.freeze({ size: Object.freeze([1.7, 1.6]), base: 0.8, glass: 1.35, band: 0.3, roof: Object.freeze({ out: 0.15, thick: 0.12 }), color: "white" });

export const SCHOOL_SIGN = Object.freeze({ panel: Object.freeze([1.15, 2.1, 0.08]), lift: 0.45, leg: Object.freeze([0.07, 0.45]), color: "signRed", radius: 0.45 });

export const FLAG_STAND = Object.freeze({
  podium: Object.freeze([7.2, 0.75, 3.6]),
  slab: Object.freeze({ out: 0.1, thick: 0.08 }),
  steps: Object.freeze({ count: 4, tread: 0.3 }),
  pole: Object.freeze({ base: 0.07, top: 0.045, sides: 10 }),
  collar: Object.freeze({ radius: 0.16, height: 0.3, sides: 10 }),
  finial: Object.freeze({ radius: 0.08, height: 0.16, top: 0.03, sides: 8 }),
  halyard: Object.freeze({ out: 0.09, width: 0.012, cleat: 1.2 }),
  poles: Object.freeze([Object.freeze({ x: -2.4, tall: 9 }), Object.freeze({ x: 0, tall: 11, flag: true }), Object.freeze({ x: 2.4, tall: 9 })]),
  cloth: Object.freeze({ size: Object.freeze([1.8, 1.2]), gap: 0.05, drop: 0.25 }),
  stops: Object.freeze({ radius: 1.9, shares: Object.freeze([-1, -0.5, 0, 0.5, 1]) }),
});

export const LAWN_KERB = Object.freeze({ width: 0.15, height: 0.12 });

export const PARKED_GATE = Object.freeze({ height: 1.5, tube: 0.07, clearance: 0.12, stile: 0.1, stand: Object.freeze([0.35, 1.7, 0.35]), stopEvery: 0.6, radius: 0.15, pickets: Object.freeze({ height: 1.05, width: 0.075, every: 0.13, thick: 0.035, rail: Object.freeze([0.07, 0.05]), rails: Object.freeze([0.3, 0.85]), material: "woodBrown" }) });

const GLASS_SOLIDS = Object.freeze([Object.freeze([at(1.3, 0), at(-2.6, -9.2), at(-5.2, -11.3), at(-10, -12.6), at(-14.7, -10.7), at(-16.6, -6.5), at(-16.2, 0), at(-13, 3), at(1.3, 3)]), Object.freeze([at(0, 1.2), at(4.6, 1.2), at(4.6, 15.5), at(0, 15.5)])]);
const COAST_YAW = 0.824;
const PARK_RAIL = Object.freeze({ curb: Object.freeze([0.12, 0.1]), height: 1.05, post: 0.09, rail: 0.06, postEvery: 2.1, frame: "townSteel", bars: "barsDark" });
const POOL_WAVE = Object.freeze([coastRoadPoint(-64, 10.5), coastRoadPoint(-168.8, 10.5)]);
const POOL_WAVE_LOOK = Object.freeze({ thick: 0.24, mid: 0.88, swing: 0.13, period: 4.1, color: "whitewash", dirt: 0.55, mosaic: Object.freeze({ every: 4.1, span: 2, height: 0.27, lift: 0.52, proud: 0.012, start: 5.1 }) });

export const SCHOOL_FRONT = Object.freeze({
  meilun: Object.freeze({
    halls: Object.freeze([
      Object.freeze({ kind: "gym", at: at(127.8, -154.7), toward: at(165.8, -203.5), depth: 31.15 }),
      Object.freeze({ kind: "library", at: at(114.43, -268.5), toward: at(144.73, -307), depth: 26.3, front: 1.15 }),
      Object.freeze({ kind: "arcade", part: "wing", at: at(54.81, -172.18), toward: at(75.89, -197.57), depth: 6.45 }),
      Object.freeze({ kind: "arcade", part: "main", named: true, at: at(74.34, -201.59), toward: at(108.77, -243.06), depth: 10.2, front: 2.1 }),
      Object.freeze({ kind: "glass", at: coastPoint(90, 33), toward: coastPoint(60, 33), solids: GLASS_SOLIDS }),
      Object.freeze({ kind: "hotel", at: coastPoint(-5, 18.2), toward: coastPoint(-58.9, 18.2), depth: 16, front: 0 }),
      Object.freeze({ kind: "grey", at: at(...spot(42, -20.5)), toward: at(...spot(17.5, -20.5)), depth: 19.8, front: 0 }),
      Object.freeze({ kind: "teal", at: MINWU_TEAL.at, toward: MINWU_TEAL.toward, depth: MINWU_TEAL.depth, front: 0 }),
      Object.freeze({ kind: "laneEast", at: at(253.9, -302.6), toward: at(274.7, -327.8), solids: LANE_EAST_SOLIDS }),
      Object.freeze({ kind: "laneWest", at: at(259.83, -332.72), toward: at(248.53, -319.03), solids: LANE_WEST_SOLIDS }),
      XINYI_HALL,
      Object.freeze({ kind: "eighthTower", ...EIGHTH_TOWER_AT, solids: EIGHTH_TOWER_SOLIDS }),
      Object.freeze({ kind: "eighthSchool", ...EIGHTH_SCHOOL_AT, solids: EIGHTH_SCHOOL_SOLIDS }),
      ...(QUALITY.id === "low" ? [] : [Object.freeze({ kind: "eighthFlats", ...EIGHTH_FLATS_AT, solids: EIGHTH_FLATS_SOLIDS })]),
      ...TOWN_HALLS,
      Object.freeze({ kind: "pool", at: at(175.1, -123.7), toward: at(108.4, -45.3), solids: POOL_SOLIDS, hall: Object.freeze({ x: span(6.7, 64.8), z: span(14, 27.8) }) }),
    ]),
    fences: Object.freeze([
      Object.freeze({ kind: "bed", line: line([1.6, -133.6], [18.1, -155.8], [45.3, -189.9]) }),
      Object.freeze({ kind: "lowBars", hedge: false, piers: true, line: line([45.3, -189.9], [51.6, -187.0], [88.6, -231.3], [86, -241]) }),
      Object.freeze({ kind: "bed", line: line([86, -241], [90.96, -244.54], [99.57, -255.58]) }),
      Object.freeze({ kind: "bed", line: line([115.32, -261.31], [109.49, -266.36], [114.04, -272.2]) }),
      Object.freeze({ kind: "bed", line: line([111.8, -274.33], [137.71, -307.62]) }),
      Object.freeze({ kind: "planter", line: line([138.2, -308], [160.8, -337]), banners: true }),
      Object.freeze({ kind: "pipeRail", line: Object.freeze([coastPoint(115.6, 16.8), coastPoint(93.6, 16.8)]) }),
      Object.freeze({ kind: "panel", line: Object.freeze([coastPoint(93.4, 16.8), coastPoint(89, 16.8)]) }),
      Object.freeze({ kind: "panel", line: Object.freeze([coastPoint(88, 16.8), coastPoint(86.6, 16.8)]) }),
      Object.freeze({ kind: "lowBars", hedge: false, line: Object.freeze([coastPoint(86.4, 16.8), coastPoint(80.4, 16.8)]) }),
      Object.freeze({ kind: "wave", line: Object.freeze([coastPoint(80.4, 16.5), coastPoint(6.2, 16.5)]) }),
      Object.freeze({ kind: "solid", height: 2.1, line: Object.freeze([coastPoint(6.2, 16.5), coastPoint(4.6, 16.5), coastPoint(3, 24)]) }),
      Object.freeze({ kind: "lowBars", hedge: false, low: PARK_RAIL, line: Object.freeze([coastRoadPoint(-4, -8.8), coastRoadPoint(0, -8.8), coastRoadPoint(107, -8.8)]) }),
      Object.freeze({ kind: "solid", height: 2, line: Object.freeze([coastPoint(3, 24), coastPoint(0.8, 24)]) }),
      Object.freeze({ kind: "lowBars", hedge: false, line: Object.freeze([coastPoint(0.8, 30), coastPoint(-5, 30)]) }),
      Object.freeze({ kind: "wave", line: POOL_WAVE, wave: POOL_WAVE_LOOK }),
      Object.freeze({ kind: "lowBars", hedge: false, line: Object.freeze([...EIGHTH_BARS, coastPoint(115.7, 16.8)]) }),
      ...TOWN_FENCES,
    ]),
    huts: Object.freeze([]),
    parked: Object.freeze([Object.freeze({ from: at(110.1, -262.59), to: at(115.75, -257.8) })]),
    pillars: Object.freeze([Object.freeze({ at: at(109.35, -263.42), yaw: 2.478 })]),
    posts: Object.freeze([]),
    crossing: true,
    signs: Object.freeze([Object.freeze({ at: at(114.9, -279.4), yaw: 0.9 })]),
    flags: Object.freeze([Object.freeze({ at: at(158.1, -254.1), yaw: -2.255 })]),
    walkways: Object.freeze([Object.freeze({ from: coastPoint(82, 18.7), to: coastPoint(5, 18.7), vines: Object.freeze({ from: coastPoint(82, 18.7), to: coastPoint(38, 18.7) }) })]),
    plazaLamps: Object.freeze([75.1, 61.5, 49.8, 38, 26.2, 11.9].map((s) => coastPoint(s, 10.35))),
    gatePiers: Object.freeze([93.6, 88.5, 86.5].map((s) => Object.freeze({ at: coastPoint(s, 16.8), yaw: COAST_YAW }))),
    berms: Object.freeze([
      Object.freeze({ from: coastPoint(114, 16.8), to: coastPoint(94, 16.8), offset: span(0.3, 1.6), rise: span(0.25, 0.7), color: "bermGreen" }),
      Object.freeze({ from: POOL_WAVE[0], to: POOL_WAVE[1], offset: span(0.25, 9.2), rise: span(0.6, 1.0), color: "bermGreen" }),
    ]),
    lawnKerbs: true,
  }),
});

export const SCHOOL_FINE = Object.freeze({ meilun: Object.freeze({ radius: 2.4, cell: 160, view: 160, streetMerged: true, fineShadow: false }) });

export const SCHOOL_REPLACES =Object.freeze({ meilun: Object.freeze(["體育館", "亞緻會館游泳池", "圖資大樓", "科學館", "海岸路白色玻璃樓", "海岸路旅館主樓", "民權路對面深灰樓", "民權五街藍綠玻璃樓", "民權九街2巷粉紅樓", "民權九街2巷東側粉紅樓"]) });
