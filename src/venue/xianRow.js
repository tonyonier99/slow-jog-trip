import { beam, disc, piece } from "../city/landmarkParts.js";
import { metricShape } from "./courtSurface.js";
import { FINE, cheek, lengthOf, onWall, pane, rod, solid, tube, wallWith, wide, windowIn } from "./cornerKit.js";
import { northSign } from "./northSigns.js";
import { awning, blade, cooler, doorFront, glassFront, lerp, pipe, range, shopFront, shutterFront, signBoard, slope, thin } from "./xianKit.js";
import * as C from "./xianRowConfig.js";

const { west, corner, north, back } = C.ROW_RING;
const { low, floor, floors, parapet, roof, unit, units } = C.ROW_WALL;
const B = C.ROW_BAY;
const LENGTH = lengthOf(west, corner);
const FRONTS = Object.freeze({ shop: shopFront, glass: glassFront, shutter: shutterFront, door: doorFront });

const bayAt = (index) => [index * unit, Math.min(LENGTH, (index + 1) * unit)];
const lift = (level, [y0, y1]) => [low + floor * level + y0, low + floor * level + y1];

const holeOf = (style, [a, b], level) =>
  style === "b"
    ? B.flat.windows.map(([from, to]) => ({ s: [a + from, a + to], y: lift(level, B.flat.y), sashes: 2, transom: 0, deep: B.window.deep, frame: "xianAlu", glass: ["cornerGlass"] }))
    : [{ s: [a + B.window.side, b - B.window.side], y: lift(level, B.window.y), sashes: B.window.sashes, transom: 0, deep: B.window.deep, frame: "xianAlu", glass: ["cornerGlass"] }];

const cells = () => range(floors).flatMap((level) => range(units).map((index) => ({ level, index, style: C.ROW_STYLES[level][index], span: bayAt(index) })));

function upperWall(index) {
  const span = bayAt(index);
  const holes = range(floors).flatMap((level) => holeOf(C.ROW_STYLES[level][index], span, level));
  return [...wallWith(C.ROW_TILES[index], span, [low, parapet], holes), ...holes.flatMap((hole) => windowIn(hole, C.ROW_TILES[index]))];
}

function balcony({ level, index, style, span: [a, b] }) {
  if (style === "b") return [];
  const s = [a + 0.04, b - 0.04];
  const look = C.ROW_BANDS[index];
  const [y0, y1] = lift(level, [-B.slab, style === "a" ? 0 : B.band]);
  return [solid(look, s, [y0, y1], [0, B.out]), solid("xianIronPale", [s[0], s[1]], [y1, y1 + 0.05], [B.out - 0.1, B.out + 0.03])];
}

function canopyOver({ level, index, span: [a, b] }, look) {
  const y = lift(level, [B.head, B.head + B.canopy.rise]);
  return slope(look, [a + 0.02, b - 0.02 - (index % 3) * 0.25], [y[1], y[0]], [0, B.canopy.out]);
}

function cage(cell, mesh) {
  const { level, index, span: [a, b] } = cell;
  const s = [a + B.inset, b - B.inset];
  const y = lift(level, [B.band + 0.05, B.head]);
  const iron = ["xianIronPale", "xianIronRust", "xianIron"][(level + index) % 3];
  const posts = range(4).map((step) => lerp(...s, step / 3));
  return [
    pane(mesh, s, y, B.out), cheek(mesh, s[0], y, [0, B.out], -1), cheek(mesh, s[1], y, [0, B.out], 1),
    ...posts.map((at) => thin(iron, at, y, B.out, B.rail.thick)),
    ...B.rail.levels.map((share) => solid(iron, s, [lerp(...y, share) - 0.018, lerp(...y, share) + 0.018], [B.out - 0.018, B.out + 0.018])),
    ...canopyOver(cell, ["xianTinPale", "xianRust", "xianTinGreen", "xianTin"][(level * 2 + index) % 4]),
  ];
}

