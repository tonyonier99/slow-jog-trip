import { EIGHTH_SCHOOL_COLORS } from "./eighthSchoolConfig.js";

const f = Object.freeze;
const span = (from, to) => f([from, to]);
const list = (...items) => f(items);
const shift = (holes, by) => holes.map(([a, b]) => span(a + by, b + by));

export const EIGHTH_TILES = list("hospTile", "hospBrick", "hospPale", "flatTile", "flatBrick", "flatShade");
export const EIGHTH_COLORS = f({
  ...EIGHTH_SCHOOL_COLORS,
  hospTile: 0x92828a, hospBrick: 0x965848, hospPale: 0xaaa09f, hospMaroon: 0x4b1f26, hospPane: 0x35262b,
  flatTile: 0xa8a7a6, flatBrick: 0x5e2c1c, flatShade: 0x453f3a, flatRib: 0x716b61, flatShutter: 0x717478,
  flatPane: 0x2b2d2e, flatPaneBlue: 0x3a4347, flatCurtain: 0x7d7a72, coolCase: 0xb4b2aa, coolDark: 0x55575a,
  lowStone: 0xcdb987,
  bikeWhite: 0xd8d8d4, bikeRed: 0xb05a48, bikeBox: 0xa9834e, bikeTyre: 0x26272a, grilleRim: 0x6b5a4c, doorCream: 0xcfc9b0,
});

const FLOOR = 3.4;
const FLOORS = 8;
const WINDOW = f({ low: 3.1, high: 4.6 });
const BAY = f({ pitch: 10.6, count: 4, wide: span(-4.6, -1.2), small: span(-7.3, -5.4), shaft: span(-10.1, -8.3) });
const TOWER = f({ front: 48.4, back: 1.6, corner: 49.8, end: 53.4, depth: 15, notch: span(9.5, 4.4), top: 28.8 });
const bays = Array.from({ length: BAY.count }, (_, index) => TOWER.front - index * BAY.pitch);
const FRONT_HOLES = [...bays.flatMap((at) => shift([BAY.wide, BAY.small], at)), span(1.4, 4.8)];
const LEVELS = Array.from({ length: FLOORS }, (_, index) => span(WINDOW.low + index * FLOOR, WINDOW.high + index * FLOOR));
const BANDS = f([["hospPale", 0, WINDOW.low - 0.2], ...LEVELS.flatMap(([low], level) => [["hospTile", low - 0.2, low + 1.9], ["hospPale", low + 1.9, level === FLOORS - 1 ? TOWER.top : low + FLOOR - 0.2]])]);
const lengthOf = (from, to) => Math.hypot(to[0] - from[0], to[1] - from[1]);
const evenHoles = (length, every, wide) => Array.from({ length: Math.floor(length / every) }, (_, index) => { const at = (length - Math.floor(length / every) * every) / 2 + every * (index + 0.5); return span(at - wide / 2, at + wide / 2); });

const banded = (from, to, holes) => BANDS.map(([material, low, high]) => f({
  material, from: f(from), to: f(to), y: span(low, high),
  rows: f(LEVELS.map((y, level) => ({ y: span(Math.max(low + 0.01, y[0]), Math.min(high - 0.01, y[1])), level })).filter(({ y }) => y[1] - y[0] > 0.6).map(({ y, level }) => f({ y, holes: f(holes), deep: 0.14, glass: level < 3 ? "hospMaroon" : "hospPane" }))),
}));
const RING = list(span(0, 0), span(TOWER.front, 0), span(TOWER.corner, TOWER.back), span(TOWER.end, TOWER.back), span(TOWER.end, TOWER.depth), span(TOWER.notch[0], TOWER.depth), span(TOWER.notch[0], TOWER.notch[1]), span(0, TOWER.notch[1]));
const EDGES = RING.map((from, index) => [from, RING[(index + 1) % RING.length]]);
const HOLES = [FRONT_HOLES, [], [], evenHoles(TOWER.depth - TOWER.back, 4.2, 1.6), evenHoles(TOWER.end - TOWER.notch[0], 5.3, 2), [], [], evenHoles(TOWER.notch[1], 4.4, 1.6)];
export const EIGHTH_TOWER = f({
  ring: RING, top: TOWER.top, roof: TOWER.top - 0.9, tile: "hospTile",
  walls: f(EDGES.flatMap(([from, to], index) => banded(from, to, HOLES[index]))),
  hut: f({ x: span(22, 32), z: span(5, 11), high: 2.6 }),
  shafts: f(bays.map((at) => span(at + BAY.shaft[0], at + BAY.shaft[1])).filter(([from]) => from > 0)),
  shaft: f({ out: 0.55, y: list(span(0.4, 4.2), span(5, 8.6), span(9.4, 12.9)), cap: f({ out: 0.7, high: 0.35 }) }),
});

