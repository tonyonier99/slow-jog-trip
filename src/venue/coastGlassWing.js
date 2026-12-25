import { beam, box, metricGrid, posed } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { lightRail, pairs, range } from "./coastGlassCurve.js";
import { GLASS_WING as WING } from "./coastGlassHallConfig.js";
import { shadedBy, weatherAt } from "./coastWeather.js";

const LOW = QUALITY.id === "low";
const TURN = Math.PI * 2;
const block = (material, [v0, v1], [y0, y1], [u0, u1]) => box(material, [v1 - v0, y1 - y0, u1 - u0], [(v0 + v1) / 2, y0, (u0 + u1) / 2]);
const worn = (item, top) => (LOW ? item : shadedBy(item, (x, y, z) => weatherAt(x + z, y, { top })));

function corridor() {
  const { near, long, deep, hall, floors, slab, guard, column, rooms } = WING;
  const [ground, ...upper] = floors;
  const edge = [deep - guard.thick, deep];
  const bays = range(near + 0.4, long - 0.4, column.every);
  const run = [near, long];
  return [
    block("wingShade", [0.3, hall], [0, floors.at(-1)], run),
    block("wingCream", [hall, deep - 0.6], [0, ground - slab], run),
    ...floors.map((y) => block(guard.material, [hall - 0.1, deep], [y - slab, y], run)),
    ...floors.map((y) => worn(block(guard.material, edge, [y, y + guard.high], run), y + guard.high)),
    ...bays.map((u) => block(column.material, [deep - column.size, deep], [0, floors.at(-1)], [u - column.size / 2, u + column.size / 2])),
    ...(LOW ? [] : [ground, ...upper.slice(0, -1)].flatMap((y) => bays.slice(1).flatMap((u) => [block(rooms.material, [hall, hall + 0.04], [y, y + rooms.head], [u - rooms.door[1], u - rooms.door[0]]), block(rooms.material, [hall, hall + 0.04], [y + rooms.sill, y + rooms.head], [u - rooms.window[1], u - rooms.window[0]])]))),
  ];
}

function flightPieces([u0, u1, y0, y1]) {
  const { deep, flight, rail } = WING;
  const lanes = [deep + 0.1, deep + 0.1 + flight.width];
  const middle = (lanes[0] + lanes[1]) / 2;
  return [beam(flight.material, [middle, y0 - flight.thick / 2, u0], [middle, y1 - flight.thick / 2, u1], [flight.width, flight.thick]), ...lanes.flatMap((v) => lightRail([v, y0, u0], [v, y1, u1], rail))];
}

function landingPieces([u0, u1, y, out]) {
  const { deep, flight, rail } = WING;
  const far = deep + out;
  const open = deep + 0.1 + flight.width;
  return [
    block(flight.material, [deep, far], [y - flight.thick, y], [u0, u1]),
    ...lightRail([far - 0.05, y, u0], [far - 0.05, y, u1], rail),
    ...[u0 + 0.05, u1 - 0.05].flatMap((u) => (far - open > 0.4 ? lightRail([open, y, u], [far, y, u], rail) : [])),
  ];
}

const waveOut = (u) => {
  const { near, swing, period } = WING.street.wave;
  return near + swing * (0.5 - 0.5 * Math.cos((TURN * u) / period));
};

function wavySlab(y, to = WING.long) {
  const { wave, slab, parapet, cope, material, trim } = WING.street;
  const us = range(0, to, LOW ? wave.step * 3 : wave.step);
  const row = (level, more = 0) => us.map((u) => [-waveOut(u) - more, level, u]);
  const flat = (level, up, skin) => metricGrid(skin, [us.map((u) => [0.3, level, u]), row(level)], [0, up, 0]);
  return [
    flat(y - slab, -1, material),
    flat(y, 1, material),
    metricGrid(trim, [row(y - slab, 0.02), row(y, 0.02)], [-1, 0, 0]),
    ...(parapet > 0 ? [worn(metricGrid(material, [row(y), row(y + parapet)], [-1, 0, 0]), y + parapet), metricGrid(trim, [row(y + parapet, 0.04), row(y + parapet + cope, 0.04)], [-1, 0, 0]), metricGrid(trim, [us.map((u, index) => [row(0)[index][0] + 0.16, y + parapet + cope, u]), row(y + parapet + cope, 0.04)], [0, 1, 0])] : []),
  ];
}

