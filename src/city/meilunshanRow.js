import { FIN_WALL, GLASS_FRONT, WRECK_JUNK, YARD_FRONT } from "./meilunshanRowFronts.js";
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
  house([[47.3, 99.0], [53.2, 94.4]], 12.5, { eave: 3.45, rise: 0.5, drop: 0.2, plinth: Object.freeze({ skin: "cobble", color: 0xc4c3bd, height: 0.6 }), body: Object.freeze({ skin: "cement", color: 0xdcebf5 }), upper: Object.freeze({ from: 2.35, skin: "tin", color: 0xf4f7f4 }), west: Object.freeze({ skin: "plank", color: 0xb9b7b0, windows: list({ at: 0.55, width: 1.2, height: 0.9, sill: 0.9, grille: true }, { at: 0.82, width: 1.2, height: 0.9, sill: 0.9, grille: true }) }), doors: list(), windows: list(), extras: FIN_WALL }),
  house([[53.4, 94.4], [57.2, 91.9]], 12, { eave: 3.2, rise: 0.5, body: Object.freeze({ skin: "cement", color: 0xdfe2df }), face: Object.freeze({ skin: "plank", color: 0xd4cfd0 }), doors: list(), windows: list({ at: 0.144, width: 1.1, height: 1.75, sill: 0.3, grille: true, tone: 0xdedfd9 }), bench: Object.freeze({ at: 0.163, length: 1.5, seat: 0.5, depth: 0.36, top: 0.06, leg: 0.06 }), extras: GLASS_FRONT }),
  house([[59.13, 92.34], [68.65, 86.06]], 9.6, { eave: 4.1, rise: 2.2, trim: Object.freeze({ roof: 0x8f6a55, fascia: 0x7a4334, ridge: 0x7a4334 }), body: Object.freeze({ skin: "cement", color: 0xf0ece0 }), upper: Object.freeze({ from: 2.5, skin: "tin", color: 0xf0d98c }), awning: Object.freeze({ ...AWNING, height: 2.5, skirt: 0.06 }), doors: list({ at: 0.08, width: 0.85, height: 1.95, tone: 0xe3e5e0 }), windows: list({ at: 0.32, width: 1.7, height: 1.35, sill: 0.85, grille: true, tone: 0xe6e7e1 }, { at: 0.68, width: 1.7, height: 1.35, sill: 0.85, grille: true, tone: 0xe6e7e1 }), rail: Object.freeze({ from: 0.02, to: 0.26, v: -0.95, every: 0.26, rows: 4 }), extras: YARD_FRONT }),
);

const size = (...values) => Object.freeze(values);
const junk = (u, v, dims, color, skin) => ({ at: point(u, v), size: size(...dims), color, ...(skin ? { skin } : {}) });
const tarp = (at, width, drop, color) => ({ at, width, drop, color });
const SHEDS = list(
  shed([[32.7, 108.4], [39.5, 104.1]], 7.5, { low: 1.6, high: 2.8, walls: 0x7a6d60, roof: 0xb07a5c, tarps: list(tarp(0.1, 1.5, 1.3, COLORS.tarp), tarp(0.3, 1.8, 1.6, COLORS.tarpBlue), tarp(0.52, 2.0, 1.1, COLORS.tarp), tarp(0.75, 1.6, 1.5, COLORS.junk), tarp(0.92, 1.2, 0.9, COLORS.tarp)), junk: list(junk(0.2, 0.25, [1.6, 0.25, 1.1], COLORS.junk), junk(0.45, 0.4, [2.4, 0.1, 1.6], COLORS.tarp), junk(0.78, 0.22, [1.0, 0.35, 0.8], COLORS.junk), junk(0.6, 0.12, [2.6, 0.08, 0.3], COLORS.post, "plank"), junk(0.35, 0.65, [1.4, 0.3, 1.0], COLORS.tarpBlue), junk(0.85, 0.6, [1.8, 0.06, 0.4], COLORS.post, "plank")) }),
  shed([[39.7, 104.27], [45.7, 100.66]], 11, { low: 1.7, high: 3.0, walls: 0x7f7468, roof: 0xa8705a, tarps: list(tarp(0.15, 1.6, 1.2, COLORS.tarp), tarp(0.45, 2.0, 1.5, COLORS.tarpBlue), tarp(0.72, 1.5, 1.4, COLORS.tarp)), junk: list(junk(0.3, 0.3, [2.0, 0.12, 1.3], COLORS.tarp), junk(0.68, 0.2, [1.2, 0.3, 0.9], COLORS.junk), junk(0.5, 0.55, [3.0, 0.07, 0.35], COLORS.post, "plank"), junk(0.15, 0.7, [1.2, 0.4, 1.2], COLORS.junk)) }),
  shed([[70.09, 84.99], [73.32, 82.62]], 3.6, { low: 0.7, high: 1.4, walls: 0x4f463d, roof: 0x8d5a4c, tarps: list(tarp(0.4, 0.9, 0.5, COLORS.tarp)), junk: WRECK_JUNK }),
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