const FLAT = f({ length: 31.2, depth: 12, soffit: 3.55, top: 14.8, recess: 3.8, pitch: 1.65, window: 1.38 });
const FLAT_ROWS = [[5.35, 7.2], [8.85, 10.7], [12.35, 14.1]];
const flatHoles = Array.from({ length: Math.floor(FLAT.length / FLAT.pitch) }, (_, index) => span(0.25 + index * FLAT.pitch, 0.25 + index * FLAT.pitch + FLAT.window));
const flatRing = list(span(0, 0), span(FLAT.length, 0), span(FLAT.length, FLAT.depth), span(0, FLAT.depth));
const plainWall = (material, from, to, y, rows = []) => f({ material, from: f(from), to: f(to), y: span(...y), rows: f(rows) });
const OPEN = 3;
const FLAT_GLASS = list("flatPane", "flatPane", "flatPaneBlue", "flatPane", "flatCurtain");
const SHOPS = [[0.9, 3.2], [6.3, 8.6], [16.9, 19.6], [20.4, 21.6], [23, 26.4]];
export const EIGHTH_FLATS = f({
  ring: flatRing, top: FLAT.top, roof: FLAT.top - 0.9, tile: "flatTile",
  hut: f({ x: span(12, 18), z: span(4, 9), high: 2.8 }),
  walls: list(
    plainWall("flatTile", [0, 0], [FLAT.length, 0], [FLAT.soffit, FLAT.top], FLAT_ROWS.map((y) => f({ y: span(...y), holes: f(flatHoles), deep: 0.2, glass: FLAT_GLASS }))),
    plainWall("flatShade", [OPEN, FLAT.recess], [FLAT.length, FLAT.recess], [0, FLAT.soffit], [f({ y: span(0.1, 2.7), holes: f(SHOPS.map(([a, b]) => span(a - OPEN, b - OPEN)).filter(([a]) => a > 0)), deep: 0.1, glass: "flatShutter" })]),
    plainWall("flatTile", [FLAT.length, 0], [FLAT.length, FLAT.depth], [FLAT.soffit, FLAT.top]),
    plainWall("flatTile", [FLAT.length, FLAT.recess], [FLAT.length, FLAT.depth], [0, FLAT.soffit]),
    plainWall("flatTile", [FLAT.length, FLAT.depth], [0, FLAT.depth], [0, FLAT.top], FLAT_ROWS.map((y) => f({ y: span(...y), holes: f(evenHoles(FLAT.length, 3.9, 1.8)), deep: 0.12 }))),
    plainWall("flatTile", [0, FLAT.depth], [0, 0], [FLAT.soffit, FLAT.top], FLAT_ROWS.map((y) => f({ y: span(...y), holes: list(span(4.6, 6.2)), deep: 0.12 }))),
    plainWall("flatShade", [OPEN, FLAT.depth], [OPEN, FLAT.recess], [0, FLAT.soffit]),
  ),
  ribs: f({ xs: f(Array.from({ length: Math.floor(FLAT.length / FLAT.pitch) + 1 }, (_, index) => 0.12 + index * FLAT.pitch)), wide: 0.16, out: 0.2, y: span(4.5, FLAT.top) }),
  ledges: f({ ys: f([4.5, 7.35, 8.1, 10.85, 11.6]), high: 0.09, out: 0.12 }),
  columns: f({ xs: f([1.5, 10.45, 17.3, 24.3, 30.8]), size: 0.72, corner: f([f([1.5, 6]), f([1.5, 11.4])]) }),
  soffit: FLAT.soffit, recess: FLAT.recess, open: OPEN,
  grilles: f({ from: 14, rows: f(FLAT_ROWS.map((y) => span(...y))), holes: f(flatHoles.filter(([a]) => a > 14)), out: 0.14, rim: 0.045 }),
  shop: f({ x: span(11, 13.95), z: span(0.45, FLAT.recess), shutter: span(0, 2.95), head: f({ x: span(11, 14.7), y: span(2.95, 3.5) }) }),
  door: f({ x: span(3.7, 6.1), high: 3.3, rails: f([1.15, 2.45]), rim: 0.09 }),
  coolers: list(f({ x: span(8.2, 9.2), slatted: true, y: span(5.15, 6.05), z: span(-0.62, -0.05) }), f({ x: span(9.75, 10.9), y: span(2.62, 3.42), z: span(-0.42, 0.04) }), f({ x: span(14, 14.35), y: span(1.95, 2.65), z: span(0.7, 1.6) }), f({ x: span(14, 14.35), y: span(1, 1.7), z: span(0.7, 1.6) })),
  coolerFace: f({ inset: 0.07, out: 0.02, slats: 5, fan: 0.4 }),
  pipes: list(f({ from: f([10.55, 0.2, -0.16]), to: f([10.55, 5.2, -0.16]) }), f({ from: f([10.7, 4.2, -0.18]), to: f([13.6, 4.45, -0.18]) }), f({ from: f([13.6, 4.45, -0.18]), to: f([13.6, 5.6, -0.18]) }), f({ from: f([17.5, 0.2, -0.12]), to: f([17.5, 3.6, -0.12]) })),
  bikes: f([f({ at: f([8, 0.9]), yaw: 0.25, color: "bikeWhite" }), f({ at: f([7, 1]), yaw: -0.35, color: "bikeRed" })]),
  bike: f({ wheel: 0.3, tyre: 0.022, base: 1, seat: 0.82, bar: 0.98 }),
  barrier: f({ x: span(5.2, 6.4), z: 0.8, y: span(0.42, 0.9) }),
  crates: list(f({ material: "bikeBox", x: span(5.5, 6.6), y: span(0.14, 1.05), z: span(1.2, 1.9) }), f({ material: "white", x: span(7.2, 8.3), y: span(0.14, 1), z: span(3, 3.7) }), f({ material: "white", x: span(8.4, 9.3), y: span(0.14, 0.85), z: span(3, 3.7) })),
  floor: 0.14,
});
export const EIGHTH_TOWER_SOLIDS = list(RING);
const post = (x) => f([[x - 0.25, 0], [x + 0.25, 0], [x + 0.25, 0.5], [x - 0.25, 0.5]].map((spot) => f(spot)));
export const EIGHTH_FLATS_SOLIDS = list(f([[OPEN, FLAT.recess], [FLAT.length, FLAT.recess], [FLAT.length, FLAT.depth], [OPEN, FLAT.depth]].map((spot) => f(spot))), f([[11, 0.45], [13.95, 0.45], [13.95, FLAT.recess], [11, FLAT.recess]].map((spot) => f(spot))), ...EIGHTH_FLATS.columns.xs.map(post));