function glazed({ level, span: [a, b] }) {
  const s = [a + B.inset, b - B.inset];
  const y = lift(level, [B.band + 0.05, B.head]);
  const count = 5;
  const curtain = lerp(...s, (level % 3) * 0.3);
  return [
    pane("cornerGlass", s, y, B.out - 0.03), cheek("xianSheet", s[0], y, [0, B.out - 0.03], -1), cheek("xianSheet", s[1], y, [0, B.out - 0.03], 1),
    pane("xianGlassPale", [curtain, curtain + wide(s) / count], y, B.out - 0.02),
    ...range(count + 1).map((step) => thin("xianAlu", lerp(...s, step / count), y, B.out, 0.05)),
    ...[0, 0.3, 1].map((share) => solid("xianAlu", s, [lerp(...y, share) - 0.025, lerp(...y, share) + 0.025], [B.out - 0.03, B.out + 0.02])),
    solid("xianSheet", [a + 0.05, b - 0.05], [y[1], y[1] + 0.3], [0, B.out + 0.06]),
  ];
}

function railed(cell) {
  const { level, index, span: [a, b] } = cell;
  const s = [a + B.inset, b - B.inset];
  const y = lift(level, [0.1, 1.05]);
  return [
    pane("xianBars", s, y, B.out - 0.05), cheek("xianBars", s[0], y, [0, B.out], -1), cheek("xianBars", s[1], y, [0, B.out], 1),
    ...[0, 1].map((share) => solid("xianIronPale", s, [lerp(...y, share) - 0.03, lerp(...y, share) + 0.03], [B.out - 0.08, B.out - 0.02])),
    ...canopyOver(cell, index % 2 ? "xianTinGreen" : "xianTinPale"), ...cooler([a + 0.5, lift(level, [0.05, 0])[0]], 0.1),
  ];
}

const flatBay = ({ level, span: [a] }) => cooler([a + B.flat.cooler[0], lift(level, [B.flat.cooler[1], 0])[0]]);
const DRESS = Object.freeze({ c: (cell) => cage(cell, "xianBars"), x: (cell) => cage(cell, "xianLattice"), s: glazed, a: railed, b: flatBay });

function groundWall() {
  const holes = C.ROW_FRONTS.map(({ s, y }) => ({ s, y }));
  return [...wallWith("xianPlaster", [0, LENGTH], [0, low], holes), ...C.ROW_FRONTS.flatMap((spec, index) => FRONTS[spec.kind](spec, index + 3))];
}

function rooftop({ s, y, t, over, drop, look, wall }) {
  const [a, b] = s;
  return [
    pane(wall, s, y, t[1]), cheek(wall, a, y, t, -1), cheek(wall, b, y, t, 1),
    ...slope(look, [a - 0.3, b + 0.3], [y[1] + 0.25, y[1] + 0.25 - drop], [t[1] - 1.5, t[1] + over], "xianBrown"), ...slope(look, [a - 0.3, b + 0.3], [y[1] + 0.25, y[1] + 0.7], [t[1] - 1.5, t[0]]),
    pane("cornerGlass", [lerp(a, b, 0.15), lerp(a, b, 0.42)], [y[0] + 0.9, y[1] - 0.25], t[1] + 0.02), pane("cornerGlass", [lerp(a, b, 0.55), lerp(a, b, 0.85)], [y[0] + 0.9, y[1] - 0.25], t[1] + 0.02),
    ...range(Math.round((b - a) / 2.2) + 1).map((step, _, all) => lerp(a, b, step / (all.length - 1))).map((at) => beam("xianIronRust", [at, y[1] - 0.6, t[1]], [at, y[1] + 0.2 - drop, t[1] + over - 0.1], [0.05, 0.05])),
  ];
}

function roofPieces() {
  const tanks = C.ROW_TANKS.flatMap(([s, t]) => [rod("xianAlu", 0.62, 1.3, [s, roof + 0.8, t], FINE ? 12 : 8), solid("xianIron", [s - 0.6, s + 0.6], [roof, roof + 0.8], [t - 0.6, t + 0.6])]);
  return [...onWall([...C.ROW_ROOFS.flatMap(rooftop), ...tanks, solid("xianBand", [0, LENGTH], [parapet, parapet + 0.1], [-0.25, 0.08])], west, corner), piece("xianPlaster", metricShape([west, corner, north, back], roof, 1))];
}

const plainFace = (from, to, tile) => {
  const long = lengthOf(from, to);
  const count = Math.floor(long / 3.4);
  const spots = range(count).flatMap((index) => range(floors).map((level) => ({ s: [(index + 0.5) * (long / count) - 0.75, (index + 0.5) * (long / count) + 0.75], y: lift(level, B.flat.y) })));
  return onWall([pane(tile, [0, long], [0, parapet], 0), ...spots.flatMap(({ s, y }) => [pane("cornerGlass", s, y, 0.02), pane("xianAlu", [lerp(...s, 0.5) - 0.03, lerp(...s, 0.5) + 0.03], y, 0.03)])], from, to);
};

