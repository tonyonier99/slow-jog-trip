import { rod } from "./mosGateKit.js";
import { mullions, quadMesh, sidingWall, slab } from "./mosParts.js";
import { MOS_SHOPS as S } from "./mosShopsConfig.js";
import { shopCell, toneCell } from "./mosShopArt.js";
import { aFrame, artBox, artMesh, boardSign, capsuleWall, floorFan, frontFace, lampStrips, range, roomFaces, shelves, spotlights, toneBox, totemPieces, face } from "./mosShopKit.js";

// 規則見 docs/技術規範.md 第 9 節第 224 條「北段店面」：扭蛋店、飲料店、藥局與更北三間的門面與淺店內。
const { floor: FLOOR, face: FACE, back: BACK, top: TOP, skin: SKIN } = S;
const wall = (look, x, y) => slab(look, x, y, [FACE - SKIN, FACE]);
const posterFaces = (posters, z = FACE + 0.012) => posters.map(({ x, y, poster }) => frontFace(x, y, z, shopCell("poster", poster)));
const pane = (x, y, z) => quadMesh("mosShopGlass", [{ points: [[x[0], y[0], z], [x[1], y[0], z], [x[1], y[1], z], [x[0], y[1], z]], toward: [0, 0, 1] }]);

function partitionFaces([x0, x1]) {
  const { z, y, rib, rail } = S.toy.partition;
  const count = Math.floor((x1 - x0) / rib);
  return [
    frontFace([x0, x1], y, z, toneCell("panel")),
    ...range(count).flatMap((index) => toneBox([x0 + rib * index, x0 + rib * index + 0.016], y, [z, z + 0.014], "panelRib")),
    ...toneBox([x0, x1], [y[1], y[1] + rail], [z, z + 0.06], "steel"),
  ];
}

function toyShop() {
  const { x, header, sign, bay, post, cases, walls, posters } = S.toy;
  const room = (span, tones) => roomFaces({ x: span, y: [FLOOR, header[0]], z: [BACK, FACE], tones });
  const posts = [bay[0] - post, bay[1], x[0], x[1] - 0.08].map((at) => slab("mosSlate", [at, at + post], [FLOOR, header[0]], [FACE - 0.1, FACE + 0.02]));
  const faces = [
    ...room(bay, { wall: "panel", ceiling: "wallShade", floor: "wood" }),
    ...partitionFaces(bay),
    ...cases.flatMap((span) => room(span, { wall: "wallShade", side: "panel", ceiling: "ceiling", floor: "floor" })),
    ...cases.flatMap((span, index) => S.full ? shelves({ x: [span[0] + 0.05, span[1] - 0.05], y: [1.5, 2.6], z: [BACK + 0.04, BACK + 0.26], levels: 2, seed: 90 + index }) : []),
    ...lampStrips({ x: bay, y: header[0], z: [-1.75, -1.65], count: 2, long: 1.1 }),
    ...posterFaces(posters, FACE + 0.01),
    frontFace(sign.x, sign.y, FACE + 0.026, shopCell("board", sign.board)),
  ];
  return [
    slab("mosToyRed", x, header, [FACE - 0.14, FACE + 0.02]),
    ...posts,
    ...cases.flatMap((span) => [pane(span, [FLOOR, header[0]], FACE - 0.02), slab("mosSteel", span, [FLOOR, FLOOR + 0.06], [FACE - 0.06, FACE])]),
    artMesh(faces),
    ...walls.flatMap((row) => capsuleWall({ ...row, floor: FLOOR })),
    ...spotlights({ x, y: header[1] - 0.02, z: FACE + 0.05, count: 4 }),
  ];
}

function teaCounter() {
  const { x, y, top, z, band, base } = S.tea.counter;
  const front = (level, look, out) => slab(look, x, level, [FACE - SKIN, FACE + out]);
  return [
    slab("mosWood", [x[0] - 0.05, x[1] + 0.05], [y[0] - top, y[0]], z),
    front([FLOOR, FLOOR + base], "mosWood", 0.03),
    front([FLOOR + base, y[0] - top - band], "mosCream", 0),
    front([y[0] - top - band, y[0] - top], "mosWood", 0.02),
    ...[x[0], x[1] - 0.05].map((at) => slab("mosWood", [at, at + 0.05], y, [FACE - 0.1, FACE + 0.01])),
    ...mullions("mosWood", { x: [x[0] + 0.55, x[1] - 0.05], y: [y[0], 1.98], z: FACE - 0.16, cols: 2, rows: [], bar: 0.045 }),
    pane([x[0] + 0.55, x[1] - 0.05], [y[0], 1.98], FACE - 0.13),
  ];
}

