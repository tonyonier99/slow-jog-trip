import { QUALITY } from "../quality.js";
import { beam, box, metricGrid, posed } from "../city/landmarkParts.js";
import { GYM_HALL, POOL_HALL } from "./schoolFrontConfig.js";
import { hallFrame } from "./schoolFrontPlan.js";
import { libraryPieces } from "./schoolLibrary.js";
import { complexPieces } from "./schoolComplex.js";
import { dormRowPieces } from "./dormRow.js";
import { arcadePieces } from "./schoolArcade.js";
import { coastGlassHallPieces } from "./coastGlassHall.js";
import { coastGardenPieces } from "./coastGarden.js";
import { coastHotelPieces } from "./coastHotel.js";
import { dormHousePieces } from "./dormHouse.js";
import { greyHallPieces } from "./greyHall.js";
import { tealHallPieces } from "./tealHall.js";
import { poolRoofPieces } from "./poolCoast.js";
import { POOL_WALL } from "./poolCoastConfig.js";
import { poolDeckPieces } from "./poolDeck.js";
import { laneEastPieces, laneWestPieces } from "./laneHomes.js";
import { laneSidePieces } from "./laneSide.js";
import { eighthFlatsPieces, eighthTowerPieces } from "./eighthHomes.js";
import { eighthSchoolPieces } from "./eighthSchool.js";
import { cornerYardPieces } from "./cornerYard.js";
import { seventhPieces } from "./seventhStreetKit.js";
import { xinyiBackPieces } from "./xinyiBack.js";
import { cornerHallPieces } from "./cornerHall.js";
import { coastHomePieces } from "./coastHomes.js";
import { northHospitalPieces } from "./northHospital.js";
import { northWestPieces } from "./northWest.js";
import { oldYardPieces } from "./oldYard.js";
import { fifthHotelPieces } from "./fifthHotel.js";
import { coastNorthPieces } from "./coastNorth.js";
import { fifthCornerPieces } from "./fifthCorner.js";

const mid = ([a, b]) => (a + b) / 2;
const size = ([a, b]) => b - a;

function stations(from, to, every) {
  const count = Math.max(1, Math.round((to - from) / every));
  return Array.from({ length: count + 1 }, (_, index) => from + ((to - from) * index) / count);
}

function gable(material, [x, z0, z1], low, high, facing) {
  const peak = [x, high, (z0 + z1) / 2];
  return metricGrid(material, [[[x, low, z0], [x, low, z1]], [peak, peak]], facing);
}

function pitchedRoof(material, [x0, x1], [z0, z1], low, rise, { eave, thick }) {
  const ridge = [mid([x0, x1]), low + rise, mid([z0, z1])];
  const width = size([x0, x1]) + eave * 2;
  const run = rise / (size([z0, z1]) / 2);
  return [z0 - eave, z1 + eave].map((z) => beam(material, [ridge[0], low - eave * run, z], ridge, [width, thick]));
}

function openingFrame(x, z, sign, { low, high, width, frame }) {
  const { bar, depth, sill } = frame;
  const face = z + sign * depth / 2;
  return [
    box("sash", [width + bar * 2, bar, depth], [x, high, face]),
    box("sash", [bar, high - low, depth], [x - width / 2 - bar / 2, low, face]),
    box("sash", [bar, high - low, depth], [x + width / 2 + bar / 2, low, face]),
    box("sash", [bar, high - low, depth], [x, low, face]),
    box("concrete", [width + sill[0], sill[1], depth + sill[0]], [x, low - sill[1], z + sign * (depth + sill[0]) / 2]),
  ];
}

function sideOpenings(length, depth, spec) {
  const { low, high, width, out, every } = spec;
  const xs = stations(every / 2, length - every / 2, every);
  const frames = (x) => (spec.frame ? [...openingFrame(x, -out, -1, spec), ...openingFrame(x, depth + out, 1, spec)] : []);
  return xs.flatMap((x) => [box("glass", [width, high - low, out], [x, low, -out / 2]), box("glass", [width, high - low, out], [x, low, depth + out / 2]), ...frames(x)]);
}

function gymSlits(length, depth) {
  const { low, high, width, perBay, out, sill, material = "glass" } = GYM_HALL.slits;
  const posts = stations(0, length, GYM_HALL.pilaster.every);
  const xs = posts.slice(1).flatMap((x, index) => Array.from({ length: perBay }, (_, k) => posts[index] + ((x - posts[index]) * (k + 1)) / (perBay + 1)));
  return [-out / 2, depth + out / 2].flatMap((z) => xs.flatMap((x) => [box(material, [width, high - low, out], [x, low, z]), box("concrete", [width + sill[0], sill[0], out + sill[1]], [x, low - sill[0], z])]));
}

function gymStruts(length, depth) {
  const { wall, rise, eave, pilaster, struts } = GYM_HALL;
  const run = rise / (depth / 2);
  const eaveLow = wall - eave * run - struts.size[1];
  return stations(0, length, pilaster.every).flatMap((x) => [
    beam(struts.material, [x, wall - struts.drop, -pilaster.out], [x, eaveLow, -eave * struts.reach], struts.size),
    beam(struts.material, [x, wall - struts.drop, depth + pilaster.out], [x, eaveLow, depth + eave * struts.reach], struts.size),
  ]);
}

