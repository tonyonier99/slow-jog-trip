import { GYM_PALMS } from "./palmConfig.js";
import { GATE_EXTRAS, GROUND_SITES } from "./campusGroundsConfig.js";
import { SCHOOL_REPLACES } from "./schoolFrontConfig.js";
import { BOUND_SITES } from "./campusBoundsConfig.js";
import { OUTER_WALL_SITES } from "./outerWallConfig.js";
import { EAST_SITES } from "./eastGateConfig.js";
import { PLAZA_SITES } from "./campusPlazaConfig.js";
import { MEILUN_CAMPUS_SITES } from "./meilunCampusDress.js";
import { EDGING_SITES } from "./campusEdgingConfig.js";
import { REC_HALL } from "./recHallConfig.js";
import { BUSINESS_SITES } from "./businessYard.js";
import { GONG } from "./gongHallConfig.js";
import { GONG_GROUNDS } from "./gongGroundsConfig.js";
import { GONG_SITES } from "./gongHallPlan.js";

// 規則見 docs/技術規範.md 第 9 節第 35、37 條。
const at = (x, z) => Object.freeze([x, z]);
const look = (tint, roughness, weather, extra = {}) => Object.freeze({ tint, roughness, metalness: 0, weather, ...extra });
const WEST = -Math.PI / 2;
const NORTH = Math.PI;

export const GATE_LOOK = Object.freeze({
  sandstone: look(0xf0dcc0, 0.9, "masonry", { texture: "large_sandstone_blocks", meters: 2.2, gain: 2.3 }),
  ashlar: look(0xfaeedb, 0.85, "masonry", { texture: "granite_tile_04", meters: 2.6, gain: 3.3 }),
  concrete: look(0xcfccc3, 0.9, "masonry", { texture: "concrete_wall_008", meters: 3 }),
  plaster: look(0xe4e1d8, 0.85, "masonry", { texture: "white_stucco_02", meters: 2.5 }),
  glass: look(0x3a4852, 0.12, null, { metalness: 0.45 }),
  metal: look(0x4a4d50, 0.55, "metal", { metalness: 0.5 }),
  white: look(0xeeede8, 0.55, "paintedMetal"),
  yellow: look(0xe8b923, 0.6, "paintedMetal"),
});

export const GATE_BARS = Object.freeze({ color: 0xf0efea, pitch: 0.12, wire: 0.28, far: Object.freeze([0.25, 0.6]), opacity: 0.97, roughness: 0.55, metalness: 0.2, diagonal: false, bars: true });

// 見 docs/技術規範.md 第 9 節第 172 條「方尖碑」。
export const PYLON = Object.freeze({
  base: Object.freeze([2.9, 2.0]),
  top: Object.freeze([0.9, 0.7]),
  height: 16.6,
  lean: 1,
  tip: Object.freeze({ height: 1.6, point: 0.06 }),
  plinth: Object.freeze({ grow: 0.3, height: 0.35 }),
  wing: Object.freeze({ length: 3.8, thick: 1.3, high: 6.4, low: 0.4, back: 0.2 }),
});

export const GUARD_DRUM = Object.freeze({
  radius: 3.1,
  sides: 28,
  base: 1.0,
  window: Object.freeze({ height: 1.75, inset: 0.12, mullions: 12, mullion: 0.13, transom: Object.freeze([0.07, 0.03, 1.25]) }),
  upper: 1.45,
  cap: Object.freeze({ out: 0.15, thick: 0.18 }),
  canopy: Object.freeze({ size: Object.freeze([4.4, 0.55, 7]), shift: Object.freeze([-4, 0.3]), lift: 3.25, column: 0.18, columnSides: 12, columnIn: 0.5, fascia: 0.12, light: Object.freeze([0.5, 0.05, 0.5]) }),
});

export const GUARD_BOOTH = Object.freeze({
  size: Object.freeze([3.2, 2.7]),
  base: 1.0,
  glass: 1.35,
  band: 0.45,
  frame: 0.07,
  pane: 0.85,
  transom: 0.95,
  roof: Object.freeze({ out: 0.25, thick: 0.18 }),
  canopy: Object.freeze({ width: 4.2, reach: 2.4, rise: 0.55, thick: 0.07, rib: 0.05, ribs: 4, strut: 0.06 }),
});

// 見 docs/技術規範.md 第 9 節第 80 條：西門南側是灰色平頂警衛亭（2025-10 街景），尺寸照照片目測。
// 見 docs/技術規範.md 第 9 節第 172 條「警衛亭」。
// 見 docs/技術規範.md 第 9 節第 182 條「西門警衛亭」。
export const GUARD_BOOTH_WEST = Object.freeze({ ...GUARD_BOOTH, size: Object.freeze([10.0, 6.0]), base: 0.85, glass: 1.35, band: 1.05, frame: 0.38, pane: 2.0, transom: null, roof: Object.freeze({ out: 0.12, thick: 0.14, look: "boothStone" }), canopy: null, wall: "boothStone", frameLook: "boothStone" });