function framedWindow([u0, u1], [y0, y1], v, frame, panes) {
  if (LOW) return [metricGrid("glassHotelCurtain", [y0, y1].map((y) => [[v - 0.03, y, u0], [v - 0.03, y, u1]]), [-1, 0, 0])];
  const bars = range(u0, u1, (u1 - u0) / panes).map((u) => block("bandWhite", [v - 0.07, v], [y0, y1], [u - frame / 2, u + frame / 2]));
  const rails = [y0, y0 + (y1 - y0) * 0.7, y1].map((y) => block("bandWhite", [v - 0.07, v], [y - frame / 2, y + frame / 2], [u0, u1]));
  return [block("glassHotelCurtain", [v - 0.03, v], [y0, y1], [u0, u1]), ...bars, ...rails];
}

function bayPieces() {
  const { bay } = WING.street;
  const width = (bay.u[1] - bay.u[0]) / bay.panes;
  const spots = range(bay.u[0], bay.u[1], width).slice(0, -1);
  const rows = [WING.floors[0] - 3.7, ...WING.floors.slice(0, -1)];
  return [block(bay.material, [-bay.out, 0.4], bay.y, bay.u), ...rows.flatMap((y) => spots.flatMap((u) => framedWindow([u + 0.35, u + width - 0.35], [y + bay.sill, y + bay.head], -bay.out - 0.01, bay.frame, 3)))];
}

function streetFace() {
  const { floors, long, street: { bay, wall, windows, coolers } } = WING;
  const inBay = (u) => u > bay.u[0] - windows.wide && u < bay.u[1];
  const spots = range(6, long - windows.wide, windows.every).filter((u) => !inBay(u));
  const units = floors.slice(0, -1).flatMap((y) => coolers.us.flatMap((u) => [0, 1].map((row) => box("coolerWhite", [coolers.size[2], coolers.size[1], coolers.size[0]], [-0.25, y + coolers.lift + row * 0.8, u]))));
  return [
    block(wall, [0, 0.4], [0, floors.at(-1)], [0, long]),
    ...floors.flatMap((y) => wavySlab(y)),
    ...bayPieces(),
    ...(LOW ? [] : units),
    ...floors.slice(0, -1).flatMap((y) => spots.flatMap((u) => framedWindow([u, u + windows.wide], [y + windows.sill, y + windows.head], 0, 0.08, 2))),
  ];
}

function roofPieces() {
  const { roof, floors, long } = WING;
  const us = range(0, roof.long, LOW ? 2 : 0.8);
  const edge = (y) => us.map((u) => [-waveOut(u) - 0.5, y, u]);
  const inner = (y) => us.map((u) => [roof.inner, y, u]);
  return [
    block("wingShade", roof.core, [floors.at(-1), roof.y], [0, roof.long - 1]),
    metricGrid("bandWhite", [inner(roof.y + roof.thick), edge(roof.y + roof.thick)], [0, 1, 0]),
    metricGrid("soffitWarm", [inner(roof.y), edge(roof.y)], [0, -1, 0]),
    metricGrid("bandWhite", [edge(roof.y), edge(roof.y + roof.thick)], [-1, 0, 0]),
    metricGrid("bandWhite", [inner(roof.y), inner(roof.y + roof.thick)], [1, 0, 0]),
    ...pairs(us).filter((_, index) => index % 6 === 2).map(([u]) => block("bandWhite", [-0.2, 0.2], [floors.at(-1), roof.y], [u - 0.2, u + 0.2])),
    block("wingWall", [0.3, WING.deep], [0, floors.at(-1)], [long - 0.3, long]),
  ];
}

export function glassWingPieces() {
  const local = [...corridor(), ...WING.flights.flatMap(flightPieces), ...WING.landings.flatMap(landingPieces), ...streetFace(), ...roofPieces()];
  return local.map((item) => posed(item, { yaw: WING.yaw, at: [WING.at[0], 0, WING.at[1]] }));
}
