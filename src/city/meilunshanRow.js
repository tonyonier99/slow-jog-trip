// 見 docs/技術規範.md 第 9 節第 167 條。
const point = (x, z) => Object.freeze([x, z]);
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));

const COLORS = Object.freeze({
  roof: 0x8798a3,
  fascia: 0x3d6a92,
  ridge: 0x6f7f89,
  door: 0x9c2a2a,
  doorFrame: 0x3a3532,
  couplet: 0xc7282c,
  glass: 0x323a3e,
  winFrame: 0x3e8f8a,
  grille: 0xd6d7cf,
  rail: 0xe9e8e2,
  pot: 0x7f4630,
  potDark: 0x2e3030,
  awning: 0xc9ccc8,
  post: 0xa09080,
  tarp: 0xb8bdbd,
  tarpBlue: 0x7b858b,
  junk: 0x5b5148,
});

const SKINS = Object.freeze({
  tin: Object.freeze({ texture: "corrugated_iron", tile: 1.2, roughness: 0.55, metalness: 0.25 }),
  rust: Object.freeze({ texture: "rusty_metal_shutter", tile: 1.6, turn: true, roughness: 0.8, metalness: 0.15 }),
  plank: Object.freeze({ texture: "dark_wooden_planks", tile: 1.8, turn: true, roughness: 0.85, metalness: 0, gain: 6 }),
  cement: Object.freeze({ texture: "concrete_wall_007", tile: 2.6, roughness: 0.9, metalness: 0, gain: 1.7 }),
  cobble: Object.freeze({ texture: "pebble_embedded_concrete", tile: 0.9, roughness: 0.9, metalness: 0, gain: 3.6 }),
  paint: Object.freeze({ roughness: 0.6, metalness: 0.05 }),
});

const ROOF = Object.freeze({ thick: 0.05, overhang: 0.55, side: 0.3, fascia: Object.freeze([0.2, 0.03]), ridge: Object.freeze([0.18, 0.06]) });
const AWNING = Object.freeze({ height: 2.35, drop: 0.3, depth: 1.0, post: 0.09, bay: 2.6, skirt: 0.22 });
const WINDOW = Object.freeze({ frame: 0.05, bar: 0.018, every: 0.11, rows: 3, out: 0.07 });
const DOOR = Object.freeze({ frame: 0.07, couplet: Object.freeze([0.2, 1.3]), banner: 0.22, from: 0.55 });
const RAIL = Object.freeze({ height: 0.9, every: 0.13, bar: 0.03, cap: 0.05 });
const PLINTH = Object.freeze({ height: 0.45, skin: "cement", color: 0x8c8e8b });

const house = (front, depth, look) => Object.freeze({ kind: "house", front: Object.freeze(front.map(([x, z]) => point(x, z))), depth, ...look });
const shed = (front, depth, look) => Object.freeze({ kind: "shed", front: Object.freeze(front.map(([x, z]) => point(x, z))), depth, ...look });

const COUPLETS = Object.freeze({
  text: Object.freeze({ right: "平安如意", left: "吉祥滿門", top: "春滿人間" }),
  ink: 0x1d1d1d,
  ground: 0xc7282c,
  banner: 1.04,
  face: Object.freeze({ width: 1400, frame: 0.03, fill: 0.8, weight: 700, font: '"Kaiti TC", "STKaiti", "BiauKai", "PingFang TC", serif' }),
});
const HOUSES = list(
  house([[47.3, 99.0], [53.2, 94.4]], 12.5, { eave: 2.8, rise: 0.5, drop: 0.4, plinth: Object.freeze({ skin: "cobble", color: 0xc4c3bd, height: 0.6 }), body: Object.freeze({ skin: "cement", color: 0xbfc3c3 }), upper: Object.freeze({ from: 1.9, skin: "tin", color: 0xc4c7c3 }), west: Object.freeze({ skin: "plank", color: 0xb9b7b0, windows: list({ at: 0.55, width: 1.2, height: 0.9, sill: 0.9, grille: true }, { at: 0.82, width: 1.2, height: 0.9, sill: 0.9, grille: true }) }), doors: list(), windows: list({ at: 0.72, width: 1.2, height: 0.9, sill: 0.85, grille: true }) }),
  house([[54.77, 93.52], [60.28, 89.89]], 12, { eave: 2.7, rise: 0.5, body: Object.freeze({ skin: "cement", color: 0xb9bcbb }), face: Object.freeze({ skin: "plank", color: 0xcfcfca }), awning: AWNING, doors: list({ at: 0.24, width: 0.9, height: 1.9, couplets: true }), windows: list({ at: 0.68, width: 1.7, height: 1.1, sill: 0.9, grille: true }), bench: Object.freeze({ at: 0.68, length: 1.7, seat: 0.45, depth: 0.36, top: 0.05, leg: 0.06 }), pots: Object.freeze({ from: 0.03, to: 0.16, spacing: 0.42, v: -0.4, radius: 0.17, height: 0.32 }) }),
  house([[60.94, 89.45], [68.2, 84.65]], 9.6, { eave: 2.8, rise: 0.5, body: Object.freeze({ skin: "cement", color: 0xb2b4b2 }), face: Object.freeze({ skin: "plank", color: 0xbdb8ae }), awning: Object.freeze({ ...AWNING, height: 2.45 }), doors: list({ at: 0.55, width: 0.9, height: 1.9, couplets: true }), windows: list({ at: 0.82, width: 1.2, height: 1.05, sill: 0.95, grille: true }), rail: Object.freeze({ from: 0.04, to: 0.36, v: -0.75 }), pots: Object.freeze({ from: 0.4, to: 0.5, spacing: 0.5, v: -0.4, radius: 0.15, height: 0.3 }) }),
  house([[68.87, 84.21], [74.46, 80.52]], 9, { eave: 2.7, rise: 0.45, body: Object.freeze({ skin: "cement", color: 0xc9c5ba }), awning: Object.freeze({ ...AWNING, depth: 0.8 }), doors: list({ at: 0.3, width: 0.9, height: 1.9, couplets: true }), windows: list({ at: 0.72, width: 1.4, height: 1.05, sill: 0.95, grille: true }) }),
);