function gymPilasters(length, depth) {
  const { every, width, out } = GYM_HALL.pilaster;
  return stations(0, length, every).flatMap((x) => [box("concrete", [width, GYM_HALL.wall, out], [x, 0, -out / 2]), box("concrete", [width, GYM_HALL.wall, out], [x, 0, depth + out / 2])]);
}

const endStations = (depth, { every, doorClear }) => stations(every / 2, depth - every / 2, every).filter((z) => Math.abs(z - depth / 2) > doorClear);

function pane(centre, [low, high], width, face, axis) {
  const { frame, out } = GYM_HALL.ends;
  const sized = (across, tall) => (axis === "x" ? [across, tall, out * 2] : [out * 2, tall, across]);
  const at = (shift, y) => (axis === "x" ? [centre + shift, y, face] : [face, y, centre + shift]);
  return [
    box("metal", sized(width + frame * 2, frame), at(0, low - frame)),
    box("metal", sized(width + frame * 2, frame), at(0, high)),
    ...[-1, 0, 1].map((side) => box("metal", sized(frame, high - low), at((side * (width + frame)) / 2, low))),
  ];
}

function gymEnds(length, depth) {
  const { windows, band, out } = GYM_HALL.ends;
  const run = depth - band.inset * 2;
  const bars = stations(band.inset, depth - band.inset, band.mullionEvery);
  return [[0, -1], [length, 1]].flatMap(([x, side]) => [
    ...endStations(depth, windows).map((z) => box("glass", [out, windows.high - windows.low, windows.width], [x + (side * out) / 2, windows.low, z])),
    box("glass", [out, band.high - band.low, run], [x + (side * out) / 2, band.low, depth / 2]),
    ...bars.map((z) => box("metal", [out * 2, band.high - band.low, GYM_HALL.clerestory.mullion], [x + side * out, band.low, z])),
  ]);
}

function gymFrames(length, depth) {
  const { windows, doors, ends } = GYM_HALL;
  const sides = stations(windows.every / 2, length - windows.every / 2, windows.every);
  const endZs = endStations(depth, ends.windows);
  return [
    ...[-ends.out, depth + ends.out].flatMap((z) => sides.flatMap((x) => pane(x, [windows.low, windows.high], windows.width, z, "x"))),
    ...[-ends.out, length + ends.out].flatMap((x) => [...endZs.flatMap((z) => pane(z, [ends.windows.low, ends.windows.high], ends.windows.width, x, "z")), ...pane(depth / 2, [0, doors.height], doors.width, x, "z")]),
  ];
}

function gymPieces(length, depth) {
  const { base, plinth, wall, rise, eave, roofThick, gutter, ridge, doors } = GYM_HALL;
  const top = wall + rise;
  return [
    box("concrete", [length + plinth, base, depth + plinth], [length / 2, 0, depth / 2]),
    box(GYM_HALL.body, [length, wall - base, depth], [length / 2, base, depth / 2]),
    gable(GYM_HALL.body, [0, 0, depth], wall, top, [-1, 0, 0]),
    gable(GYM_HALL.body, [length, 0, depth], wall, top, [1, 0, 0]),
    ...gymSlits(length, depth),
    ...gymStruts(length, depth),
    ...gymPilasters(length, depth),
    ...sideOpenings(length, depth, GYM_HALL.windows),
    ...gymEnds(length, depth),
    ...gymFrames(length, depth),
    ...[0, length].map((x) => box("glass", [doors.out, doors.height, doors.width], [x + (x === 0 ? -doors.out : doors.out) / 2, 0, depth / 2])),
    ...pitchedRoof("white", [0, length], [0, depth], wall, rise, { eave, thick: roofThick }),
    ...[-eave, depth + eave].map((z) => box("metal", [length + eave * 2, gutter[1], gutter[0]], [length / 2, wall - eave * (rise / (depth / 2)) - gutter[1], z])),
    box("metal", [length + eave * 2, ridge[0], ridge[1]], [length / 2, top, depth / 2]),
  ];
}

function windowRow(from, to, lift, face, out, curtain) {
  const { height, width, every, mullion } = POOL_HALL.rows;
  const length = to - from;
  const glassFrom = from + length * curtain[0];
  const xs = stations(from + every / 2, glassFrom - every / 2, every);
  const bars = (x, wide) => {
    if (QUALITY.id === "low") return [];
    const count = Math.max(1, Math.round(wide / POOL_HALL.rows.light));
    const front = face + Math.sign(out) * (Math.abs(out) + 0.015);
    return [
      ...Array.from({ length: count - 1 }, (_, index) => box("sash", [mullion, height, 0.03], [x - wide / 2 + (wide * (index + 1)) / count, lift, front])),
      box("sash", [wide, mullion, 0.03], [x, lift + height * POOL_HALL.rows.transom, front]),
    ];
  };
  const pane = (x, wide) => [box("sash", [wide + mullion * 2, height + mullion * 2, Math.abs(out) / 2], [x, lift - mullion, face]), box("glass", [wide, height, Math.abs(out)], [x, lift, face + Math.sign(out) * 0.01]), ...bars(x, wide)];
  return [...xs.flatMap((x) => pane(x, width)), ...pane((glassFrom + to) / 2, to - glassFrom - mullion * 4)];
}

