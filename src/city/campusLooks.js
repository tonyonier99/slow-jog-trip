// 規則見 docs/技術規範.md 第 9 節第 49 條（逢甲校舍逐棟照維基共享資源照片）。
const CAMPUS_DETAIL = Object.freeze({ cooler: 0.35, cage: 0, cageBays: 0, balcony: 0, hood: 0, shed: 0, laundry: 0, awning: 0 });
const BARE_DETAIL = Object.freeze({ ...CAMPUS_DETAIL, cooler: 0 });
const look = (spec) => Object.freeze({ shop: false, grille: false, detail: CAMPUS_DETAIL, ...spec });
const list = (...items) => Object.freeze(items.map((item) => (typeof item === "object" ? Object.freeze(item) : item)));
const range = (count, start, step) => list(...Array.from({ length: count }, (_, index) => start + index * step));

const QIU = Object.freeze({ concrete: 0xb7b1a5, fin: 0xbcb6aa, panel: 0xa48a68, band: 0xc0bbb0, sign: 0xd2cdc2, soffit: 0xc8c3b8 });
const ADMIN = Object.freeze({ white: 0xe8e6df, bay: 0xeceae4, pilaster: 0xe3e1da, glass: 0x4c5a63 });
const ANNEX = Object.freeze({ wall: 0x8e877c, mint: 0xa8c2b0, screen: 0xe4e6e0, hole: 0x3c4146, canopy: 0xa9aaa5 });
const LIBRARY = Object.freeze({ concrete: 0xa7a8a4, pier: 0xabaca8, brim: 0xb6b7b3, canopy: 0x8c9196 });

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
      wall: "brushed_concrete",
      tone: QIU.concrete,
      window: Object.freeze({ wide: 0.86, tall: 0.4 }),
      spandrels: Object.freeze({ storeys: list(1, 2, 3, 4), color: QIU.panel, share: 0.3, out: 0.05 }),
      pilasters: Object.freeze({ every: 4.6, width: 0.42, out: 0.45, above: -3.4, color: QIU.fin }),
      brim: Object.freeze({ out: 0.65, thick: 1.2, drop: 2.9, color: QIU.band, back: 0.2 }),
      porch: porch(list(-97, 282), { color: QIU.soffit, width: 9.5, depth: 3.2, low: 4.2, high: 5.1, post: 0.45, sign: { share: 0.9, color: QIU.sign } }),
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
      blocks: list({ near: list(-223.4, 254.3), width: 11, low: 0, high: 9.9, out: 1.6, color: ADMIN.bay, windows: Object.freeze({ rows: list(3.2, 6.4), cols: 7, size: list(0.95, 1.75), color: ADMIN.glass, proud: 0.04, sill: 0.6, margin: 1.2 }) }),
      porch: porch(list(-223.4, 254.3), { color: ADMIN.bay, width: 13, depth: 5.5, low: 3.3, high: 3.75, post: 0.45, sign: { share: 0.02, color: ADMIN.bay } }),
    }),
    look({
      name: "行政二館",
      corridor: false,
      wall: "brushed_concrete",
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
      pilasters: Object.freeze({ every: 5.2, width: 0.7, out: 0.35, above: 0, color: LIBRARY.pier }),
      brim: Object.freeze({ out: 2.2, thick: 0.35, drop: 0, color: LIBRARY.brim, back: 0.3 }),
      roofTower: Object.freeze({ size: list(26, 6.5, 16), along: 0.5, color: LIBRARY.concrete, mast: null }),
      blocks: list({ near: list(-26, 221.5), width: 14, low: 4.6, high: 5.0, out: 4.5, color: LIBRARY.canopy }),
    }),
    look({ name: "忠勤樓", corridor: false, wall: "white_stucco_02", tone: 0xdcdad3, window: Object.freeze({ wide: 0.55, tall: 0.5 }) }),
    look({ name: "科學與航太館", detail: BARE_DETAIL, levels: 5, corridor: false, wall: "white_stucco_02", tone: 0xe9e9e5, window: Object.freeze({ wide: 0.5, tall: 0.32 }) }),
    look({ name: "學思樓", wall: "brushed_concrete", tone: 0xa9a8a3, window: Object.freeze({ wide: 0.92, tall: 0.55 }) }),
    look({ name: "文華創意中心", wall: "brushed_concrete", tone: 0xa3a29d }),
    look({ name: "共善樓", levels: 3, clutter: false, corridor: false, wall: "brushed_concrete", tone: 0x5d666d, ramp: VIRTUOS, window: Object.freeze({ wide: 0.93, tall: 0.86 }), detail: BARE_DETAIL }),
  ),
});
