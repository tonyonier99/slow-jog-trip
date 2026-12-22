// 規則見 docs/技術規範.md 第 9 節第 189 條「行政二館」：褐磚窗下牆、淺綠直柱、內退鋁窗、花磚屏風、平板雨庇、室外機；數字在 adminHallConfig.js。
import { ANNEX, ANNEX_COLORS } from "./adminHallConfig.js";
import { boxQuads, coolerQuads, faceOf, fine, pair, placeOf, quad, range, steps, windowQuads } from "./adminHallParts.js";

export const ANNEX_PLACE = placeOf(ANNEX.place);
const N = ANNEX;
const C = ANNEX_COLORS;
const P = ANNEX_PLACE;
const [LONG, DEEP] = N.size;
const TAIL = N.tail;
const NORTH = Object.freeze({ tile: C.tileNorth, mint: C.mintNorth });
const LIT = Object.freeze({ tile: C.tile, mint: C.mint });
const FACES = Object.freeze({
  north: faceOf(P, "north", [0, 0]), east: faceOf(P, "east", [LONG, 0]), west: faceOf(P, "west", [0, 0]), south: faceOf(P, "south", [0, DEEP]),
  tailEast: faceOf(P, "east", [TAIL.u[1], TAIL.v[0]]), tailWest: faceOf(P, "west", [TAIL.u[0], TAIL.v[0]]), tailSouth: faceOf(P, "south", [TAIL.u[0], TAIL.v[1]]),
});

const ROWS = N.floors.map((low, index) => pair(low, N.heads[index]));
const BANDS = steps([0, ...ROWS.flat(), N.top]).filter((_, index) => index % 2 === 0);
const glazing = (tone, salt = 0) => [{ ...N.window, tints: C.glass, frame: C.frame, reveal: tone.tile, heavy: [2], heavyBar: N.window.heavy }, salt];

// 窗下牆整條連續，窗在兩柱之間整格內退；柱子從地面直通到屋簷下。
const bands = (face, [a, b], tone) => BANDS.map((y) => face.pane([a, b], y, 0, tone.tile));
const bayWindows = (face, [a, b], tone, salt) => ROWS.flatMap((y, row) => windowQuads(face, [a, b], y, ...glazing(tone, salt + row * 5)));
const pier = (face, s, tone) => face.fin([s - N.pier.width / 2, s + N.pier.width / 2], [0, N.pier.top], [-N.window.depth, N.pier.out], tone.mint);
const jamb = (face, s, tone) => ROWS.map((y) => face.pane([s - N.pier.width / 2, s + N.pier.width / 2], y, 0, tone.mint));

function run(face, marks, tone, { ends = [true, true], salt = 0 } = {}) {
  const half = N.pier.width / 2;
  const last = marks.length - 1;
  const inner = marks.filter((_, index) => (index > 0 || !ends[0]) && (index < last || !ends[1]));
  const corners = [...(ends[0] ? [marks[0] + half] : []), ...(ends[1] ? [marks[last] - half] : [])];
  return [
    ...bands(face, [marks[0], marks[last]], tone),
    ...steps(marks).flatMap(([a, b], index) => bayWindows(face, [a + (index === 0 && ends[0] ? N.pier.width : half), b - (index === last - 1 && ends[1] ? N.pier.width : half)], tone, salt + index * 2.3)),
    ...inner.flatMap((s) => pier(face, s, tone)),
    ...corners.flatMap((s) => jamb(face, s, tone)),
  ];
}

function northFace() {
  const { west, east, beside } = N.north;
  const face = FACES.north;
  const half = N.pier.width / 2;
  const [s0, s1] = [N.screen.centre - N.porch.wall, N.screen.centre + N.porch.wall];
  const middle = [west[4], east[0]];
  const solid = ROWS.flatMap((y, row) => (row === 0 ? [] : [face.pane([beside[0][1], beside[1][0]], y, 0, NORTH.tile)]));
  return [
    ...run(face, west, NORTH, { ends: [true, false] }),
    ...run(face, east, NORTH, { ends: [false, true], salt: 9 }),
    ...BANDS.slice(1).map((y) => face.pane(middle, y, 0, NORTH.tile)),
    ...[[middle[0], s0], [s1, middle[1]]].map((span) => face.pane(span, BANDS[0], 0, NORTH.tile)),
    ...solid,
    ...beside.flatMap(([a, b], index) => bayWindows(face, index === 0 ? [a + half, b] : [a, b - half], NORTH, 20 + index)),
  ];
}

