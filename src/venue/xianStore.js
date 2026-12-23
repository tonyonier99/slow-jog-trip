import { FINE, cheek, lengthOf, onWall, pane, solid, wallWith, windowIn } from "./cornerKit.js";
import { northSign, northSignGrid } from "./northSigns.js";
import { cooler, glassFront, pipe, range, shutterFront, slope, thin, tubeLight } from "./xianKit.js";
import { ROW_BAY, ROW_RING, ROW_WALL, STORE as S } from "./xianRowConfig.js";

const { west, corner, north } = ROW_RING;
const { low, floor, floors, parapet } = ROW_WALL;
const SOUTH = lengthOf(west, corner);
const EAST = lengthOf(corner, north);
const { y: BAND, out: REACH, lid: LID } = S.band;
const lift = (level, [y0, y1]) => [low + floor * level + y0, low + floor * level + y1];

function bandOn([a, b], from, OUT) {
  const edge = [OUT - 0.02, OUT + 0.03];
  const lamps = range(Math.floor((b - from) / 2.6)).map((index) => from + 1.3 + index * 2.6);
  return [
    solid("xianWhite", [from, b], BAND, [0, OUT]), northSign("stripe", [a, b], BAND, OUT + 0.012),
    solid("xianAlu", [a, b], [BAND[1], BAND[1] + LID], edge), solid("xianAlu", [a, b], [BAND[0] - 0.05, BAND[0]], edge),
    ...lamps.flatMap((s) => tubeLight([s - 0.6, s + 0.6], [BAND[0] - 0.035, BAND[0] - 0.005], [OUT * 0.35, OUT * 0.55])),
  ];
}

function eastWall() {
  const windows = range(floors).flatMap((level) => S.eastWindows.map((s) => ({ s, y: lift(level, ROW_BAY.flat.y), sashes: 2, transom: 0, deep: 0.14, frame: "xianAlu", glass: ["cornerGlass"] })));
  return [
    ...wallWith("xianPlaster", [0, EAST], [0, S.white.y[1]], [...S.eastFronts, ...windows.filter(({ y }) => y[0] < S.white.y[1])]),
    ...wallWith("xianTileCream", [0, EAST], [S.white.y[1], parapet], windows.filter(({ y }) => y[0] > S.white.y[1])),
    ...windows.flatMap((hole) => windowIn(hole, "xianTileCream")),
    ...S.eastFronts.flatMap((spec) => (spec.kind === "glass" ? glassFront(spec) : shutterFront(spec))),
    solid("xianBand", [0, EAST], [parapet, parapet + 0.1], [-0.25, 0.08]),
  ];
}

function windowCage(s, level) {
  const across = [s[0] - 0.15, s[1] + 0.15];
  const y = lift(level, [ROW_BAY.flat.y[0] - 0.25, ROW_BAY.flat.y[1] + 0.15]);
  const out = 0.42;
  return [
    pane("xianBars", across, y, out), cheek("xianBars", across[0], y, [0, out], -1), cheek("xianBars", across[1], y, [0, out], 1),
    ...y.map((at) => solid("xianIronPale", across, [at - 0.02, at + 0.02], [out - 0.03, out + 0.01])), ...across.map((at) => thin("xianIronPale", at, y, out, 0.035)),
    ...slope("xianTinPale", across, [y[1] + 0.35, y[1] + 0.08], [0, 0.75]),
  ];
}

function saleBanner() {
  const { s, y, t } = S.sale;
  const face = (at, side) => northSignGrid("sale", y.map((level) => (side > 0 ? [t[1], t[0]] : t).map((out) => [at, level, out])), [side, 0, 0]);
  return [face(s + 0.006, 1), face(s - 0.006, -1), ...t.map((out) => thin("xianIron", s, [y[1], BAND[0]], out, 0.015))];
}

const southDetails = () => [
  ...S.posters.map(({ name, s, y }) => northSign(name, s, y, 0.02)),
  solid("xianSteel", [51.4, 51.9], [0.06, 1.3], [0.15, 0.6]), solid("xianRed", [51.42, 51.88], [0.9, 1.28], [0.6, 0.61]),
];

function eastDetails() {
  const { s, y, t } = S.flag;
  const rails = [[3.62, 7.0], [8.9, 9.2]];
  return [
    ...saleBanner(), northSign("flag", s, y, t), solid("xianIron", s, [y[1], y[1] + 0.03], [t - 0.03, t]), ...s.map((at) => thin("xianIronPale", at, [0.05, y[1] + 0.2], t, 0.035)),
    ...S.units.flatMap(([at, high]) => cooler([at, high], 0.12)), ...S.units.map(([at, high]) => pipe(at + 0.9, [high, high + 2.2], 0.07, 0.025)),
    ...range(floors).flatMap((level) => S.eastWindows.filter((_, index) => (index + level) % 4 !== 3).flatMap((span) => windowCage(span, level))),
    ...[[2.2, 1], [8.4, 2], [12.4, 1], [16.9, 3]].flatMap(([at, level]) => cooler([at + 1, lift(level, [0.35, 0])[0]])),
    ...rails.map(([a]) => pipe(a, [0.1, parapet])), pipe(12.6, [0.1, parapet]), pipe(21, [0.1, parapet]),
    solid("xianSteel", [3.5, 3.8], [1.1, 1.7], [0.02, 0.16]), solid("xianSteel", [12.0, 12.6], [1.0, 1.7], [0.02, 0.2]),
  ];
}

export function storeBody() {
  const span = [SOUTH - S.band.south, SOUTH + REACH.east];
  return [...onWall(bandOn(span, span[0], REACH.south), west, corner), ...onWall([...bandOn([-REACH.south, S.band.east], 0, REACH.east), ...eastWall()], corner, north)];
}

export const storeDetails = () => (FINE ? [...onWall(southDetails(), west, corner), ...onWall(eastDetails(), corner, north)] : []);