export const BOOTH_STYLES = Object.freeze({ north: GUARD_BOOTH, west: GUARD_BOOTH_WEST });

export const SLIDING_GATE = Object.freeze({
  height: 1.5,
  tube: 0.07,
  clearance: 0.12,
  wheel: Object.freeze({ radius: 0.1, every: 1.8, sides: 10 }),
  stile: 0.1,
  post: Object.freeze([0.35, 1.7, 0.35]),
});

export const BOLLARD = Object.freeze({
  radius: 0.075,
  height: 0.8,
  cap: 0.1,
  band: Object.freeze({ grow: 1.05, drop: 0.16 }),
  sides: 10,
  chain: Object.freeze({ thick: 0.03, sag: 0.14, links: 3, from: 0.62 }),
});

const NONE = Object.freeze([]);
export const SITE_KINDS = Object.freeze(["pylons", "drums", "booths", "slides", "bollards", "aprons", "entrances", "porches", "nameWalls", "boards", "screens", "stones", "planters", "routes", "pavings", "floods", "lights", "hedges", "plates", "ponds", "pavilions", "boxJunctions", "slabGrids", "lakeDress", "parkings", "lawnDress", "bounds", "mosGates", "kiosks", "frames", "mirrors", "benches", "bins", "pots", "lamps", "treeRings", "studs", "posts", "stops", "edgeStops", "solids", "stepPads", "daises", "edgings", "drains", "joints", "pits", "walls", "hipKiosks", "westGates", "recHalls", "cubes", "eastGates", "renyanYards", "renyanLanes", "gardens", "gongHalls"]);
// 見 docs/技術規範.md 第 9 節第 136 條：rise 是整組零件往上抬的高度（站在抬高平台上的那一組），沒寫是 0。
const site = (parts) => Object.freeze({ ...Object.fromEntries(SITE_KINDS.map((kind) => [kind, NONE])), view: null, rise: 0, ...parts });

export const CAMPUS_GATES = Object.freeze({
  fengchia: Object.freeze({
    replaces: Object.freeze(["逢甲大學大門警衛室", ...REC_HALL.names, ...GONG.names]),
    noInfill: Object.freeze([Object.freeze([at(-276.5, -111), at(-235, -111), at(-235, 300), at(-276.5, 300)]), GONG_GROUNDS.noInfill]),
    // 見 docs/技術規範.md 第 9 節第 192 條「北面」：A38、A39 是矮而密的蒲葵，約 5.4 公尺一棵。
    palms: GYM_PALMS,
    sites: Object.freeze([
      site({
        pylons: Object.freeze([Object.freeze({ at: at(-269.6, 223.3), yaw: WEST })]),
        booths: Object.freeze([Object.freeze({ at: at(-266.1, 243.1), yaw: WEST, style: "west" })]),
        // 見 docs/技術規範.md 第 9 節第 172 條「路面」。
        westGates: Object.freeze([Object.freeze({ at: at(-277, 233) })]),
        ...GATE_EXTRAS.fengchia.west,
      }),
      site({
        booths: Object.freeze([Object.freeze({ at: at(-93.5, -106.3), yaw: NORTH })]),
        slides: Object.freeze([Object.freeze({ from: at(-109.8, -106.9), to: at(-103.9, -106.9) })]),
        bollards: Object.freeze([Object.freeze({ from: at(-97.6, -110.7), to: at(-88.4, -110.7), count: 6 })]),
        ...GATE_EXTRAS.fengchia.north,
      }),
      ...GROUND_SITES.fengchia.map(site),
      ...BOUND_SITES.fengchia.map(site),
      ...OUTER_WALL_SITES.fengchia.map(site),
      ...EAST_SITES.map(site),
      ...PLAZA_SITES.fengchia.map(site),
      ...EDGING_SITES.map(site),
      // 見 docs/技術規範.md 第 9 節第 177 條「育樂館專屬建模」。
      site({ recHalls: Object.freeze([REC_HALL.spot]) }),
      ...BUSINESS_SITES.map(site),
      // 見 docs/技術規範.md 第 9 節第 194 條「共善樓專屬建模」。
      ...GONG_SITES.map(site),
    ]),
  }),
  meilun: Object.freeze({
    replaces: SCHOOL_REPLACES.meilun,
    noInfill: NONE,
    palms: null,
    sites: Object.freeze([site(GATE_EXTRAS.meilun.gate), ...MEILUN_CAMPUS_SITES.map(site)]),
  }),
});

export const GATE_APRON = Object.freeze({ texture: "brick_4", tint: 0xb4705a, gain: 1.15, tile: 1.6, lift: 0.046, roughness: 0.9 });

export const GATE_SHADELESS = Object.freeze(["glass", "metal", "white", "yellow", "bars"]);

export const GATE_VIEW = Object.freeze({ hideBeyond: 330 });

export const GATE_STOPS = Object.freeze({ drumSides: 20, bollard: 0.15, column: 0.3, step: 0.6, rail: 0.12 });
