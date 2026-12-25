import { hash } from "../city/planMath.js";
import { beam, box, metricGrid } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { platePiece } from "./laneHomes.js";
import { FLATS, SHED, VERGE } from "./seventhConfig.js";
import { around, block, facesOf, lifted, mid, ringOf, sashWindow, size } from "./seventhParts.js";

const LOW = QUALITY.id === "low";
const SALT = 811;
const PANES = ["glassHotelDark", "flatGlass", "glassHotelCurtain", "glassHotelDark"];
const glassAt = (seed) => PANES[Math.floor(hash(seed, SALT) * PANES.length)];

function balconyPieces([z0, z1, out], bayIndex) {
  const { x, floors, top, bay } = FLATS;
  const [, court] = facesOf(FLATS);
  const edge = x[1] + out;
  const rails = [...floors, top].flatMap((level) => {
    const y = lifted(bay.rail, level);
    const body = [block("flatBeige", [x[1] - 0.1, edge], y, [z0, z1])];
    return level === top ? body : [...body, block("campusCope", [edge - 0.2, edge + 0.04], [y[1], y[1] + bay.cap], [z0, z1])];
  });
  const hole = [z0 + bay.inset - FLATS.z[0], z1 - bay.inset - FLATS.z[0]];
  const panes = floors.flatMap((level, floor) => {
    const y = lifted([bay.rail[1] + 0.1, bay.glass[1]], level);
    return LOW ? [court.pane("glassHotelDark", hole, y, 0.03)] : sashWindow(court, hole, y, { glass: glassAt(bayIndex * 7 + floor), frame: "flatFrame", lights: size([z0, z1]) > 5 ? 5 : 3 });
  });
  return [...rails, ...panes, block("flatDark", [x[1], x[1] + 0.04], [0, floors[0] - 0.4], [z0 + 0.3, z1 - 0.3])];
}

function finPieces([z0, z1, out]) {
  const { x, floors, bay } = FLATS;
  if (LOW) return [];
  return floors.flatMap((level) => [z0, z1].map((z) => block("flatDeep", [x[1], x[1] + out * 0.45], [level + bay.rail[1], level + 3], around(z, 0.12))));
}

function towerPieces([z0, z1]) {
  const { x, tower, floors } = FLATS;
  const edge = x[1] + tower.out;
  const body = block("flatRed", [x[1] - 3, edge], [0, tower.top], [z0, z1]);
  const fins = [z0, z1].map((z) => block("flatDeep", [x[1] - 3.2, edge + tower.grow], [floors[2] + 1.4, tower.finTop], around(z, tower.fin)));
  const steps = block("flatRed", [edge, edge + tower.grow], [floors[2] + 2.6, tower.top + 0.5], [z0 + 0.5, z1 - 0.5]);
  const slits = floors.map((level) => block("flatDark", [edge, edge + 0.03], lifted(tower.window, level - 1.6), around(mid([z0, z1]), 1.1)));
  return [body, ...fins, steps, ...slits, block("flatDeep", [edge, edge + 0.04], [0, 2.7], around(mid([z0, z1]), 2.2))];
}

function streetPieces() {
  const { x, z, floors, top, parapet, side } = FLATS;
  const face = facesOf(FLATS)[2];
  const place = (at) => face.length - at;
  const levels = [...floors, 0.9];
  const courses = [...floors, top].map((level) => face.pane("flatBeige", [0, face.length], around(level, side.course), 0.03));
  const windows = levels.flatMap((level, floor) => side.windows.flatMap((at, index) => sashWindow(face, around(place(at), side.wide).sort((a, b) => a - b), lifted(side.y, level), { glass: glassAt(floor * 11 + index), frame: "flatFrame", lights: 2 })));
  const [wide, high, deep] = side.cooler;
  const coolers = floors.map((level) => [block("coolerWhite", around(x[1] - 0.55, wide * 0.8), [level + 1.7, level + 1.7 + high], [z[1], z[1] + deep]), block("flatBeige", around(x[1] - 0.55, wide), [level + 1.55, level + 1.65], [z[1], z[1] + deep + 0.15])]).flat();
  return [...courses, ...(LOW ? [] : [...windows, ...coolers]), block("flatRed", x, [top, parapet], [z[1] - 0.2, z[1]])];
}

function wingPieces() {
  const { wing, pilaster, floors, wall, gate, shade } = FLATS;
  const faces = facesOf(wing);
  const front = faces[2];
  const levels = [0, ...floors];
  const windows = LOW ? [] : levels.flatMap((level, floor) => [2.2, 6.2, 10].flatMap((at, index) => sashWindow(front, [at, at + 1.3], lifted([0.9, 2.3], level), { glass: glassAt(200 + floor * 5 + index), frame: "flatFrame", lights: 2 })));
  const body = [...faces.map((face) => face.pane("flatRed", [0, face.length], [0, wing.top])), platePiece("concrete", ringOf(wing), wing.top, 1), ...windows, ...floors.map((level) => front.pane("flatBeige", [0, front.length], around(level, 0.3), 0.03))];
  const posts = gate.x.map((at) => block("flatRed", around(at, gate.post), [0, gate.high + 0.2], around(gate.z, gate.post)));
  const yard = [block("wallPale", around(wall.x, wall.thick), [0, wall.high], wall.z), block("gateBrown", gate.x, [0.1, gate.high], around(gate.z, 0.06)), ...posts, block("wallPale", [gate.x[1], wall.x], [0, wall.high], around(gate.z - 1.5, wall.thick)), block("wallPale", [-54, gate.x[0]], [0, wall.high], around(gate.z, wall.thick))];
  return [...body, block("lampGrey", pilaster.x, [0, pilaster.top], [FLATS.z[1] - 6, FLATS.z[1] + 0.3]), ...yard, block("shedEave", shade.x, [shade.y, shade.y + 0.1], [FLATS.z[1], FLATS.z[1] + shade.out])];
}

