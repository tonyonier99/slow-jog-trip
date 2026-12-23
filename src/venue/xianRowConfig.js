const at = (x, z) => Object.freeze([x, z]);
const list = (...items) => Object.freeze(items.map((item) => (typeof item === "object" ? Object.freeze(item) : item)));
const f = (spec) => Object.freeze(spec);
const look = (tint, roughness, extra = {}) => f({ tint, roughness, metalness: 0, weather: null, ...extra });
const matt = (tint) => look(tint, 0.9);
const tile = (tint) => look(tint, 0.75, { texture: "tw_small_tile", meters: 0.8, gain: 1.35, weather: "masonry" });
const band = (tint) => look(tint, 0.9, { texture: "white_stucco_02", meters: 2.2, gain: 1.35, weather: "masonry" });
const tin = (tint, gain = 2.2) => look(tint, 0.6, { texture: "corrugated_iron", meters: 1.9, gain });
const shutter = (tint, gain) => look(tint, 0.6, { texture: "painted_metal_shutter", meters: 2.4, gain });

export const XIAN_LOOK = f({
  xianTile: tile(0xab8f7f),
  xianTilePink: tile(0xa57d72),
  xianTileGrey: tile(0x9c988c),
  xianTileCream: tile(0xb9ae98),
  xianClay: look(0xd9a35c, 0.8, { texture: "clay_roof_tiles_02", meters: 2.0, gain: 1.15 }),
  xianTileWhite: look(0xe2e2de, 0.7, { texture: "white_stucco_02", meters: 2.6, gain: 1.7, weather: "masonry" }),
  xianPlaster: look(0xd3cdc2, 0.9, { texture: "white_stucco_02", meters: 2.6, gain: 1.15, weather: "masonry" }),
  xianGreenWall: look(0xb4c8b0, 0.9, { texture: "white_stucco_02", meters: 2.6, gain: 1.9, weather: "masonry" }),
  xianRust: tin(0x6b4636),
  xianTin: tin(0x9ea19d),
  xianTinGreen: tin(0x6f8a72),
  xianTinPale: tin(0xc3c3ba),
  xianShutter: shutter(0xcfccc0, 3),
  xianShutterGrey: shutter(0x9c9f9c, 2.6),
  xianPink: band(0xb58a80),
  xianBand: band(0xb39f8f),
  xianBandGrey: band(0x9b978c),
  xianBandCream: band(0xc0b59f),
  ...Object.fromEntries(Object.entries({
    xianPipe: 0xd9d8d2, xianIron: 0x7d7f7c, xianIronPale: 0xd6d5cc, xianIronRust: 0x7a5a48,
    xianAlu: 0xb9bdbd, xianDark: 0x26282a, xianDim: 0x3b342d, xianFloor: 0x77726a, xianSoffit: 0xb8b9b6, xianCool: 0xd5d4cc, xianCoolGrill: 0x8b8e8d, xianFan: 0x2c2f31,
    xianSheet: 0xc9beaa, xianBrown: 0x6a4534, xianWhite: 0xe6e6e1, xianRed: 0xb8302c, xianSteel: 0xa7abad, xianYellow: 0xe3a51c, xianBlack: 0x1c1d1f, xianStone: 0xa7a298, xianSoil: 0x4f4335, xianLeaf: 0x4c6636, xianLeafPale: 0xa9c1a4, xianGlassPale: 0x9fb0af, xianTeal: 0x2c6f78,
    xianRubble: 0x6b665e, xianJoint: 0x9c9a94, xianFlue: 0x74777a, xianCard: 0x8a6a50, xianCardPale: 0xb8ad96, xianCardRed: 0x8c4038, xianCardGreen: 0x5f7350, xianCardBlue: 0x51697a,
  }).map(([key, tint]) => [key, matt(tint)])),
});
export const XIAN_SHADELESS = list("northSign", "cornerGlass", "xianBars", "xianLattice", "xianNet", "xianRail", "xianTile", "xianTilePink", "xianTileGrey", "xianTileCream", "xianShutter", "xianShutterGrey", "xianClay", "xianRust", "xianTin", "xianTinGreen", "xianTinPale");