function teaWalls() {
  const { x, header, window: hole, counter } = S.tea;
  return [
    wall("mosNavy", [x[0], hole.x[0]], [FLOOR, header[0]]),
    wall("mosNavy", hole.x, [FLOOR, hole.y[0]]),
    wall("mosNavy", hole.x, [hole.y[1], header[0]]),
    wall("mosNavy", [hole.x[1], counter.x[0]], [FLOOR, header[0]]),
    wall("mosNavy", [counter.x[1], x[1]], [FLOOR, header[0]]),
    slab("mosNavy", x, header, [FACE - 0.14, FACE + 0.02]),
    ...mullions("mosSteel", { x: hole.x, y: hole.y, z: FACE - 0.05, cols: 2, bar: 0.035 }),
    pane(hole.x, hole.y, FACE - 0.04),
  ];
}

function hangingFaces() {
  const { banner, screen, menu, x } = S.tea;
  const hung = [[banner.x[0], banner.y[0], banner.z[1]], [banner.x[1], banner.y[0], banner.z[1]], [banner.x[1], banner.y[1], banner.z[0]], [banner.x[0], banner.y[1], banner.z[0]]];
  const tilted = [[screen.x[0], screen.y[0], screen.z - screen.tip], [screen.x[1], screen.y[0], screen.z - screen.tip], [screen.x[1], screen.y[1], screen.z], [screen.x[0], screen.y[1], screen.z]];
  return [
    face(hung, shopCell("board", banner.board)),
    face([hung[1], hung[0], hung[3], hung[2]], toneCell("cloth"), 0.5),
    face(tilted, shopCell("menu", 0)),
    frontFace(menu.x, menu.y, menu.z, shopCell("menu", menu.menu)),
    ...roomFaces({ x, y: [FLOOR, S.tea.header[0]], z: [BACK, FACE - SKIN], tones: { wall: "wall", side: "navy", ceiling: "ceiling", floor: "floor" } }),
    ...lampStrips({ x, y: S.tea.header[0], z: [-1.8, -1.68], count: 3, long: 0.9 }),
    ...toneBox([-22.9, -20.4], [FLOOR, 1.05], [BACK, BACK + 0.4], "steel"),
    ...toneBox([-23.9, -23.3], [FLOOR, 1.9], [BACK, BACK + 0.5], "panel"),
  ];
}

function teaShop() {
  const { posters, fascia, shelf, x, header, screen } = S.tea;
  return [
    ...teaWalls(), ...teaCounter(),
    slab("mosInk", screen.x, [screen.y[0], screen.y[1]], [screen.z - screen.tip - 0.07, screen.z - screen.tip - 0.005]),
    artMesh([...hangingFaces(), ...posterFaces(posters), ...(S.full ? shelves(shelf) : [])]),
    ...boardSign({ ...fascia, cell: shopCell("board", fascia.board), trim: "mosInk" }),
    slab("mosSlate", [fascia.x[0], x[1]], [header[1], TOP], [FACE - 0.14, fascia.z]),
    ...spotlights({ x, y: header[1] - 0.02, z: FACE + 0.05, count: 5 }),
  ];
}

function canopy() {
  const { x, bar, z, glass, rod: thin } = S.canopy;
  const wide = (glass.x[1] - glass.x[0]) / glass.cols;
  const cross = range(glass.cols).flatMap((index) => {
    const [a, b] = [glass.x[0] + wide * index, glass.x[0] + wide * (index + 1)];
    return [[a, glass.y[0], b, glass.y[1]], [a, glass.y[1], b, glass.y[0]]].map(([xa, ya, xb, yb]) => rod("mosCream", [xa, ya, glass.z + 0.05], [xb, yb, glass.z + 0.05], thin, 4));
  });
  return [
    slab("mosNavy", x, bar, z),
    artMesh([frontFace(glass.x, glass.y, glass.z - 0.12, toneCell("green"), 0.4)]),
    pane(glass.x, glass.y, glass.z),
    ...mullions("mosSteel", { x: glass.x, y: glass.y, z: glass.z, cols: glass.cols, bar: 0.03 }),
    ...cross,
  ];
}

function frontFrame({ x, sill, head, transom, cols, door, frame }) {
  const { bar, deep, handle } = S.front;
  const wide = (x[1] - x[0]) / cols;
  const low = (index) => (index === door ? FLOOR : sill);
  const upright = range(cols + 1).map((index) => { const at = x[0] + wide * index; return slab(frame, [at - bar / 2, at + bar / 2], [door === null ? sill : FLOOR, head], [FACE - deep, FACE]); });
  const rails = range(cols).flatMap((index) => [low(index), transom, head].map((level) => slab(frame, [x[0] + wide * index, x[0] + wide * (index + 1)], [level - bar / 2, level + bar / 2], [FACE - deep, FACE])));
  const pull = door === null ? [] : [rod("mosSteel", [x[0] + wide * door + 0.12, handle.y[0], FACE + 0.05], [x[0] + wide * door + 0.12, handle.y[1], FACE + 0.05], handle.radius, 6)];
  return [...upright, ...rails, ...pull];
}

