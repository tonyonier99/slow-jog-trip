// 見 docs/技術規範.md 第 9 節第 179、204 條。
import { EAST_CROWNS, EAST_HEDGES, EAST_KIOSK, EAST_RING } from "./eastRingConfig.js";
const at = (x, z) => Object.freeze([x, z]);
const look = (tint, roughness, extra = {}) => Object.freeze({ tint, roughness, metalness: 0, weather: null, ...extra });
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));

export const EAST_LOOK = Object.freeze({
  eastKerb: look(0xbdbcb6, 0.9, { texture: "concrete_wall_008", meters: 2.0, gain: 1.1 }),
  eastPlaster: look(0xe2dfd6, 0.85, { texture: "white_stucco_02", meters: 2.5 }),
  eastPanel: look(0x3a3f42, 0.85),
  eastGroove: look(0x5d5a55, 0.9),
  eastKioskBase: look(0xc3adb3, 0.85, { texture: "granite_tile_04", meters: 1.2, gain: 2.2 }),
  eastKioskWall: look(0xb9a289, 0.85, { texture: "granite_tile_04", meters: 1.6, gain: 1.9 }),
  eastKioskFrame: look(0xd8cfba, 0.7),
  eastKioskRoof: look(0xd9b3ab, 0.85, { texture: "grey_roof_tiles", meters: 1.8, gain: 1.7 }),
  eastKioskHip: look(0x8f3b34, 0.7),
  eastSlat: look(0x5a3b2c, 0.85, { texture: "dark_wooden_planks", meters: 1.6, gain: 1.25 }),
});

export const EAST_SHADELESS = Object.freeze(["eastGroove"]);

export const EAST_GATE = Object.freeze({
  southLeaves: Object.freeze({
    hinges: Object.freeze([at(-126.7, 311.75), at(-123.95, 311.5)]),
    width: 1.35,
    height: 1.8,
    kick: 0.3,
    frame: 0.05,
    swing: Object.freeze([-1.4, 1.4]),
    stop: 0.12,
  }),
  slats: Object.freeze({
    look: "eastSlat",
    line: Object.freeze([at(94, -77.4), at(94.6, -110)]),
    height: 2.9,
    board: 0.14,
    gap: 0.045,
    depth: 0.03,
    post: 0.09,
    every: 1.8,
    stop: 0.1,
  }),
});

const BOX_SHELL = 0.04;
const pairsOf = (points) => points.slice(1).map((point, index) => [points[index], point]);

const solidOf = (box) => ([[x0, z0], [x1, z1]]) => {
  const half = box.width / 2 + BOX_SHELL;
  const length = Math.hypot(x1 - x0, z1 - z0);
  const [nx, nz] = [(-(z1 - z0) / length) * half, ((x1 - x0) / length) * half];
  return Object.freeze([at(x0 - nx, z0 - nz), at(x1 - nx, z1 - nz), at(x1 + nx, z1 + nz), at(x0 + nx, z0 + nz)]);
};

const hedgeSite = (hedges, extra = {}) => Object.freeze({ view: 120, hedges, solids: Object.freeze(hedges.flatMap(({ line, box }) => pairsOf(line).map(solidOf(box)))), ...extra });
const { island, planter } = EAST_RING;

export const EAST_TRACK_FENCE = Object.freeze({ at: Object.freeze([98.26, -7]), length: 112, height: 1.15, color: 0x4b504d });
export const EAST_FENCE_LOOK = Object.freeze({ wire: 0x585d5a, windscreen: 0, cloth: 0, curb: 0.1, steel: "hurdleBlack" });

export const EAST_PERIMETER_SKIP = Object.freeze([Object.freeze([97, -62, 115, 62])]);

export const EAST_SITES = Object.freeze([
  hedgeSite(Object.freeze([...EAST_HEDGES.walk, ...EAST_HEDGES.north]), { lowView: 100 }),
  hedgeSite(EAST_HEDGES.red, { crowns: EAST_CROWNS.shade, eastGates: list({ at: at(94.6, -94), part: "slats" }, { at: at(86.4, -70), part: "north" }) }),
  hedgeSite(EAST_HEDGES.bedNorth),
  hedgeSite(EAST_HEDGES.bedSouth),
  hedgeSite(EAST_HEDGES.grove, { eastGates: list({ at: planter.line[0], part: "planter" }) }),
  hedgeSite(EAST_HEDGES.island, { crowns: EAST_CROWNS.plaza, eastGates: list({ at: island.line[2], part: "plaza" }, { at: EAST_KIOSK.at, part: "kiosk" }) }),
  Object.freeze({ view: 90, eastGates: list({ at: EAST_RING.pillar.at, part: "pillar" }) }),
  Object.freeze({ view: 115, eastGates: list({ at: at(-125.3, 311.6), part: "south" }) }),
]);
