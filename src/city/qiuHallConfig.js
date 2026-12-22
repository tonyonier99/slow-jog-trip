// 規則見 docs/技術規範.md 第 9 節第 193 條：丘逢甲紀念館專屬建模，只放數字。u 往東、v 往南（原點是西北角，館內座標），y 是實際公尺，t 是離牆面往外的距離。
const pair = (a, b) => Object.freeze([a, b]);
const list = (...items) => Object.freeze(items);
const f = (spec) => Object.freeze(spec);

// 見第 193 條「顏色」：北面背光、南面與東西端受光各一組，campusSkinConfig.js 認色後換底色與提亮。
export const QIU_COLORS = f({
  north: f({ fin: 0xb5b2aa, slab: 0xa9a69e, panel: 0xa98c69, wall: 0xaeaba3, frame: 0xc5c9c5, fascia: 0xbdbab2, room: 0x59625f }),
  south: f({ fin: 0xe0e2e2, slab: 0xb7b5ae, panel: 0xd99f86, wall: 0xe4e6e6, frame: 0xc3c6c2, fascia: 0xd3d2cb, room: 0x4d5a59 }),
  end: 0xb9b6ad, endDark: 0xa19e95, slit: 0xcf7f58, coping: 0x9b8a6d, eave: 0xc9c7c0, soffit: 0x8f8c85, joint: 0x77746d, sash: 0x8f9c99, redBase: 0x9c4a45, roof: 0x9d9a93, pipe: 0xc9ccca,
  orange: 0xb0664a, olive: 0x7f8f57, door: 0x24292b, doorFrame: 0x4b4f50, porch: 0xb9b7b2, rail: 0xd5d7d6, cooler: 0xd6d4cc, fan: 0x4a4b49,
  glass: list(list(0x6fa8a1, 0x86bab2, 0x5d8f8a, 0x9cc4bd), list(0x5b7472, 0x8a9a96, 0x4a5f5e, 0x9fb0aa)),
  punch: list(0x42524f, 0x55706c, 0x37453f, 0x4b625e),
  topGlass: list(0x7dbbb0, 0x93c9bf, 0x67a399, 0xa9d2ca),
});

const skin = (tones, base, tile, lift) => f({ tones: Object.freeze(tones), base, tile, lift });
const FORM = f({ size: pair(1.8, 0.9), joint: 0.008, grout: 0.9, tone: 0.03, offset: 0 });
const PLAIN = f({ size: pair(2.1, 1.2), joint: 0.005, grout: 0.95, tone: 0.015, offset: 0 });
const C = QIU_COLORS;
export const QIU_SKINS = list(
  skin([C.north.fin, C.north.slab, C.north.wall, C.north.fascia], 0xb7b3aa, FORM, 1.5),
  f({ tones: list(C.north.panel, C.porch), lift: 1.5 }),
  skin([C.south.fin, C.south.wall], 0xe6dfd0, PLAIN, 1.25),
  skin([C.south.panel], 0xf2a27c, PLAIN, 1.45),
  skin([C.end, C.endDark, C.eave], 0xc6b195, FORM, 0.85),
);

const LONG = 62.9;
const DEEP = 19.5;
const BAY = 4.15;
const FLOOR = 4.0;
const FIRST = 0.325;

