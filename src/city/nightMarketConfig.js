// 規則見 docs/技術規範.md 第 9 節第 60、201 條（逢甲夜市街景：攤位、招牌、燈、人潮）。
import { WEST_STALL_KEEP_OUT } from "../venue/westGateConfig.js";
import { WENHWA } from "./wenhwaStreetConfig.js";
const list = (...items) => Object.freeze(items);

const STALL = Object.freeze({
  every: 3.0,
  out: list(2.6, 3.3),
  gapEvery: 5,
  junctionClear: 8,
  lineClear: 2.6,
  minEdge: 6,
  kinds: list("cart", "cart", "tent", "tent", "table", "rack", "cart", "tent"),
  radius: 0.75,
  pair: 0.6,
  overlap: 0.5,
  keep: -1.5,
  cart: Object.freeze({ length: 1.7, depth: 0.85, leg: 0.16, body: 0.9, case: 0.42, roof: 2.15, sign: list(2.2, 2.62), steel: 0xb8bcbf, glass: 0x9c8a66, roofColor: 0xd8d2c6, cover: 0x2f5f9a }),
  tent: Object.freeze({ length: 2.6, depth: 2, eave: 2.05, ridge: 2.45, post: 0.05, table: 0.78, sign: list(1.75, 2.05), tarps: list(0xc9302c, 0x2a63b5, 0xe8e6de, 0xf0b42a, 0x2f8a4c), stripe: 0xf3f1ea, stripes: 6, lamp: 0xfff4dc }),
  table: Object.freeze({ length: 1.4, depth: 0.75, height: 0.72, stool: 0.42, stools: list(0xd23a2a, 0x2f66c2, 0xe8c83a, 0x2f9a55) }),
  rack: Object.freeze({ length: 1.8, height: 1.6, rail: 0.03, cloth: list(0xe9e4da, 0x2b2f3a, 0xc94b5a, 0x6b8fb8, 0xd9b24a, 0x7d5a8c, 0x3f7a5c) }),
  gas: Object.freeze({ radius: 0.16, height: 0.6, sides: 8, at: list(0.28, 0.2), colors: list(0x6f8aa6, 0x8a8f94, 0xc0402f) }),
  bulb: Object.freeze({ size: 0.09, every: 0.5, drop: 0.16, color: 0xffe2a8 }),
  colors: Object.freeze({ signBack: 0x26282a, post: 0x929799, tableTop: 0xdedad0, rack: 0x6c7073 }),
  goods: list(0xc98a3a, 0xa8562a, 0xe8d6a8, 0x7a4524, 0xd9b458, 0x6f9a48, 0xb83a2a),
  tray: Object.freeze({ width: 0.26, depth: 0.2, gap: 0.06, low: 0.035, high: 0.09, rows: 2 }),
  standSign: Object.freeze({ width: 0.56, height: 0.84, foot: 0.25, share: 0.45, at: list(0.9, 1.1) }),
  skirt: Object.freeze({ inset: 0.06, y: list(0.26, 0.66), proud: 0.012 }),
});