function noodleStall() {
  const { s, out, canvas, sign, posts, counter, hood } = C.NOODLE;
  const [y0, y1] = canvas.y;
  return [
    ...slope("xianBrown", s, [y0, y1], [0, out]), northSign("canvas", s, [y1 - 0.32, y1 + 0.02], out + 0.01), ...signBoard({ s, y: sign.y, t: [out - 0.12, out - 0.02] }, northSign("noodle", s, sign.y, out - 0.02)).slice(0, 2),
    ...[s[0] + 0.05, lerp(...s, 0.5), s[1] - 0.05].map((at) => thin("xianIronPale", at, [0.06, y1], out - 0.1, posts)),
    solid("xianSteel", [s[0] + 0.1, s[1] - 1.1], counter.y, counter.t), solid("xianWhite", [s[0] + 0.05, s[1] - 1.05], [counter.y[1], counter.y[1] + 0.05], [counter.t[0] - 0.05, counter.t[1] + 0.05]),
    solid("cornerGlass", hood.s, hood.y, [counter.t[0] + 0.05, counter.t[1] - 0.05]), ...hood.s.map((at) => thin("xianAlu", at, hood.y, counter.t[1] - 0.03, 0.04)), solid("xianAlu", hood.s, [hood.y[1], hood.y[1] + 0.04], counter.t),
  ];
}

function clutter() {
  const { planters, stones, cart, flue, flueThick, crates } = C.ROW_CLUTTER;
  return [
    ...planters.flatMap(({ s, t }) => [solid("xianStone", s, [0.05, 0.38], t), solid("xianSoil", [s[0] + 0.06, s[1] - 0.06], [0.38, 0.41], [t[0] + 0.06, t[1] - 0.06])]),
    ...stones.map(([s, t], index) => rod("xianRubble", 0.1 + (index % 4) * 0.035, 0.09 + (index % 3) * 0.05, [s, 0.05, t], 5, 0.07 + (index % 3) * 0.02)),
    solid("xianWhite", cart.s, [0.35, cart.high], cart.t), solid("xianSteel", cart.s, [cart.high, cart.high + 0.05], [cart.t[0] - 0.04, cart.t[1] + 0.04]), solid("xianYellow", [cart.s[0] - 0.1, cart.s[1] + 0.1], [cart.roof, cart.roof + 0.28], [cart.t[0] - 0.05, cart.t[1] + 0.1]),
    ...cart.s.map((s) => thin("xianIronPale", s, [cart.high, cart.roof], cart.t[1], 0.04)), ...cart.s.map((s) => disc("xianDark", 0.2, 0.08, [lerp(s, lerp(...cart.s, 0.5), 0.3), 0.26, cart.t[1]], 10)),
    ...tube("xianFlue", flue, flueThick),
    ...crates.flatMap(([s, t], index) => [solid(index % 2 ? "xianTeal" : "xianRed", [s, s + 0.5], [0.05, 0.36], [t, t + 0.36]), solid(index % 2 ? "xianYellow" : "xianTeal", [s + 0.04, s + 0.5], [0.37, 0.66], [t, t + 0.36])]),
  ];
}

const wires = () => range(floors).flatMap((level) => tube("xianBlack", range(9).map((step) => [step * (LENGTH / 8), low + floor * level - 0.28 - 0.1 * Math.sin((step + level) * 2.2), 0.14]), 0.03));

export function rowBody() {
  const walls = [...range(units).flatMap(upperWall), ...cells().flatMap(balcony), ...groundWall(), ...C.ROW_AWNINGS.flatMap(awning), ...C.ROW_BOARDS.flatMap((spec) => signBoard(spec, northSign(spec.name, spec.s, spec.y, spec.t[1])))];
  return [...onWall(walls, west, corner), ...roofPieces(), ...plainFace(north, back, "xianTileGrey"), ...plainFace(back, west, "xianTileGrey")];
}

export function rowDetails() {
  if (!FINE) return [];
  const pipes = B.pipes.flatMap((s) => [pipe(s, [0.1, parapet]), pipe(s + 0.16, [low, parapet], 0.07, 0.03)]);
  return onWall([...cells().flatMap((cell) => DRESS[cell.style](cell)), ...C.ROW_BLADES.flatMap(blade), ...noodleStall(), ...clutter(), ...pipes, ...wires()], west, corner);
}

export const rowRing = [west, corner, north, back];