function screen() {
  const { centre, half, y: [low, high], out, border: [side, top], cols, rows, strip, lip, deep } = N.screen;
  const face = FACES.north;
  const [a, b, y0, y1] = [centre - half, centre + half, low + top, high - top];
  const [s0, s1] = [a + side, b - side];
  const [wide, tall] = [(s1 - s0 + strip) / cols, (y1 - y0) / rows];
  const inner = out - deep;
  return [
    ...face.fin([a, s0], [low, high], [0, out], C.mintNorth), ...face.fin([s1, b], [low, high], [0, out], C.mintNorth),
    face.pane([s0, s1], [low, y0], out, C.mintNorth), face.pane([s0, s1], [y1, high], out, C.mintNorth),
    face.lid([a, b], high, [-1, out], C.coping, 1), face.lid([a, b], low, [0, out], C.mintNorth, -1),
    face.pane([s0, s1], [y0, y1], inner, C.white),
    ...range(cols - 1).flatMap((index) => { const s = s0 + wide * (index + 1) - strip; return face.fin([s, s + strip], [y0, y1], [inner, out - 0.03], C.mintNorth); }),
    ...fine(range(rows).flatMap((index) => face.ledge([s0, s1], [y0 + tall * index, y0 + tall * index + lip], [inner, inner + 0.07], C.concreteNorth))),
  ];
}

// 每塊白花磚 3×3 個十字孔；孔用一直一橫兩片深色面。
function screenHoles() {
  const { centre, half, y: [low, high], out, border: [side, top], cols, rows, strip, lip, deep, holes, hole, arm } = N.screen;
  const [s0, y0] = [centre - half + side, low + top];
  const [wide, tall] = [((half - side) * 2 + strip) / cols, (high - low - top * 2) / rows];
  const [cellW, cellH] = [(wide - strip) / holes, (tall - lip) / holes];
  const t = out - deep + 0.012;
  return range(cols * rows * holes * holes).flatMap((index) => {
    const [h, block] = [index % (holes * holes), Math.floor(index / (holes * holes))];
    const s = s0 + (block % cols) * wide + ((h % holes) + 0.5) * cellW;
    const y = y0 + lip + Math.floor(block / cols) * tall + (Math.floor(h / holes) + 0.5) * cellH;
    return [FACES.north.pane([s - hole, s + hole], [y - arm, y + arm], t, C.hole), FACES.north.pane([s - arm, s + arm], [y - hole, y + hole], t, C.hole)];
  });
}

function porch() {
  const { centre, half, y, out, strip, wall, lattice, latticeY, cells: [cols, rows], door, deck, posts } = N.porch;
  const face = FACES.north;
  const span = (by) => pair(centre - by, centre + by);
  const recess = -0.6;
  const panels = [-1, 1].flatMap((side) => {
    const [a, b] = [centre + side * lattice[0], centre + side * lattice[1]].sort((m, n) => m - n);
    const [w, h] = [(b - a) / cols, (latticeY[1] - latticeY[0]) / rows];
    const spots = range(cols * rows).map((index) => { const [s, at] = [a + ((index % cols) + 0.5) * w, latticeY[0] + (Math.floor(index / cols) + 0.5) * h]; return face.pane([s - w * 0.2, s + w * 0.2], [at - h * 0.13, at + h * 0.13], 0.075, C.frame); });
    return [...face.fin([a, b], latticeY, [0, 0.06], C.white), ...fine(spots)];
  });
  const pillars = posts.at.flatMap((offset) => {
    const box = (size, [y0, y1]) => boxQuads(P, [centre + offset - size / 2, centre + offset + size / 2], [y0, y1], [-posts.t - size / 2, -posts.t + size / 2], C.stone);
    return [...box(posts.size, [posts.base[1], posts.high]), ...box(posts.base[0], [0, posts.base[1]])];
  });
  return [
    ...face.block(span(half), y, [0, out], C.concreteNorth),
    ...face.block(span(half - strip.inset), strip.y, [0, out - strip.inset], C.strip),
    face.pane([centre - wall, centre - door], [0, y[0]], 0, C.concrete), face.pane([centre + door, centre + wall], [0, y[0]], 0, C.concrete), face.pane(span(door), [2.9, y[0]], 0, C.concrete),
    ...windowQuads(face, span(door), [deck.high, 2.9], { cols: [0, 0.22, 0.78, 1], rows: [0, 0.78, 1], tints: [[C.doorGlass, C.dark, C.doorGlass], [C.dark]], depth: -recess, bar: 0.09, frame: C.doorFrame, reveal: C.dark }),
    ...panels, ...pillars,
    ...face.block(span(wall), [0, deck.high], [0, deck.out], C.step),
    ...face.block(span(wall + 0.35), [0, deck.step], [deck.out, deck.stepOut], C.step),
  ];
}