const SHOP_SIGNS = Object.freeze({
  fade: list(0.7, 1.02),
  lit: Object.freeze({ dead: 0.1, level: list(0.55, 1) }),
  fascia: Object.freeze({ shares: Object.freeze({ long: 0.14, cloth: 0.05, bare: 0.24 }), margin: list(0.02, 0.32), low: list(0.05, 0.4), overShed: list(1, 1.4), shedProbe: 1.5, high: list(0.65, 1.35), ratio: list(0.19, 0.26), longRatio: list(0.12, 0.15), proud: list(0.34, 0.62), lean: list(0, 0.24), roll: 0.03 }),
  cloth: Object.freeze({ width: list(2.4, 3.8), low: list(0.2, 0.8), ratio: 4, proud: 0.35, roll: 0.12 }),
  lamps: Object.freeze({ every: 2.6, rise: 0.22, reach: 0.42, head: 0.06 }),
  upper: Object.freeze({ share: 0.32, wide: list(0.5, 0.94), low: list(0.3, 1.1), ratio: list(0.19, 0.3), proud: 0.36 }),
  blade: Object.freeze({ share: 0.62, second: 0.22, width: list(0.5, 1.2), low: list(0.6, 2.6), aspect: list(3.5, 4.4), least: 2.4, out: list(0.15, 1.5), thick: list(0.12, 0.28), trussFrom: 0.45 }),
  sideBox: Object.freeze({ share: 0.42, tall: 0.35, width: list(1.0, 1.7), tallWidth: list(0.5, 0.75), low: list(-0.05, 0.9), near: 0.35 }),
  awning: Object.freeze({ share: 0.26, reach: list(0.8, 1.4), fall: 0.32, valance: 0.26, stripes: 8, pale: 0xe9e4d6, colors: list(0xa82a22, 0x8a5a24, 0x2f5a48, 0x34507a, 0x6e6a62, 0xb98a2a) }),
  led: Object.freeze({ share: 0.14, width: 2.4, high: 0.26, drop: 0.12, proud: 0.12 }),
  standing: Object.freeze({ share: 0.34, width: list(0.45, 0.62), edge: 0.5, foot: 0.12, out: 0.5, lean: 0.16 }),
  note: Object.freeze({ share: 0.4, width: list(0.3, 0.5), low: list(1.05, 1.4), edge: 0.35, proud: 0.03, roll: 0.03 }),
  hanging: Object.freeze({ width: 1.1, low: 1.76, high: 2.08, out: 0.3, along: 0.6 }),
  banner: Object.freeze({ every: 5.5, width: 1.9, ratio: 4, drop: 0.25, scale: list(0.75, 1.2), cloth: 0.2 }),
});

const NORTH_SOUTH = list(0, 1);
const EAST_WEST = list(1, 0);
const ROAD_SIGNS = Object.freeze({
  look: Object.freeze({ low: 2.85, step: 0.5, wide: 0.9, thick: 0.012, gap: 0.06, post: 0.035 }),
  posts: list(
    Object.freeze({ at: list(-297.5, -107.2), pole: 3.4, plates: list(Object.freeze({ name: "文華路", along: NORTH_SOUTH }), Object.freeze({ name: "西安街", along: EAST_WEST })) }),
    Object.freeze({ at: list(-282.5, 238.6), pole: 0, plates: list(Object.freeze({ name: "文華路", along: list(0, -1) }), Object.freeze({ name: "逢甲路", along: list(-1, 0) })) }),
  ),
});

const CANOPY_SHEDS = Object.freeze({ use: "shed", maxLevels: 1, reach: 9, height: 3.35, slab: 0.08, post: 0.09, postEvery: 4.5, edgeLift: 0.25, color: 0xb9bdbe, under: 0x8d9295 });

const LIGHT = Object.freeze({
  pool: Object.freeze({ radius: 3.2, lift: 0.05, color: 0xffc98a, glow: 0.16, shopEvery: 3.2, shopOut: 1.2 }),
  lamps: Object.freeze({ every: 2, height: 3.1, share: 0.09 }),
  shops: Object.freeze({ every: 11, height: 3.2, out: 2.4, share: 0.16 }),
  glow: Object.freeze({ bulbsMaterial: Object.freeze({ glow: 2.4, roughness: 0.5, warm: null }), tubesMaterial: Object.freeze({ glow: 1.8, roughness: 0.4, warm: null }) }),
});

const CROWD = Object.freeze({ count: 3, lowCount: 0, focus: 4, lowFocus: 2, focusOffset: 2, standers: 0.35, spawnNear: 7, spawnFar: 42, despawn: 52, spread: 3.2, stallGap: 0.4, minRun: 8, tries: 6, reach: 40, standOut: 1.45, pace: list(0.55, 1.05) });

export const MARKET = Object.freeze({
  fengchia: Object.freeze({
    streets: list("文華路", "逢甲路", "文華路138巷", "文華路162巷"),
    stallStreets: list("文華路", "逢甲路"),
    stallAreas: WENHWA.stallAreas,
    stallKeepOut: WEST_STALL_KEEP_OUT,
    facing: Object.freeze({ reach: 14, probe: 2, clear: 2.5, minEdge: 3, step: 0.5 }),
    stall: STALL,
    signs: SHOP_SIGNS,
    roadSigns: ROAD_SIGNS,
    sheds: CANOPY_SHEDS,
    light: LIGHT,
    crowd: CROWD,
    view: 150,
  }),
});