function flatPieces() {
  const { x, z, parapet, bays, tower, hut } = FLATS;
  const shell = facesOf(FLATS).map((face) => face.pane("flatRed", [0, face.length], [0, parapet]));
  const cabin = block("flatBeige", hut.x, [parapet - 0.5, parapet + hut.high], [tower.zs[0][0], tower.zs[0][1] + 2]);
  return [...shell, platePiece("concrete", ringOf({ x, z }), parapet - 0.4, 1), cabin, ...bays.flatMap(balconyPieces), ...bays.flatMap(finPieces), ...tower.zs.flatMap(towerPieces), ...streetPieces(), ...wingPieces()];
}

const slatTone = (y) => (Math.round(y / SHED.shutter.slat) % 5 === 0 ? "shedBlueDark" : "shedBlue");
function shutterPieces() {
  const { x, z, shutter, lift } = SHED;
  const front = facesOf(SHED)[2];
  const hole = shutter.x.map((at) => x[1] - at).reverse();
  const flat = front.pane("shedBlue", hole, shutter.y, 0.03);
  if (LOW) return [flat];
  const count = Math.round(size(shutter.y) / shutter.slat);
  const slats = Array.from({ length: count }, (_, index) => shutter.y[0] + index * shutter.slat).map((y) => front.slope(slatTone(y), hole, [y, y + shutter.slat], [0.07, 0.04]));
  const frame = shutter.x.map((at) => block("shedBlueDark", around(at, 0.1), [lift, shutter.y[1] + 0.2], [z[1], z[1] + 0.1]));
  return [...slats, ...frame, block("shedBlueDark", shutter.x, [shutter.y[1], shutter.y[1] + 0.3], [z[1], z[1] + 0.16])];
}

function loftPieces() {
  const { loft } = SHED;
  const faces = facesOf(loft);
  const [z0, z1] = loft.z;
  const ridge = loft.high + loft.roof;
  const slopes = [z0 - 0.6, z1 + 0.6].map((z) => beam("shedRoof", [mid(loft.x), loft.high - 0.05, z], [mid(loft.x), ridge, mid(loft.z)], [size(loft.x) + 1, 0.1]));
  const lights = LOW ? [] : [...sashWindow(faces[2], [0.6, 6.8], loft.window, { glass: "glassHotelDark", frame: "campusSash", lights: 6 })];
  return [...faces.map((face) => face.pane("shedWall", [0, face.length], [0, loft.high])), ...slopes, ...lights];
}

function shedPieces() {
  const { x, z, high, roof, tin, wall, porch } = SHED;
  const faces = facesOf(SHED);
  const top = [high, high + roof.thick];
  const walls = faces.map((face) => face.pane("shedWall", [0, face.length], [0, high]));
  const lid = block("shedEave", [x[0] - roof.out, x[1] + roof.out], top, [z[0], z[1] + roof.out]);
  const lean = metricGrid("shedTin", [[[tin.x[0], tin.y[0], tin.z[0]], [tin.x[0], tin.y[0], tin.z[1]]], [[tin.x[1], tin.y[1], tin.z[0]], [tin.x[1], tin.y[1], tin.z[1]]]], [-0.3, 1, 0]);
  const side = block("shedRust", [tin.x[0], tin.x[0] + 0.06], [0, tin.y[0]], tin.z);
  const cement = block("wallPale", wall.x, [0, wall.high], around(wall.z, wall.thick));
  const cope = block("wallCap", wall.x, [wall.high, wall.high + 0.06], around(wall.z, wall.thick + 0.08));
  const shade = beam("shedEave", [mid(porch.x), porch.y[1], porch.z[0]], [mid(porch.x), porch.y[0], porch.z[1]], [size(porch.x), 0.1]);
  const posts = LOW ? [] : [porch.x[0] + 0.4, mid(porch.x), porch.x[1] - 0.3].map((at) => block("wireSteel", around(at, 0.08), [0, porch.y[0]], around(porch.z[1] + 0.1, 0.08)));
  return [...walls, lid, lean, side, cement, cope, shade, ...posts, ...shutterPieces(), ...loftPieces()];
}

function vergePieces() {
  const { wall, boards } = VERGE;
  const old = block("vineWall", wall.x, [0, wall.high], around(wall.z, wall.thick));
  const count = Math.round(size(boards.x) / boards.wide);
  const sheets = LOW ? [block("boardGreen", boards.x, [0, boards.high], around(boards.z, 0.05))] : Array.from({ length: count }, (_, index) => boards.x[0] + boards.wide * (index + 0.5)).map((at, index) => box(index % 4 === 0 ? "boardWhite2" : "boardGreen", [boards.wide * 0.94, boards.high, index % 2 ? 0.05 : 0.1], [at, 0, boards.z]));
  return [old, ...sheets];
}

export const seventhHomePieces = () => [...flatPieces(), ...shedPieces(), ...vergePieces()];