function eastGate() {
  const { bay, canopy, cheek, deep, slit, step } = N.gate;
  const face = FACES.east;
  const [a, b] = [N.eastBays[bay] + N.pier.width / 2, N.eastBays[bay + 1] - N.pier.width / 2];
  const door = pair(a + cheek, b - cheek);
  const small = pair(a + slit.inset, b - slit.inset * 2);
  const upper = N.floors.slice(1).flatMap((low, row) => {
    const y = pair(low + slit.low, Math.min(low + slit.high, N.heads[row + 1]));
    return [face.pane([a, b], [low, y[0]], 0, C.tile), face.pane([a, b], [y[1], N.heads[row + 1]], 0, C.tile), face.pane([a, small[0]], y, 0, C.tile), face.pane([small[1], b], y, 0, C.tile), ...windowQuads(face, small, y, { cols: [0, 0.33, 1], rows: [0, 1], tints: [C.glass[1]], depth: 0.2, bar: 0.07, frame: C.frame, reveal: C.reveal }, row)];
  });
  const head = canopy.y[0];
  return [
    ...upper,
    ...[[a, door[0]], [door[1], b]].flatMap((span) => face.fin(span, [0, head], [-deep, N.pier.out], C.concrete)),
    face.pane(door, [0, head], -deep, C.dark), face.lid(door, head, [-deep, 0], C.concrete, -1), face.lid(door, 0.02, [-deep, 0], C.step, 1),
    ...face.block(canopy.span, canopy.y, [0, canopy.out], C.concrete),
    ...face.block(canopy.span, [0, step.high], [0, step.out], C.step),
  ];
}

function eastFace() {
  const { bay } = N.gate;
  const marks = N.eastBays;
  const face = FACES.east;
  const [a, b] = [marks[bay], marks[bay + 1]];
  return [
    ...run(face, marks.slice(0, bay + 1), LIT, { ends: [true, false], salt: 30 }),
    ...run(face, marks.slice(bay + 1), LIT, { ends: [false, true], salt: 40 }),
    ...BANDS.slice(1).map((y) => face.pane([a, b], y, 0, C.tile)),
    ...eastGate(),
  ];
}

function rest() {
  const { side, south } = N.tailBays;
  return [
    ...run(FACES.west, N.westBays, LIT, { salt: 50 }),
    ...run(FACES.south, N.south.west, LIT, { ends: [true, false], salt: 60 }), ...run(FACES.south, N.south.east, LIT, { ends: [false, true], salt: 65 }),
    ...run(FACES.tailEast, side, LIT, { ends: [false, true], salt: 70 }), ...run(FACES.tailWest, side, LIT, { ends: [false, true], salt: 75 }), ...run(FACES.tailSouth, south, LIT, { salt: 80 }),
  ];
}

function roof() {
  const { y, out } = N.coping;
  const deep = TAIL.v[1] - TAIL.v[0];
  const sides = [[FACES.north, [-out, LONG + out]], [FACES.east, [-out, DEEP + out]], [FACES.west, [-out, DEEP + out]], [FACES.south, [-out, TAIL.u[0]]], [FACES.south, [TAIL.u[1], LONG + out]], [FACES.tailEast, [0, deep + out]], [FACES.tailWest, [0, deep + out]], [FACES.tailSouth, [-out, TAIL.u[1] - TAIL.u[0] + out]]];
  const flat = ([u0, u1], [v0, v1]) => quad(P, [[u0, N.top, v0], [u1, N.top, v0], [u1, N.top, v1], [u0, N.top, v1]], [0, 1, 0], C.roof);
  return [...sides.flatMap(([face, span]) => [...face.ledge(span, y, [0, out], C.coping), face.lid(span, y[1], [-0.3, 0], C.coping, 1)]), flat([0, LONG], [0, DEEP]), flat(TAIL.u, TAIL.v)];
}

const unitsOn = (face, list) => {
  const { gap, fan, lift, size } = N.cooler;
  return list.map(([s, row]) => coolerQuads(face, s, N.floors[row + 1] + lift, { size, gap, fan, color: C.cooler, dark: C.fan }));
};
const UNITS = Object.freeze([...unitsOn(FACES.north, N.cooler.north), ...unitsOn(FACES.east, N.cooler.east), ...unitsOn(FACES.west, N.cooler.west)]);
const fanQuads = (face, normal, list) => unitsOn(face, list).flatMap(({ fan }) => fan.spots.map((points) => quad(P, points, normal, fan.dark)));

export const annexWalls = () => [...northFace(), ...screen(), ...porch(), ...eastFace(), ...rest(), ...roof(), ...fine(UNITS.flatMap(({ body }) => body))];
export const annexTrim = () => fine([...screenHoles(), ...fanQuads(FACES.north, [0, 0, -1], N.cooler.north), ...fanQuads(FACES.east, [1, 0, 0], N.cooler.east), ...fanQuads(FACES.west, [-1, 0, 0], N.cooler.west)]);