function menuFaces({ x, y, z, picks }) {
  const wide = (x[1] - x[0]) / picks.length;
  return picks.map((pick, index) => frontFace([x[0] + wide * index + 0.05, x[0] + wide * (index + 1) - 0.05], y, z, shopCell("menu", pick)));
}

function mirrorFaces(at) {
  const { wide, y, z } = S.mirror;
  const span = [at - wide / 2, at + wide / 2];
  return [...toneBox([span[0] - 0.03, span[1] + 0.03], [y[0] - 0.03, y[1] + 0.03], [z - 0.03, z], "wood"), frontFace(span, y, z + 0.004, toneCell("screen"))];
}

function glassFront(spec) {
  const { x, sill, head, cols, door, base, header, fascia, posters, tones, menus, counter } = spec;
  const wide = (x[1] - x[0]) / cols;
  const solid = (look, span, y, z) => (look === "mosSiding" ? sidingWall(span, y, z) : [slab(look, span, y, z)]);
  const bases = range(cols).filter((index) => index !== door).flatMap((index) => solid(base, [x[0] + wide * index, x[0] + wide * (index + 1)], [FLOOR, sill], [FACE - SKIN, FACE - 0.01]));
  const inside = { x, z: [BACK, FACE - SKIN] };
  const faces = [
    ...roomFaces({ ...inside, y: [FLOOR, head], tones }),
    ...lampStrips({ x, y: head, z: S.front.lamp, count: cols, long: wide * 0.62 }),
    ...(S.full ? spec.shelves.flatMap((shelf) => shelves({ ...shelf, x: [x[0] + 0.12, x[1] - 0.12] })) : []),
    ...posterFaces(posters, FACE + 0.006),
    ...(menus ? menuFaces(menus) : []),
    ...(spec.mirrors ?? []).flatMap(mirrorFaces),
    ...(counter ? artBox(counter.x, counter.y, counter.z, toneCell(counter.tone), toneCell("cloth")) : []),
  ];
  const sign = fascia ? boardSign({ x: fascia.x, y: fascia.y, z: S.front.fasciaZ, thick: S.front.fasciaThick, cell: shopCell("board", fascia.board), trim: "mosInk", lamps: 3 }) : [];
  return [...solid(header, x, [head, TOP], [BACK, FACE - 0.01]), ...bases, ...frontFrame(spec), pane(x, [sill, head], FACE - S.front.glassIn), artMesh(faces), ...sign];
}

function bladeSign({ x, blade }) {
  const { y, z, thick } = S.blade;
  const [cell, rim] = [shopCell("blade", blade), 0.03];
  const [a, b] = [x - thick / 2, x + thick / 2];
  const print = (at, flip) => face([[at, y[0] + rim, z[flip ? 1 : 0] + (flip ? -rim : rim)], [at, y[0] + rim, z[flip ? 0 : 1] + (flip ? rim : -rim)], [at, y[1] - rim, z[flip ? 0 : 1] + (flip ? rim : -rim)], [at, y[1] - rim, z[flip ? 1 : 0] + (flip ? -rim : rim)]], cell);
  return [slab("mosInk", [a, b], y, z), artMesh([print(a - 0.004, false), print(b + 0.004, true)]), ...[0.2, 0.8].map((share) => rod("mosSteel", [x, y[0] + (y[1] - y[0]) * share, FACE], [x, y[0] + (y[1] - y[0]) * share, z[0]], 0.02, 5))];
}

function structure() {
  const { at, wide, y, z } = S.brackets;
  return [
    ...S.piers.flatMap((spec) => sidingWall(spec.x, [FLOOR, TOP], spec.z)),
    ...at.map((x) => slab("mosPier", [x - wide / 2, x + wide / 2], y, z)),
  ];
}

export function shopPieces() {
  return [
    ...structure(), ...toyShop(), ...teaShop(), ...canopy(), ...S.fronts.flatMap(glassFront), ...S.blades.flatMap(bladeSign),
    ...S.aFrames.flatMap(({ cells, ...spec }) => aFrame({ ...spec, y: FLOOR, cells: cells.map((cell) => shopCell("poster", cell)) })),
    ...floorFan(S.fan, FLOOR),
    ...S.totems.flatMap(({ blades, ...spec }) => totemPieces({ ...spec, cells: blades.map((cell) => shopCell("blade", cell)) })),
  ];
}
