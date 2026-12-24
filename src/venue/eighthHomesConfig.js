import { EIGHTH_SCHOOL_COLORS } from "./eighthSchoolConfig.js";

const f = Object.freeze;
const span = (from, to) => f([from, to]);
const list = (...items) => f(items);
const shift = (holes, by) => holes.map(([a, b]) => span(a + by, b + by));

export const EIGHTH_TILES = list("hospTile", "hospBrick", "hospPale", "flatTile", "flatBrick", "flatShade");
export const EIGHTH_COLORS = f({
  ...EIGHTH_SCHOOL_COLORS,
  hospTile: 0x92828a, hospBrick: 0x965848, hospPale: 0xaaa09f, hospMaroon: 0x4b1f26, hospPane: 0x35262b,
  flatTile: 0xc4c1b8, flatBrick: 0x8f4a35, flatShade: 0x67615a, flatRib: 0x86827a, flatShutter: 0x8f9296,
  lowStone: 0xcdb987,
});

const FLOOR = 4.3;
const FLOORS = 8;
const WINDOW = f({ low: 3.1, high: 4.85 });
const BAY = f({ pitch: 10.6, count: 4, wide: span(-4.6, -1.2), small: span(-7.3, -5.4), shaft: span(-10.1, -8.3) });
const TOWER = f({ front: 48.4, back: 1.6, corner: 49.8, end: 53.4, depth: 15, notch: span(9.5, 4.4), top: 35.4 });
const bays = Array.from({ length: BAY.count }, (_, index) => TOWER.front - index * BAY.pitch);
const FRONT_HOLES = [...bays.flatMap((at) => shift([BAY.wide, BAY.small], at)), span(1.4, 4.8)];
const LEVELS = Array.from({ length: FLOORS }, (_, index) => span(WINDOW.low + index * FLOOR, WINDOW.high + index * FLOOR));
const BANDS = list(["hospTile", 0, 6.6], ["hospBrick", 6.6, 9.5], ["hospPale", 9.5, 10.8], ["hospBrick", 10.8, 13.6], ["hospPale", 13.6, 14.3], ["hospTile", 14.3, TOWER.top]);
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
  hut: f({ x: span(22, 32), z: span(5, 11), high: 4 }),
  shafts: f(bays.map((at) => span(at + BAY.shaft[0], at + BAY.shaft[1])).filter(([from]) => from > 0)),
  shaft: f({ out: 0.55, y: list(span(0.4, 4.2), span(5, 8.6), span(9.4, 12.9)), cap: f({ out: 0.7, high: 0.35 }) }),
});

const FLAT = f({ length: 31.2, depth: 12, soffit: 3.55, top: 14.8, recess: 3.8, pitch: 1.65, window: 1.38 });
const FLAT_ROWS = [[5.35, 7.2], [8.85, 10.7], [12.35, 14.1]];
const flatHoles = Array.from({ length: Math.floor(FLAT.length / FLAT.pitch) }, (_, index) => span(0.25 + index * FLAT.pitch, 0.25 + index * FLAT.pitch + FLAT.window));
const flatRing = list(span(0, 0), span(FLAT.length, 0), span(FLAT.length, FLAT.depth), span(0, FLAT.depth));
const plainWall = (material, from, to, y, rows = []) => f({ material, from: f(from), to: f(to), y: span(...y), rows: f(rows) });
const SHOPS = [[1, 3.4], [4.6, 7], [11.4, 14.2], [16.9, 19.6], [20.4, 21.6], [23, 26.4]];
export const EIGHTH_FLATS = f({
  ring: flatRing, top: FLAT.top, roof: FLAT.top - 0.9, tile: "flatTile",
  hut: f({ x: span(12, 18), z: span(4, 9), high: 2.8 }),
  walls: list(
    plainWall("flatTile", [0, 0], [FLAT.length, 0], [FLAT.soffit, FLAT.top], FLAT_ROWS.map((y) => f({ y: span(...y), holes: f(flatHoles), deep: 0.2 }))),
    plainWall("flatShade", [0, FLAT.recess], [FLAT.length, FLAT.recess], [0, FLAT.soffit], [f({ y: span(0.1, 2.7), holes: f(SHOPS.map((hole) => span(...hole))), deep: 0.1, glass: "flatShutter" })]),
    plainWall("flatTile", [FLAT.length, 0], [FLAT.length, FLAT.depth], [FLAT.soffit, FLAT.top]),
    plainWall("flatTile", [FLAT.length, FLAT.recess], [FLAT.length, FLAT.depth], [0, FLAT.soffit]),
    plainWall("flatTile", [FLAT.length, FLAT.depth], [0, FLAT.depth], [0, FLAT.top], FLAT_ROWS.map((y) => f({ y: span(...y), holes: f(evenHoles(FLAT.length, 3.9, 1.8)), deep: 0.12 }))),
    plainWall("flatTile", [0, FLAT.depth], [0, 0], [FLAT.soffit, FLAT.top], FLAT_ROWS.map((y) => f({ y: span(...y), holes: list(span(4.6, 6.2)), deep: 0.12 }))),
    plainWall("flatTile", [0, FLAT.depth], [0, FLAT.recess], [0, FLAT.soffit]),
  ),
  ribs: f({ xs: f(Array.from({ length: Math.floor(FLAT.length / FLAT.pitch) + 1 }, (_, index) => 0.12 + index * FLAT.pitch)), wide: 0.16, out: 0.2, y: span(4.5, FLAT.top) }),
  ledges: f({ ys: f([4.5, 7.35, 8.1, 10.85, 11.6]), high: 0.09, out: 0.12 }),
  columns: f({ xs: f([0.3, 10.6, 16.5, 22.4, 28.2, 30.8]), size: 0.5 }),
  soffit: FLAT.soffit, recess: FLAT.recess,
  floor: 0.14,
  next: f({ x: span(41, 53), z: span(0.5, 11), high: 8.6 }),
});
export const EIGHTH_TOWER_SOLIDS = list(RING);
const post = (x) => f([[x - 0.25, 0], [x + 0.25, 0], [x + 0.25, 0.5], [x - 0.25, 0.5]].map((spot) => f(spot)));
export const EIGHTH_FLATS_SOLIDS = list(f([[0, FLAT.recess], [FLAT.length, FLAT.recess], [FLAT.length, FLAT.depth], [0, FLAT.depth]].map((spot) => f(spot))), ...EIGHTH_FLATS.columns.xs.map(post), f([[41, 0.5], [53, 0.5], [53, 11], [41, 11]].map((spot) => f(spot))));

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
