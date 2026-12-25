import { hash } from "../city/planMath.js";
import { beam, box, metricGrid, post } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { faceOn, louverPieces, platePiece } from "./laneHomes.js";
import { LANE_ANNEX, LANE_BANDS, LANE_CEMENT, LANE_FAR_HOMES, LANE_HOSPITAL, LANE_HOSPITAL_FINS, LANE_HOUSE, LANE_THIN_POLE, LANE_YARD_WALL } from "./laneSideConfig.js";
import { LANE_CORNER } from "./laneStreetConfig.js";
import { laneSitePieces } from "./laneSite.js";

const LOW = QUALITY.id === "low";
const SALT = 911;
const mid = ([a, b]) => (a + b) / 2;
const size = ([a, b]) => b - a;
const lerp = ([a, b], share) => a + (b - a) * share;
const block = (material, x, y, z) => box(material, [size(x), size(y), size(z)], [mid(x), y[0], mid(z)]);
const corners = ({ x, z }) => [[x[0], z[0]], [x[1], z[0]], [x[1], z[1]], [x[0], z[1]]];
const facesOf = (home) => corners(home).map((from, index, all) => faceOn(from, all[(index + 1) % all.length]));

function houseWindow(face, centre) {
  const { y, louver, board, proud } = LANE_HOUSE.windows;
  const s = centre - LANE_HOUSE.x[0];
  const [near, far] = [s - louver / 2, s + louver / 2];
  const boards = [[near - board, near], [far, far + board]].map((part) => face.pane("houseBoard", part, y, 0.02));
  if (LOW) return [...boards, face.pane("houseLouver", [near, far], y, proud)];
  return [...boards, ...louverPieces(face, [near, far], y, { slat: "houseLouver", t: proud }), ...[near, far].map((at) => face.pane("houseLouver", [at - 0.05, at + 0.05], y, proud + 0.1))];
}

function dripPieces(face) {
  const { drips, ledge, eave } = LANE_HOUSE;
  return Array.from({ length: drips.count }, (_, index) => {
    const at = hash(index, SALT) * (face.length - 1);
    const wide = lerp(drips.wide, hash(index, SALT + 1));
    const under = index % 2 === 0;
    const top = under ? ledge.y[0] : eave - 0.02;
    const drop = lerp(under ? drips.under : drips.eaves, hash(index, SALT + 2));
    return face.pane("houseStain>houseFade", [at, at + wide], [top - drop, top], 0.008 + index * 0.0002);
  });
}

function framePieces({ x, z, top, back, every, stick, slats }) {
  const base = LANE_HOUSE.eave;
  const count = Math.round(size(x) / every);
  const xs = Array.from({ length: count + 1 }, (_, index) => x[0] + (size(x) * index) / count);
  const wood = (seed) => (hash(seed, SALT + 3) > 0.45 ? "houseWood" : "houseWoodPale");
  const posts = xs.flatMap((at, index) => [beam(wood(index), [at, base, z[0]], [at, top - 0.5 + hash(index, SALT + 4) * 0.4, z[0]], [stick, stick]), beam(wood(index + 40), [at, back, z[0] - 0.4], [at + 0.2, top, z[1]], [stick, stick])]);
  const rows = Array.from({ length: slats }, (_, index) => index / (slats - 1)).map((share, index) => {
    const ends = [x[0] + hash(index, SALT + 5) * 2.4, x[1] - hash(index, SALT + 6) * 2.4];
    const [y, at] = [lerp([back, top], share) + 0.06, lerp([z[0] - 0.4, z[1]], share)];
    return beam(wood(index + 80), [ends[0], y, at], [ends[1], y + (hash(index, SALT + 7) - 0.5) * 0.3, at], [stick, stick]);
  });
  return [...posts, ...rows];
}

function meshPieces({ x, y, z }) {
  const net = metricGrid("lattice", [y.map((level) => [x[0], level, z]), y.map((level) => [x[1], level, z])], [0, 0, -1]);
  return [net, ...[x[0], mid(x), x[1]].map((at) => block("steel", [at - 0.03, at + 0.03], y, [z - 0.03, z + 0.03])), beam("steel", [x[0], y[1], z], [x[1], y[1], z], [0.05, 0.05])];
}

function housePieces() {
  const { x, z, eave, roof, ledge, windows, frame } = LANE_HOUSE;
  const faces = facesOf(LANE_HOUSE);
  const shell = faces.flatMap((face) => [face.pane("houseLow", [0, face.length], [0, ledge.y[0]]), face.pane("houseTile", [0, face.length], [ledge.y[0], eave])]);
  const lid = block("cement", [x[0] - roof.over, x[1] + roof.over], [eave, eave + roof.thick], [z[0] - roof.over, z[1]]);
  const band = block("cementDark", x, ledge.y, [z[0] - ledge.out, z[0]]);
  const base = [...shell, lid, band, ...windows.centres.flatMap((centre) => houseWindow(faces[0], centre))];
  return LOW ? base : [...base, ...dripPieces(faces[0]), ...framePieces(frame), ...meshPieces(frame.mesh)];
}

function yardPieces() {
  const { x, z, high, cap, stain } = LANE_YARD_WALL;
  const face = faceOn([x[0], z[0]], [x[1], z[0]]);
  const wall = block("houseWall", x, [0, high], z);
  if (LOW) return [wall];
  const stains = Array.from({ length: 24 }, (_, index) => { const at = hash(index, SALT + 8) * (face.length - 2); return face.pane("houseStain>houseWall", [at, at + 0.4 + hash(index, SALT + 9) * 1.4], [high - lerp(stain, hash(index, SALT + 10)), high], 0.006 + index * 0.0002); });
  const { at: [a, b], radius, high: tall, box: [wide, deep, thick], boxY } = LANE_THIN_POLE;
  return [wall, block("cementDark", x, [high, high + cap], [z[0] - 0.02, z[1] + 0.02]), ...stains, post("pitCurb", radius, tall, [a, 0, b], 8, radius * 0.75), box("utilityBox", [wide, deep, thick], [a, boxY, b - radius - thick / 2])];
}

