// 規則見 docs/技術規範.md 第 9 節第 49、60、79 條（逢甲校舍逐棟照維基共享資源照片；專屬模型在 campusModelConfig.js）。
import { ADMIN_MODELS, LIBRARY_MODELS, QIU_MODELS, SCI_MODELS, WENHWA_NORTH_MODELS, WENHWA_SOUTH_MODELS, ZHONGQIN_MODELS } from "./campusModelConfig.js";
const CAMPUS_DETAIL = Object.freeze({ cooler: 0.35, cage: 0, cageBays: 0, balcony: 0, hood: 0, shed: 0, laundry: 0, awning: 0 });
const BARE_DETAIL = Object.freeze({ ...CAMPUS_DETAIL, cooler: 0 });
const look = (spec) => Object.freeze({ shop: false, grille: false, detail: CAMPUS_DETAIL, ...spec });
const list = (...items) => Object.freeze(items.map((item) => (typeof item === "object" ? Object.freeze(item) : item)));
const range = (count, start, step) => list(...Array.from({ length: count }, (_, index) => start + index * step));

const QIU = Object.freeze({ concrete: 0xb7b1a5, fin: 0xbcb6aa, panel: 0xa48a68, band: 0xc0bbb0, sign: 0x4a4845, soffit: 0xb9b4a9, cooler: 0.06 });
const ADMIN = Object.freeze({ white: 0xe8e6df, pilaster: 0xe3e1da });
const ANNEX = Object.freeze({ wall: 0xa7b09f, mint: 0xa8c2b0, screen: 0xe4e6e0, hole: 0x3c4146, canopy: 0xa9aaa5 });
const LIBRARY = Object.freeze({ concrete: 0xa7a8a4, brim: 0xb6b7b3 });
const XUESI = Object.freeze({ shade: 0xc6c5bf, tower: 0xd3d2cc });
const WENHWA = Object.freeze({ northName: "文華創意中心北段", north: 0xcfd0cb, south: 0xb9bab5 });
const ZHONGQIN = Object.freeze({ wall: 0xe4e3dd, tower: 0xe9e8e3, top: 0xdedcd6, hole: 0x4a5258 });
const zhongqinWindows = (storeys) => Object.freeze({ rows: range(storeys, 17.2, 3.2), cols: 5, size: list(1.3, 1.3), color: ZHONGQIN.hole, proud: 0.03, sill: 0.9, margin: 1.2 });

const porch = (near, { color, width, depth, low, high, post, sign }) =>
  Object.freeze({
    color, post: color, along: 0.5, width, depth, low, high, postSize: post, postInset: 0.3, near,
    soffit: Object.freeze({ height: 0.2, inset: 0.2, color }),
    sign: Object.freeze({ share: sign.share, low: 0.12, high: 0.88, proud: 0.04, color: sign.color }),
    plinth: Object.freeze({ height: 0.1, out: 0.05, color }),
  });

const VIRTUOS = Object.freeze({
  axis: list(1, 0),
  from: list(104, 0.8),
  to: list(246, 10.5),
  lift: 0.02,
  stripes: Object.freeze({ widths: list(2.6, 1.0), colors: list(0x66805a, 0xd6dad6), lowScale: 2 }),
  eave: Object.freeze({ drop: 1.0, out: 0.04, color: 0x3a3c3f }),
});

