// 摩斯門北段店面的尺寸（座標同 mosNorthConfig.js；A21、A17 反推，見 docs/技術規範.md 第 9 節第 224 條）。
import { QUALITY } from "../quality.js";

const pair = (a, b) => Object.freeze([a, b]);
const spec = (value) => Object.freeze(value);
const list = (...items) => Object.freeze(items.map((item) => (typeof item === "object" ? Object.freeze(item) : item)));
const FULL = QUALITY.id !== "low";

export const MOS_SHOP_KIT = spec({
  goods: spec({ wide: pair(0.06, 0.24), gap: 0.01, tall: pair(0.5, 0.96), looks: 16, skip: 0.06 }),
  shelf: spec({ thick: 0.03 }),
  sign: spec({ rim: 0.035, arm: "mosInk", reach: 0.28 }),
  spot: spec({ radius: 0.035, long: 0.12, look: "mosCream" }),
  machine: spec({
    size: list(0.325, 0.5, 0.36), frame: 0.022, split: 0.47, gap: 0.012, plinth: 0.13, apron: 0.16, cards: 8, tray: 0.012,
    chute: spec({ at: pair(0.27, 0.22), size: pair(0.13, 0.15), out: 0.035 }),
    dial: spec({ at: pair(0.74, 0.25), radius: 0.05, out: 0.022 }),
    looks: spec({ body: "mosToyRed", panel: "mosToyRed", hole: "mosInk", flap: "mosCream", dial: "mosSteel", knob: "mosCream", plinth: "mosPink", lid: "mosPink" }),
  }),
  aFrame: spec({ width: 0.56, height: 1.32, spread: 0.3, thick: 0.014, look: "cloth", rail: "mosSteel" }),
  fan: spec({ base: pair(0.36, 0.24), lift: 1.35, cage: 0.34, wires: 20, blades: 5, blade: 0.03, look: "mosCream", tub: "mosShopRed", turn: pair(0.55, 0.835) }),
});

const FLOOR = 0.3;
const FACE = -1.2;
const BACK = -2.26;