function poolWalls([x0, x1], [z0, z1]) {
  const { wall, wallThick, panel, rows } = POOL_HALL;
  const windows = (z, side) => rows.lifts.flatMap((lift) => windowRow(x0, x1, lift, z, side * rows.out, rows.curtain));
  const along = (z, side) => [
    box("concrete", [size([x0, x1]), wall, wallThick], [mid([x0, x1]), 0, z]),
    box("tile", [size([x0, x1]), panel.high - panel.low, panel.out], [mid([x0, x1]), panel.low, z]),
    ...windows(z + side * panel.out, side),
  ];
  const across = (x) => [box("concrete", [wallThick, wall, size([z0, z1])], [x, 0, mid([z0, z1])]), box("tile", [panel.out, panel.high - panel.low, size([z0, z1])], [x, panel.low, mid([z0, z1])])];
  return [...along(z0, -1), ...along(z1, 1), ...across(x0), ...across(x1), ...poolEnds([x0, x1], [z0, z1])];
}

function poolEnds([x0, x1], [z0, z1]) {
  const { panel, rows, ends } = POOL_HALL;
  const row = (from, to) => rows.lifts.flatMap((lift) => windowRow(from, to, lift, 0, rows.out, ends.curtain));
  return [
    ...row(z0, z1).map((item) => posed(item, { yaw: -Math.PI / 2, at: [x0 - panel.out, 0, 0] })),
    ...row(-z1, -z0).map((item) => posed(item, { yaw: Math.PI / 2, at: [x1 + panel.out, 0, 0] })),
  ];
}

function poolRoof([x0, x1], [z0, z1]) {
  const { eave, rise, bay, out, roofThick, valley } = POOL_HALL;
  const edges = stations(x0, x1, bay);
  const bays = edges.slice(1).map((end, index) => [edges[index], end]);
  const slope = (a, b) => beam("roofGreen", [a, eave, mid([z0, z1])], [b, eave + rise, mid([z0, z1])], [size([z0, z1]) + out * 2, roofThick]);
  return [
    ...bays.flatMap(([a, b]) => [slope(a, mid([a, b])), slope(b, mid([a, b]))]),
    ...bays.flatMap(([a, b]) => [z0, z1].map((z) => metricGrid("poolPanel", [[[a, eave, z], [b, eave, z]], [[mid([a, b]), eave + rise, z], [mid([a, b]), eave + rise, z]]], [0, 0, z === z0 ? -1 : 1]))),
    ...edges.map((x) => box("metal", [valley[0], valley[1], size([z0, z1]) + out * 2], [x, eave - valley[1], mid([z0, z1])])),
  ];
}

function poolPieces({ hall: { x, z } }) {
  return [...poolRoofPieces(POOL_WALL.deck), ...poolDeckPieces(), ...poolWalls(x, z), ...poolRoof(x, z)];
}

const BUILDERS = Object.freeze({
  gym: (frame, hall) => gymPieces(frame.length, hall.depth),
  pool: (frame, hall) => poolPieces(hall),
  complex: () => complexPieces(),
  dormRow: () => dormRowPieces(),
  library: (frame, hall) => libraryPieces(frame.length, hall.depth),
  arcade: (frame, hall) => arcadePieces(frame.length, hall.depth, hall.part),
  glass: () => coastGlassHallPieces(),
  coastGarden: () => coastGardenPieces(),
  hotel: () => coastHotelPieces(),
  grey: () => greyHallPieces(),
  dormHouse: () => dormHousePieces(),
  teal: () => tealHallPieces(),
  laneEast: () => laneEastPieces(),
  laneWest: () => laneWestPieces(),
  laneSide: () => laneSidePieces(),
  xinyiBack: () => xinyiBackPieces(),
  eighthTower: () => eighthTowerPieces(),
  eighthFlats: () => eighthFlatsPieces(),
  eighthSchool: () => eighthSchoolPieces(),
  cornerHall: () => cornerHallPieces(),
  cornerYard: () => cornerYardPieces(),
  seventh: () => seventhPieces(),
  coastHomes: () => coastHomePieces(),
  northHospital: () => northHospitalPieces(),
  northWest: () => northWestPieces(),
  oldYard: () => oldYardPieces(),
  fifthHotel: () => fifthHotelPieces(),
  fifthCorner: () => fifthCornerPieces(),
  coastNorth: coastNorthPieces,
});

export function hallPieces(hall) {
  const frame = hallFrame(hall);
  const local = BUILDERS[hall.kind](frame, hall);
  return local.map((item) => posed(item, { yaw: frame.yaw, at: [frame.at[0], 0, frame.at[1]] }));
}