export const CAMPUS_LOOKS = Object.freeze({
  fengchia: list(
    look({
      name: "丘逢甲紀念館",
      corridor: false,
      detail: Object.freeze({ ...CAMPUS_DETAIL, cooler: QIU.cooler }),
      wall: "brushed_concrete",
      levels: 5,
      tone: QIU.concrete,
      window: Object.freeze({ wide: 0.86, tall: 0.4 }),
      spandrels: Object.freeze({ storeys: list(1, 2, 3), color: QIU.panel, share: 0.3, out: 0.05 }),
      pilasters: Object.freeze({ every: 4.6, width: 0.42, out: 0.45, above: -3.4, color: QIU.fin }),
      brim: Object.freeze({ out: 0.65, thick: 1.2, drop: 2.9, color: QIU.band, back: 0.2 }),
      porch: porch(list(-97, 282), { color: QIU.soffit, width: 9.5, depth: 3.2, low: 4.15, high: 5.15, post: 0.45, sign: { share: 0.86, color: QIU.sign } }),
      models: QIU_MODELS,
    }),
    look({
      name: "行政大樓",
      corridor: false,
      levels: 2,
      wall: "white_stucco_02",
      tone: ADMIN.white,
      roof: "paleBlue",
      window: Object.freeze({ wide: 0.84, tall: 0.5 }),
      pilasters: Object.freeze({ every: 4.4, width: 0.35, out: 0.12, above: 0, color: ADMIN.pilaster }),
      models: ADMIN_MODELS,
    }),
    look({
      name: "行政二館",
      corridor: false,
      wall: "tw_small_tile",
      tone: ANNEX.wall,
      window: Object.freeze({ wide: 0.7, tall: 0.5 }),
      pilasters: Object.freeze({ every: 7.8, width: 0.55, out: 0.3, above: 0.2, color: ANNEX.mint }),
      blocks: list(
        { near: list(-156.5, 253.8), width: 8.3, low: 3.7, high: 13.6, out: 0.35, color: ANNEX.mint },
        { near: list(-156.5, 253.8), width: 7.3, low: 4.1, high: 13.2, out: 0.5, color: ANNEX.screen, windows: Object.freeze({ rows: range(9, 4.4, 1.0), cols: 6, size: list(0.42, 0.42), color: ANNEX.hole, proud: 0.03, sill: 0, margin: 0.4, fullOnly: true }) },
      ),
      porch: porch(list(-156.5, 253.8), { color: ANNEX.canopy, width: 13, depth: 3.0, low: 3.2, high: 3.7, post: 0.4, sign: { share: 0.02, color: ANNEX.canopy } }),
    }),
    look({
      name: "逢甲大學圖書館",
      detail: BARE_DETAIL,
      levels: 4,
      corridor: false,
      wall: "brushed_concrete",
      tone: LIBRARY.concrete,
      window: Object.freeze({ wide: 0.95, tall: 0.9 }),
      brim: Object.freeze({ out: 3.6, thick: 0.26, drop: 0, color: LIBRARY.brim, back: 0.3 }),
      roofTower: Object.freeze({ size: list(26, 6.5, 16), along: 0.5, color: LIBRARY.concrete, mast: null }),
      models: LIBRARY_MODELS,
    }),
    look({
      name: "忠勤樓",
      levels: 5,
      corridor: false,
      wall: "tw_small_tile",
      tone: ZHONGQIN.wall,
      window: Object.freeze({ wide: 0.55, tall: 0.5 }),
      blocks: list(
        { near: list(-251, 208.9), width: 15, low: 0, high: 32, out: 0.6, back: 14, color: ZHONGQIN.tower, windows: zhongqinWindows(5) },
        { near: list(-199, 207.8), width: 15, low: 0, high: 29, out: 0.6, back: 14, color: ZHONGQIN.tower, windows: zhongqinWindows(4) },
        { near: list(-225, 208.4), width: 20, low: 15.8, high: 22.4, out: -7, back: 15, color: ZHONGQIN.top },
      ),
      models: ZHONGQIN_MODELS,
    }),
    look({ name: "科學與航太館", detail: BARE_DETAIL, levels: 5, corridor: false, wall: "white_stucco_02", tone: 0xf1f1ed, window: Object.freeze({ wide: 0.34, tall: 0.26 }), models: SCI_MODELS }),
    look({
      name: "學思樓",
      wall: "brushed_concrete",
      tone: 0xa9a8a3,
      window: Object.freeze({ wide: 0.92, tall: 0.55 }),
      spandrels: Object.freeze({ storeys: range(8, 1, 1), color: XUESI.shade, share: 0.1, out: 1.15 }),
      blocks: list({ near: list(-222, -74.1), width: 6.5, low: 0, high: 31.6, out: 1.8, color: XUESI.tower }),
    }),
    look({ name: "文華創意中心", levels: 3, corridor: false, wall: "brushed_concrete", tone: WENHWA.south, detail: BARE_DETAIL, window: Object.freeze({ wide: 0.5, tall: 0.42 }), models: WENHWA_SOUTH_MODELS }),
    look({ name: WENHWA.northName, levels: 4, corridor: false, wall: "brushed_concrete", tone: WENHWA.north, detail: BARE_DETAIL, window: Object.freeze({ wide: 0.78, tall: 0.5 }), models: WENHWA_NORTH_MODELS }),
    look({ name: "共善樓", levels: 3, clutter: false, corridor: false, wall: "brushed_concrete", tone: 0x4a5258, ramp: VIRTUOS, window: Object.freeze({ wide: 0.93, tall: 0.86 }), detail: BARE_DETAIL }),
  ),
});

// 見 docs/技術規範.md 第 9 節第 80 條：文華創意中心在摩斯門（z −47～−31.5）斷開成南北兩段，原本 OSM 外框的第一點落在南段內所以被取代。
const ring = (...points) => Object.freeze(points.map((point) => Object.freeze(point)));
export const CAMPUS_ADDITIONS = Object.freeze({
  fengchia: Object.freeze([
    Object.freeze({ name: WENHWA.northName, use: "university", levels: 4, ring: ring([-271.86, -47.0], [-266.16, -47.0], [-267.9, -97.5], [-273.6, -97.3]) }),
    Object.freeze({ name: "文華創意中心", use: "university", levels: 3, ring: ring([-270.0, 13.0], [-263.9, 12.8], [-265.62, -31.5], [-271.33, -31.5]) }),
  ]),
});