export const QIU_HALL = f({
  name: "丘逢甲紀念館",
  place: f({ origin: pair(-125.4, 278.2), tilt: 0.0235 }),
  size: pair(LONG, DEEP),
  bay: BAY, bays: 15, first: FIRST, floor: FLOOR,
  sills: list(1.2, 5.2, 9.2, 13.2),
  // 見第 193 條「一層的組成」：由窗台往上依序是窗、遮陽板、氣窗、窗楣板、窗下牆（上一層）。
  row: f({ window: 1.5, shade: pair(1.5, 1.64), transom: 2.3, head: pair(2.3, 2.42), sill: 0.14 }),
  window: f({ panes: 4, bar: 0.06, back: -0.12 }),
  north: f({
    fin: f({ width: 0.44, out: 0.5 }), slab: f({ shade: 0.14, head: 0.2, sill: 0.24 }),
    // 見第 193 條「頂層懸挑」。
    crown: f({ out: 1.55, band: pair(15.7, 17.2), glass: pair(17.2, 19.7), parapet: pair(19.7, 21.6), coping: 0.16, east: 0.4, splits: 3, mullion: 0.2, curve: list(list(13.6, 0.5), list(14.6, 0.62), list(15.2, 0.92), list(15.7, 1.45)) }),
    entry: list(6, 7, 8),
  }),
  porch: f({ floor: 3.3, half: 6.75, out: 1.3, y: pair(6.75, 7.75), post: 0.42, doorTop: 6.3, posts: list(-6.4, -2.1, 2.1, 6.4), leaf: 6 }),
  stairRail: f({ at: list(-5.8, 5.8), from: list(1.0, 3.3), to: list(5.4, 1.2), high: 0.95, thick: 0.3 }),
  south: f({
    fin: f({ width: 0.42, out: 0.95 }), slab: f({ shade: 0.7, head: 0.5, sill: 0.62 }),
    blank: list(6, 8), strip: 7, small: f({ at: 0.62, half: 0.55, low: 0.35, high: 1.35 }), stripWindow: pair(0.0, 1.25),
    eave: f({ y: pair(20.3, 21.0), out: 1.35, coping: 0.12 }), base: 1.05,
  }),
  // 見第 193 條「東西兩端」：由北往南依序是頂層懸挑下的內凹、凸出的高翼牆、素牆、橘色窗下牆直縫、清水牆面與靠南一排小窗。
  end: f({
    recess: f({ v: pair(0, 4.6), back: -0.9 }), fin: f({ v: pair(4.6, 6.7), out: 0.55, top: 23.2 }), wall: pair(6.7, 9.5), slit: f({ v: pair(9.5, 11.8), back: -0.35 }), mass: pair(11.8, DEEP),
    small: f({ v: pair(17.0, 18.3), low: 0.1, high: 1.5 }), top: 21.0, joints: f({ every: 1.8, thick: 0.045, upright: 1.95 }),
  }),
  cooler: f({
    size: list(0.88, 0.66, 0.36), gap: 0.05, fan: 0.24,
    // 每筆：[第幾個開間, 開間內的位置比例, 第幾層窗]
    south: list(list(0, 0.3, 3), list(0, 0.75, 2), list(1, 0.25, 2), list(1, 0.75, 2), list(2, 0.25, 2), list(4, 0.7, 2), list(5, 0.8, 3), list(4, 0.75, 3), list(0, 0.25, 1), list(0, 0.75, 1), list(1, 0.3, 1), list(2, 0.25, 1), list(2, 0.75, 1), list(3, 0.7, 1), list(4, 0.75, 1), list(5, 0.75, 1), list(5, 0.2, 0), list(9, 0.25, 2), list(10, 0.3, 2), list(11, 0.25, 2), list(9, 0.25, 1), list(10, 0.25, 1), list(11, 0.25, 1), list(13, 0.75, 1), list(10, 0.25, 0), list(11, 0.3, 0), list(12, 0.7, 0), list(13, 0.75, 0), list(10, 0.3, 3), list(11, 0.75, 3), list(12, 0.25, 3), list(13, 0.75, 3)),
    north: list(list(2, 0.7, 3), list(4, 0.6, 3), list(5, 0.55, 2), list(4, 0.75, 1), list(3, 0.3, 2), list(10, 0.6, 2), list(11, 0.4, 3), list(12, 0.6, 1), list(2, 0.4, 1), list(9, 0.7, 3)),
  }),
  pipes: list(0.62, 25.4, 37.7, 62.2),
});