function railPieces({ x, z, top, rail: { high, every, size: thick } }) {
  const ring = corners({ x: [x[0] + 0.1, x[1] - 0.1], z: [z[0] + 0.1, z[1] - 0.1] });
  return ring.flatMap((from, index) => {
    const to = ring[(index + 1) % ring.length];
    const count = Math.max(1, Math.round(Math.hypot(to[0] - from[0], to[1] - from[1]) / every));
    const posts = Array.from({ length: count }, (_, step) => [0, 1].map((axis) => from[axis] + ((to[axis] - from[axis]) * step) / count)).map(([a, b]) => box("steel", [thick, high, thick], [a, top, b]));
    return [...posts, ...[0.5, 1].map((share) => beam("steel", [from[0], top + high * share, from[1]], [to[0], top + high * share, to[1]], [thick, thick]))];
  });
}

function cementPieces() {
  const { x, z, top, windows, rows, awning, cooler } = LANE_CEMENT;
  const faces = facesOf(LANE_CEMENT);
  const near = faces[3];
  const shell = faces.map((face) => face.pane("cement", [0, face.length], [0, top]));
  const lid = platePiece("concrete", corners(LANE_CEMENT), top, 1);
  const shade = beam("awningRed", [awning.x[0], mid(awning.y), z[0] - awning.out / 2], [awning.x[1], mid(awning.y), z[0] - awning.out / 2], [awning.out, awning.thick]);
  const side = block("awningRed", [x[0] - awning.out, x[0]], [awning.y[1], awning.y[1] + awning.thick], z);
  if (LOW) return [...shell, lid, shade, side];
  const vents = rows.flatMap((y) => windows.flatMap((hole) => louverPieces(near, hole.map((s) => near.length - s).reverse(), y, { slat: "houseLouver", t: 0.06 })));
  const front = rows.flatMap((y) => [[1.2, 3], [5.2, 7]].map((hole) => faces[0].pane("glassHotelDark", hole, y, 0.02)));
  const door = faces[0].pane("cementDark", [2, 5], [0, 2.5], 0.02);
  return [...shell, lid, shade, side, ...vents, ...front, door, block("white", cooler.x, cooler.y, cooler.z), ...railPieces(LANE_CEMENT)];
}

function farHomePieces({ x, z, top, material }) {
  const home = { x, z };
  const front = facesOf(home)[0];
  const holes = [0.15, 0.42, 0.7].map((share) => [front.length * share, front.length * share + 1.5]);
  const levels = top > 6 ? [[0.3, 2.6], [4.4, 6]] : [[0.3, 2.6]];
  return [block(material, x, [0, top], z), ...(LOW ? [] : levels.flatMap((y) => holes.map((hole) => front.pane("glassHotelDark", hole, y, 0.02))))];
}

function bandedFace(face, top, holes) {
  const { floor, stripes, window, hood } = LANE_BANDS;
  const floors = Math.ceil(top / floor);
  const strips = Array.from({ length: floors }, (_, level) => stripes.map(([material, from, to]) => [material, (level + from) * floor, Math.min(top, (level + to) * floor)])).flat().filter(([, low, high]) => high > low);
  const walls = strips.map(([material, low, high]) => face.pane(material, [0, face.length], [low, high]));
  const levels = Array.from({ length: Math.floor(top / floor) - 1 }, (_, level) => level + 1).map((level) => window.map((share) => (level + share) * floor));
  const panes = levels.flatMap((y) => holes.flatMap((hole) => [face.pane("glassHotelCurtain", hole, y, 0.03), ...(LOW ? [] : [face.lid("bandPale", [hole[0] - 0.3, hole[1] + 0.3], y[1] + 0.05, [0, hood], 1), face.pane("bandPale", [mid(hole) - 0.08, mid(hole) + 0.08], y, 0.05)])]));
  return [...walls, ...panes];
}

function hospitalPieces({ x, z, top, sides }) {
  const [, , lane, near] = facesOf({ x, z });
  const others = facesOf({ x, z }).slice(0, 2).map((face) => face.pane("bandPink", [0, face.length], [0, top]));
  return [...bandedFace(lane, top, sides.lane), ...bandedFace(near, top, sides.near), ...others, platePiece("concrete", corners({ x, z }), top, 1)];
}

function finPieces({ xs, wide, y, out, z }) {
  return xs.map((at) => block("hospMaroon", [at, at + wide], y, [z, z + out]));
}

function cornerPieces({ kerb, size: [wide, high] }) {
  return kerb.slice(1).map(([a, b], index) => beam("pitCurb", [kerb[index][0], high / 2, kerb[index][1]], [a, high / 2, b], [wide, high]));
}

export function laneSidePieces() {
  return [
    ...housePieces(), ...yardPieces(), ...cementPieces(), ...LANE_FAR_HOMES.flatMap(farHomePieces),
    ...LANE_HOSPITAL.flatMap(hospitalPieces), ...finPieces(LANE_HOSPITAL_FINS), ...LANE_ANNEX.map(({ x, y, z, material }) => block(material, x, y, z)),
    ...cornerPieces(LANE_CORNER), ...laneSitePieces(),
  ];
}