const size = (...values) => Object.freeze(values);
const junk = (u, v, dims, color, skin) => ({ at: point(u, v), size: size(...dims), color, ...(skin ? { skin } : {}) });
const tarp = (at, width, drop, color) => ({ at, width, drop, color });
const SHEDS = list(
  shed([[32.7, 108.4], [39.5, 104.1]], 7.5, { low: 1.6, high: 2.8, walls: 0x7a6d60, roof: 0xb07a5c, tarps: list(tarp(0.1, 1.5, 1.3, COLORS.tarp), tarp(0.3, 1.8, 1.6, COLORS.tarpBlue), tarp(0.52, 2.0, 1.1, COLORS.tarp), tarp(0.75, 1.6, 1.5, COLORS.junk), tarp(0.92, 1.2, 0.9, COLORS.tarp)), junk: list(junk(0.2, 0.25, [1.6, 0.25, 1.1], COLORS.junk), junk(0.45, 0.4, [2.4, 0.1, 1.6], COLORS.tarp), junk(0.78, 0.22, [1.0, 0.35, 0.8], COLORS.junk), junk(0.6, 0.12, [2.6, 0.08, 0.3], COLORS.post, "plank"), junk(0.35, 0.65, [1.4, 0.3, 1.0], COLORS.tarpBlue), junk(0.85, 0.6, [1.8, 0.06, 0.4], COLORS.post, "plank")) }),
  shed([[39.7, 104.27], [45.7, 100.66]], 11, { low: 1.7, high: 3.0, walls: 0x7f7468, roof: 0xa8705a, tarps: list(tarp(0.15, 1.6, 1.2, COLORS.tarp), tarp(0.45, 2.0, 1.5, COLORS.tarpBlue), tarp(0.72, 1.5, 1.4, COLORS.tarp)), junk: list(junk(0.3, 0.3, [2.0, 0.12, 1.3], COLORS.tarp), junk(0.68, 0.2, [1.2, 0.3, 0.9], COLORS.junk), junk(0.5, 0.55, [3.0, 0.07, 0.35], COLORS.post, "plank"), junk(0.15, 0.7, [1.2, 0.4, 1.2], COLORS.junk)) }),
);

const frameOf = ([[x0, z0], [x1, z1]]) => {
  const width = Math.hypot(x1 - x0, z1 - z0);
  const along = [(x1 - x0) / width, (z1 - z0) / width];
  return { width, along, inward: [-along[1], along[0]], at: (u, v) => [x0 + along[0] * u - along[1] * v, z0 + along[1] * u + along[0] * v] };
};

const potLine = (item) => {
  const frame = frameOf(item.front);
  const { from, to, v } = item.pots;
  return Object.freeze([point(...frame.at(from * frame.width, v)), point(...frame.at(to * frame.width, v))]);
};
export const ROW_POT_ROWS = Object.freeze(HOUSES.filter((item) => item.pots).map((item) => Object.freeze({ line: potLine(item), side: 1, offset: 0, lift: item.pots.height - 0.04, spacing: item.pots.spacing, scale: Object.freeze([0.32, 0.45]), mix: Object.freeze({ shrub: 2, fern: 1 }), herbScale: Object.freeze([0.45, 0.65]) })));

export const ROW_HOUSES = Object.freeze({ houses: HOUSES, sheds: SHEDS, colors: COLORS, skins: SKINS, roof: ROOF, window: WINDOW, door: DOOR, couplets: COUPLETS, rail: RAIL, plinth: PLINTH, sink: 0.4, stop: Object.freeze({ step: 2.4, radius: 1.5 }) });

export const ROW_GONE = Object.freeze([point(61.0, 96.3), point(54.3, 101.9), point(43.5, 111.7)]);