const LOW = f({ near: 29.21, far: 65.96, face: 3.1, farFace: 3.35, back: 15.15, top: 6.2 });
const lowWindows = [4.4, 6.5, 8.6, 10.7, 12.8, 16.3, 18.4, 20.5, 23.8, 25.9, 31, 33.1].map((at) => span(at, at + 1.35));
export const EIGHTH_LOW = f({
  ring: list(span(LOW.back, LOW.near), span(LOW.back, LOW.far), span(LOW.farFace, LOW.far), span(LOW.face, LOW.near)),
  top: LOW.top, roof: LOW.top - 0.5, tile: "laneTile",
  hut: f({ x: span(9, 12), z: span(44, 48), high: 1.6 }),
  walls: list(
    plainWall("laneTile", [LOW.farFace, LOW.far], [LOW.face, LOW.near], [0, LOW.top], [f({ y: span(1.25, 3.1), holes: f(lowWindows), deep: 0.18 })]),
    plainWall("laneTile", [LOW.back, LOW.far], [LOW.farFace, LOW.far], [0, LOW.top], [f({ y: span(1.25, 3.1), holes: f(evenHoles(11.8, 3, 1.35)), deep: 0.18 })]),
    plainWall("laneTile", [LOW.back, LOW.near], [LOW.back, LOW.far], [0, LOW.top]),
  ),
});
export const EIGHTH_ARCADE = f({
  fascia: f({ x: span(1.15, 3.4), y: span(4.05, 6.25), z: span(29.3, 67) }),
  posts: f({ x: span(1.35, 2.2), half: 0.55, zs: f([39, 46.2, 53.4, 60.2, 65.6]), top: 4.05, base: 0.95, proud: 0.12 }),
  door: f({ z: 36.8, wide: 1.5, high: 2.5, awning: f({ out: 0.9, y: span(2.6, 3.3), wide: 2.4 }) }),
  tall: f({ band: f({ out: 0.55, y: span(4.9, 5.7) }), beam: f({ out: 0.35, y: span(3.7, 4.9) }), zs: f([1.6, 7, 12.6, 18.2, 23.4, 28.4]), out: 0.75, half: 0.6, top: 3.8 }),
  front: f([span(0, 0), span(0.64, 20.09), span(LOW.face, LOW.near)]),
});
const ringOf = ([x0, x1], [z0, z1]) => f([[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map((spot) => f(spot)));
export const EIGHTH_LOW_SOLIDS = f(EIGHTH_ARCADE.posts.zs.map((z) => ringOf(EIGHTH_ARCADE.posts.x, [z - EIGHTH_ARCADE.posts.half, z + EIGHTH_ARCADE.posts.half])));