const mesh = (color, extra) => f({ color, far: list(0.25, 0.6), opacity: 0.98, roughness: 0.6, metalness: 0.2, diagonal: false, ...extra });
export const XIAN_MESHES = f({
  xianBars: mesh(0xcfcdc3, { pitch: 0.13, wire: 0.17, bars: true }),
  xianNet: mesh(0x9aa3a3, { pitch: 0.09, wire: 0.12, diagonal: true, far: list(0.2, 0.35) }),
  xianRail: mesh(0x222426, { pitch: 0.125, wire: 0.36, bars: true, metalness: 0.35 }),
  xianLattice: mesh(0xc7bda8, { pitch: 0.15, wire: 0.2, diagonal: true }),
});

export const ROW_RING = f({ west: at(-158.2, -119.35), corner: at(-106.2, -121.6), north: at(-106.7, -142.3), back: at(-158.7, -142.3) });
export const ROW_WALL = f({ low: 3.9, floor: 3.1, floors: 4, parapet: 17.3, roof: 16.3, unit: 4.727, units: 11 });

export const ROW_STYLES = list("csacxsaxxcb", "xacscbxscsb", "bcsxacsbacb", "sabcxsacbxb");
export const ROW_TILES = list("xianTilePink", "xianTile", "xianTileGrey", "xianTilePink", "xianTile", "xianTileCream", "xianTilePink", "xianTile", "xianTilePink", "xianTileCream", "xianTileCream");
export const ROW_BANDS = list("xianPink", "xianBand", "xianBandGrey", "xianPink", "xianBand", "xianBandCream", "xianPink", "xianBand", "xianPink", "xianBandCream", "xianBandCream");

export const ROW_BAY = f({
  out: 0.62, band: 0.86, slab: 0.14, inset: 0.12, head: 2.74,
  window: f({ y: list(0.95, 2.45), side: 0.55, deep: 0.14, bar: 0.05, sashes: 4 }),
  rail: f({ thick: 0.035, levels: list(0.02, 0.5, 1) }),
  canopy: f({ rise: 0.42, out: 1.12, thick: 0.03 }),
  flat: f({ windows: list(list(0.55, 1.85), list(2.75, 4.05)), y: list(1.05, 2.35), cooler: list(2.0, 0.42) }),
  cooler: f({ size: list(0.78, 0.56, 0.32) }),
  pipes: list(4.72, 14.18, 23.6, 33.1, 42.4),
});

export const ROW_ROOFS = list(
  f({ s: list(0.2, 13.9), y: list(16.3, 18.5), t: list(-7, -0.35), over: 1.25, drop: 0.55, look: "xianRust", wall: "xianTin" }),
  f({ s: list(18.9, 28.2), y: list(16.3, 18.9), t: list(-8, -0.25), over: 1.35, drop: 0.6, look: "xianRust", wall: "xianTinPale" }),
  f({ s: list(33.2, 42.4), y: list(16.3, 18.4), t: list(-6, -0.6), over: 0.9, drop: 0.4, look: "xianTinGreen", wall: "xianTin" }),
);
export const ROW_TANKS = list(list(16.4, -4), list(30.6, -5), list(45, -6), list(47, -6));

const front = (kind, s0, s1, extra = {}) => f({ kind, s: list(s0, s1), y: list(0.06, 3.0), look: "xianShutterGrey", ...extra });
export const ROW_FRONTS = list(
  front("shutter", 0.5, 4.3, { look: "xianShutter" }),
  front("glass", 5.2, 9.0),
  front("shutter", 9.9, 13.5),
  front("shutter", 14.6, 18.4, { look: "xianShutter" }),
  front("shutter", 19.2, 22.6),
  front("shop", 24.0, 27.6),
  front("shop", 28.6, 32.8),
  front("door", 33.5, 34.7, { y: list(0.06, 2.3) }),
  front("glass", 35.3, 38.6),
  front("shutter", 39.4, 42.2, { look: "xianShutter" }),
  front("glass", 43.4, 47.4, { y: list(0.06, 2.9) }),
  front("glass", 47.9, 51.3, { y: list(0.06, 2.9) }),
);
export const ROW_SHOP = f({ deep: 2.6, shutter: 0.14, counter: f({ high: 0.95, deep: 0.55 }), shelf: f({ levels: list(0.5, 1.0, 1.5, 2.0), deep: 0.4 }), item: 0.2, goods: list("xianCard", "xianCardPale", "xianCardRed", "xianCardGreen", "xianCardBlue", "xianCardPale", "xianWhite") });