export const MOS_SHOPS = spec({
  floor: FLOOR, face: FACE, back: BACK, top: 4.75, skin: 0.1, full: FULL, machine: pair(0.337, 0.34), stops: spec({ aFrame: 0.32, fan: 0.36 }),
  toy: spec({
    x: pair(-29.7, -24.1), header: pair(2.8, 3.55), sign: spec({ x: pair(-28.4, -25.5), y: pair(2.93, 3.43), board: 1 }),
    bay: pair(-28.2, -25.42), post: 0.1,
    cases: list(pair(-29.6, -28.32), pair(-25.32, -24.18)),
    walls: list({ x: pair(-29.46, 0), z: -0.86, cols: 3, rows: 2, seed: 2 }, { x: pair(-25.24, 0), z: -0.86, cols: 3, rows: 2, seed: 5 }, { x: pair(-27.9, 0), z: -1.95, cols: 5, rows: 2, seed: 1 }),
    partition: spec({ z: -2.18, y: pair(0.3, 2.3), rib: 0.13, rail: 0.12 }),
    posters: list({ x: pair(-24.72, -24.3), y: pair(1.95, 2.5), poster: 8 }, { x: pair(-29.45, -29.0), y: pair(1.95, 2.55), poster: 9 }),
  }),
  tea: spec({
    x: pair(-24.1, -20.1), header: pair(2.8, 3.55),
    window: spec({ x: pair(-23.98, -23.1), y: pair(1.42, 2.72) }),
    counter: spec({ x: pair(-22.88, -21.1), y: pair(1.46, 2.8), top: 0.07, z: pair(-1.36, -0.96), band: 0.16, base: 0.14 }),
    screen: spec({ x: pair(-22.8, -21.95), y: pair(2.36, 2.78), z: -1.02, tip: 0.12 }),
    menu: spec({ x: pair(-22.8, -21.5), y: pair(2.0, 2.32), z: -1.42, menu: 0 }),
    posters: list({ x: pair(-23.95, -23.55), y: pair(0.72, 1.34), poster: 10 }, { x: pair(-23.52, -23.14), y: pair(0.72, 1.34), poster: 0 }, { x: pair(-20.98, -20.6), y: pair(1.5, 2.1), poster: 9 }, { x: pair(-20.98, -20.6), y: pair(0.8, 1.42), poster: 1 }, { x: pair(-20.42, -20.14), y: pair(0.6, 2.6), poster: 5 }),
    banner: spec({ x: pair(-22.9, -20.2), y: pair(3.02, 3.58), z: pair(-0.72, -0.84), board: 7 }),
    fascia: spec({ x: pair(-23.7, -19.2), y: pair(3.76, 4.66), z: -1.06, thick: 0.14, board: 0 }),
    shelf: spec({ x: pair(-23.0, -20.6), y: pair(1.1, 2.0), z: pair(-2.24, -2.02), levels: 2, seed: 31 }),
  }),
  canopy: spec({ x: pair(-29.7, -20.2), bar: pair(3.56, 3.7), z: pair(-1.2, -0.9), glass: spec({ x: pair(-29.7, -23.72), y: pair(3.7, 4.72), z: -1.1, cols: 5 }), rod: 0.014 }),
  piers: list({ x: pair(-20.1, -18.7), z: pair(-2.28, -1.16) }, { x: pair(-12.5, -11.95), z: pair(-2.28, -1.14) }, { x: pair(-6.95, -6.4), z: pair(-2.28, -1.14) }, { x: pair(-30.1, -29.7), z: pair(-2.28, -1.12) }, { x: pair(-37.7, -37.3), z: pair(-2.28, -1.12) }, { x: pair(-45.4, -45.0), z: pair(-2.28, -1.12) }, { x: pair(-53, -52.7), z: pair(-2.28, -1.12) }),
  brackets: spec({ at: list(-34, -19.4, -12.2, -6.7, -41.3, -49), wide: 0.32, y: pair(4.42, 4.75), z: pair(-1.2, 0.42) }),
  fronts: list(
    { x: pair(-18.7, -12.5), sill: 0.5, head: 3.7, transom: 3.02, cols: 7, door: 3, frame: "mosTaupe", base: "mosTaupe", header: "mosSlate", fascia: spec({ x: pair(-17.9, -13.2), y: pair(3.8, 4.62), board: 2 }), shelves: list(spec({ y: pair(0.55, 2.95), z: pair(-2.24, -1.98), levels: 6, seed: 3, board: "shelf" }), spec({ y: pair(0.5, 1.5), z: pair(-1.72, -1.5), levels: 3, seed: 51, board: "shelf" })), posters: list({ x: pair(-18.6, -18.1), y: pair(2.1, 2.8), poster: 11 }), tones: spec({ wall: "wallShade", side: "wall", ceiling: "ceiling", floor: "floor" }) },
    { x: pair(-11.95, -6.95), sill: 1.3, head: 4.12, transom: 3.62, cols: 8, door: null, frame: "mosTaupe", base: "mosSiding", header: "mosSiding", fascia: null, shelves: list(spec({ y: pair(1.05, 3.35), z: pair(-2.24, -1.98), levels: 6, seed: 7, board: "shelf" }), spec({ y: pair(1.05, 1.95), z: pair(-1.72, -1.5), levels: 2, seed: 71, board: "wood" })), posters: list(), tones: spec({ wall: "wallShade", side: "wall", ceiling: "ceiling", floor: "floor" }) },
    { x: pair(-37.3, -30.1), sill: 0.42, head: 3.1, transom: 2.55, cols: 6, door: 4, frame: "mosDarkWood", base: "mosDarkWood", header: "mosDarkWood", fascia: spec({ x: pair(-36.4, -31.2), y: pair(3.3, 4.2), board: 3 }), shelves: list(spec({ y: pair(1.5, 2.6), z: pair(-2.24, -2.02), levels: 2, seed: 15, board: "woodDark" })), menus: spec({ x: pair(-36.9, -31), y: pair(2.05, 2.75), z: -2.0, picks: list(1, 2, 1) }), counter: spec({ x: pair(-36.8, -33.4), y: pair(0.3, 1.28), z: pair(-1.8, -1.45), tone: "wood" }), posters: list({ x: pair(-30.9, -30.5), y: pair(1.5, 2.1), poster: 3 }, { x: pair(-30.9, -30.5), y: pair(0.85, 1.45), poster: 7 }), tones: spec({ wall: "wallShade", ceiling: "wood", floor: "woodDark" }) },
    { x: pair(-45.0, -37.7), sill: 0.36, head: 3.2, transom: 2.7, cols: 5, door: 2, frame: "mosSteel", base: "mosCream", header: "mosCream", fascia: spec({ x: pair(-44.2, -38.6), y: pair(3.4, 4.28), board: 6 }), shelves: list(spec({ y: pair(1.15, 1.62), z: pair(-2.24, -2.04), levels: 1, seed: 25, board: "wood" })), menus: spec({ x: pair(-41, -38.4), y: pair(1.6, 2.5), z: -1.98, picks: list(3) }), counter: spec({ x: pair(-44.6, -42.6), y: pair(0.3, 1.2), z: pair(-1.8, -1.45), tone: "cloth" }), mirrors: list(-44.2, -43.1, -42.0), posters: list({ x: pair(-38.4, -37.95), y: pair(1.6, 2.2), poster: 4 }), tones: spec({ wall: "panel", ceiling: "ceiling", floor: "floor" }) },
    { x: pair(-52.7, -45.4), sill: 0.5, head: 3.15, transom: 2.62, cols: 6, door: 1, frame: "mosInk", base: "mosForest", header: "mosForest", fascia: spec({ x: pair(-51.8, -46.4), y: pair(3.34, 4.24), board: 4 }), shelves: list(spec({ y: pair(0.95, 2.55), z: pair(-2.24, -2.0), levels: 4, seed: 35, board: "wood" }), spec({ y: pair(0.4, 1.3), z: pair(-1.7, -1.45), levels: 2, seed: 85, board: "wood" })), posters: list({ x: pair(-45.95, -45.55), y: pair(1.5, 2.1), poster: 1 }), tones: spec({ wall: "wall", ceiling: "dusk", floor: "woodDark" }) },
  ),
  front: spec({ bar: 0.055, deep: 0.08, glassIn: 0.05, fasciaZ: -1.12, fasciaThick: 0.12, handle: spec({ y: pair(1.0, 1.5), radius: 0.014 }), lamp: pair(-1.9, -1.72) }),
  aFrames: list({ at: pair(-24.05, 0.0), yaw: -0.62, cells: pair(10, 0) }, { at: pair(-32.2, -0.35), yaw: 0.2, cells: pair(7, 3) }, { at: pair(-46.6, -0.3), yaw: -0.3, cells: pair(1, 11) }),
  fan: pair(-18.75, -0.66),
  blades: list({ x: -30, blade: 2 }, { x: -37.6, blade: 3 }, { x: -45.2, blade: 5 }),
  blade: spec({ y: pair(2.9, 4.3), z: pair(-1.0, -0.42), thick: 0.13 }),
  mirror: spec({ wide: 0.62, y: pair(1.72, 2.62), z: -2.2 }),
  totems: list({ x: pair(-23.3, -23.02), y: pair(0.72, 2.4), z: pair(3.62, 4.12), blades: pair(0, 0), side: "navy", lines: true }),
});