const board = (name, s, y, t, extra = {}) => f({ name, s: list(...s), y: list(...y), t: list(...t), ...extra });
export const ROW_BOARDS = list(
  board("ice", [27.2, 34.4], [4.35, 7.1], [0.95, 1.22]),
  board("fruit", [28.7, 33.9], [3.05, 4.2], [1.0, 1.06]),
  board("chicken", [5.0, 9.2], [3.1, 4.0], [0.5, 0.72]),
  board("douhua", [35.0, 39.0], [3.1, 3.95], [0.35, 0.58]),
  board("buffet", [14.4, 18.6], [4.0, 4.9], [0.68, 0.88]),
);
export const ROW_BLADES = list(
  f({ name: "rent", s: 13.95, y: list(6.4, 9.0), t: list(0.75, 1.55) }),
  f({ name: "wash", s: 23.4, y: list(4.6, 7.3), t: list(0.75, 1.6) }),
  f({ name: "water", s: 9.45, y: list(4.3, 6.7), t: list(0.75, 1.5) }),
  f({ name: "rent", s: 42.6, y: list(5.4, 7.9), t: list(0.75, 1.5) }),
);
export const ROW_AWNINGS = list(
  f({ s: list(14.2, 22.8), y: list(3.85, 3.15), out: 1.45, look: "xianSheet", under: "xianSoffit", stripes: 0, skirt: 0 }),
  f({ s: list(23.4, 28.2), y: list(4.3, 3.2), out: 1.5, look: "xianSheet", under: "xianSheet", stripes: 7, skirt: 0.28 }),
  f({ s: list(0.4, 4.4), y: list(3.6, 3.15), out: 1.3, look: "xianTinGreen", under: "xianSoffit", stripes: 0, skirt: 0 }),
  f({ s: list(9.6, 13.7), y: list(3.7, 3.2), out: 1.3, look: "xianTinPale", under: "xianSoffit", stripes: 0, skirt: 0 }),
  f({ s: list(39.2, 42.4), y: list(3.7, 3.2), out: 1.2, look: "xianTinPale", under: "xianSoffit", stripes: 0, skirt: 0 }),
);
export const ROW_AWNING_STRIPE = "xianBrown";

export const NOODLE = f({
  s: list(23.7, 28.3), out: 1.75, canvas: f({ y: list(2.95, 2.45), sag: 0.12 }), sign: f({ y: list(1.66, 2.08) }),
  posts: 0.06, counter: f({ y: list(0.06, 0.95), t: list(1.1, 1.7) }), hood: f({ y: list(1.05, 1.5), s: list(24.2, 25.6) }),
});
export const ROW_CLUTTER = f({
  planters: list(f({ s: list(29.2, 33.0), t: list(0.75, 1.2) }), f({ s: list(38.8, 41.2), t: list(0.35, 0.75) })),
  stones: list(...Array.from({ length: 17 }, (_, index) => at(29.2 + index * 0.24, 1.32 + ((index * 7) % 5) * 0.05))),
  cart: f({ s: list(6.0, 8.2), t: list(0.45, 1.35), high: 1.02, roof: 2.15 }),
  flue: list(list(33.15, 4.2, 0.18), list(33.15, 2.9, 0.18), list(33.15, 2.62, 0.5), list(33.15, 2.62, 1.0)),
  flueThick: 0.15,
  crates: list(at(10.2, 0.5), at(11.0, 0.5), at(22.9, 0.6), at(40.0, 0.5)),
});

export const STORE = f({
  band: f({ y: list(3.3, 4.84), out: f({ south: 0.5, east: 1.0 }), south: 8.6, east: 9.4, lid: 0.09 }),
  eastFronts: list(front("glass", 0.5, 3.4), front("shutter", 3.9, 7.4, { look: "xianSheet", y: list(0.06, 3.05) }), front("glass", 7.9, 11.5), front("shutter", 13, 16.6), front("shutter", 17.4, 20.9, { look: "xianShutter" })),
  eastWindows: list(list(1.2, 3.0), list(5.6, 7.4), list(10.0, 11.8), list(14.4, 16.2), list(18.4, 20.2)),
  sale: f({ s: 0.9, y: list(2.62, 3.2), t: list(0.12, 1.02) }),
  flag: f({ s: list(0.7, 3.2), y: list(0.3, 1.9), t: 0.5 }),
  posters: list(f({ name: "poster", s: list(44.0, 45.4), y: list(0.95, 1.85) }), f({ name: "poster", s: list(48.4, 49.8), y: list(0.95, 1.85) })),
  units: list(list(0.7, 5.05), list(1.75, 5.05), list(3.3, 5.0)),
  white: f({ y: list(3.9, 7.0) }),
});
