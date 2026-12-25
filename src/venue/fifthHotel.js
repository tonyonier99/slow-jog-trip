import { hash } from "../city/planMath.js";
import { QUALITY } from "../quality.js";
import { faceOn, platePiece } from "./laneHomes.js";
import { FIFTH_HOTEL as HOTEL } from "./fifthHotelConfig.js";
import { around, block, facesOf, lifted, mid, ringOf, size } from "./seventhParts.js";

const LOW = QUALITY.id === "low";
const SALT = 977;
const PANES = ["glassHotelDark", "glassHotelDark", "glassHotelBlue", "glassHotelDark", "glassHotelSky"];
const glassAt = (seed) => PANES[Math.floor(hash(seed, SALT) * PANES.length)];
const marks = ([from, to], every) => { const count = Math.max(1, Math.round((to - from) / every)); return Array.from({ length: count + 1 }, (_, index) => from + ((to - from) * index) / count); };
const share = ([from, to], [a, b]) => [from + (to - from) * a, from + (to - from) * b];
const baysOf = () => { const edges = marks([0, HOTEL.length], HOTEL.length / HOTEL.bays); return edges.slice(1).map((to, index) => [edges[index], to]); };

const slantOf = ([a, b], extra = 0) => faceOn([a, -HOTEL.far - extra], [b, -HOTEL.near - extra]);
const footOf = ([a, b], extra = 0) => [[a, 0], [a, -HOTEL.far - extra], [b, -HOTEL.near - extra], [b, 0]];

function roomPieces(bay, level, seed) {
  const { window, wood } = HOTEL;
  const wall = faceOn([bay[0], 0], [bay[1], 0]);
  const hole = share([0, wall.length], window.share);
  const y = lifted(window.y, level);
  const panes = [wall.pane(glassAt(seed), hole, y, 0.02)];
  if (LOW) return panes;
  const uprights = [hole[0], mid(hole), hole[1]].map((at) => wall.pane("fhFrame", around(at, window.frame), y, 0.05));
  return [...panes, ...uprights, wall.pane("fhFrame", hole, around(y[1], window.frame), 0.05), wall.pane("fhWood", share([0, wall.length], wood.share), lifted(wood.y, level), 0.05)];
}

function railPieces(bay, level) {
  const { panel, grille, near, far } = HOTEL;
  const [x, y] = [bay[1], lifted(grille.y, level)];
  const cheek = faceOn([x, -near], [x, -far]);
  const bars = marks([0.05, cheek.length - 0.05], grille.every).map((at) => cheek.pane("fhIron", around(at, grille.bar), y, 0));
  return [...bars, ...y.map((edge) => cheek.pane("fhIron", [0, cheek.length], around(edge, grille.bar), 0.005)), cheek.pane("fhWhite", [0, cheek.length], [level + panel[0], level + 0.08], 0.01)];
}

function slatPieces(bay, level) {
  const { slats, storey, panel, soffit } = HOTEL;
  if (bay[0] < slats.from) return [];
  return slats.at.map((at) => block("fhWhite", around(bay[0] + at, slats.wide), [level + panel[1] - 0.1, level + storey - soffit], [-HOTEL.far - slats.deep, -HOTEL.far]));
}

function balconyPieces(bay, level, seed) {
  const { panel, storey, soffit } = HOTEL;
  const face = slantOf(bay);
  const y = lifted(panel, level);
  const front = [face.pane("fhWhite", [0, face.length], y), ...roomPieces(bay, level, seed)];
  const foot = footOf(bay);
  const base = [...front, platePiece("fhSoffit", foot, y[0], -1)];
  if (LOW) return base;
  const inside = faceOn([bay[1], -HOTEL.near + 0.14], [bay[0], -HOTEL.far + 0.14]);
  return [...base, inside.pane("fhShade", [0, inside.length], y), face.lid("fhWhite", [0, face.length], y[1], [-0.14, 0], 1), platePiece("fhShade", foot, level, 1), ...railPieces(bay, level), ...slatPieces(bay, level), block("fhSoffit", bay, [level + storey - soffit, level + storey - 0.13], [-HOTEL.far, 0])];
}

const finPieces = (x) => [faceOn([x, 0], [x, -HOTEL.far]), faceOn([x, -HOTEL.far], [x, 0])].map((face) => face.pane("fhWhite", [0, face.length], [HOTEL.floors[0], HOTEL.roof.y[0]], 0.06)).concat(block("fhWhite", around(x, 0.12), [HOTEL.floors[0], HOTEL.roof.y[0]], [-HOTEL.far - 0.02, -HOTEL.far]));

function roofPieces(bay) {
  const { roof: { y, out } } = HOTEL;
  const face = slantOf(bay, out);
  const foot = footOf(bay, out);
  const cheek = faceOn([bay[1], -HOTEL.near - out], [bay[1], -HOTEL.far - out]);
  return [face.pane("fhTeal", [0, face.length], y), cheek.pane("fhWhite", [0, cheek.length], y), platePiece("fhSoffit", foot, y[0], -1), platePiece("fhShade", foot, y[1], 1)];
}

const onPodium = (bay) => bay[1] < HOTEL.podium.x[1];
function frontPieces() {
  const bays = baysOf();
  const rooms = bays.flatMap((bay, index) => HOTEL.floors.flatMap((level, floor) => (floor === 0 && onPodium(bay) ? roomPieces(bay, level, index * 7 + floor) : balconyPieces(bay, level, index * 7 + floor))));
  return [...rooms, ...bays.flatMap(roofPieces), ...(LOW ? [] : bays.flatMap((bay) => finPieces(bay[1])))];
}

function glazedRun(face, hole, y, every, frame) {
  const stops = marks(hole, LOW ? every * 3 : every);
  const panes = stops.slice(1).map((to, index) => face.pane(glassAt(index * 13 + Math.round(hole[0])), [stops[index], to], y, 0.01));
  if (LOW) return panes;
  return [...panes, ...stops.map((at) => face.pane(frame, around(at, HOTEL.ribbon.frame), y, 0.05)), ...[y[0], y[0] + size(y) * 0.68, y[1]].map((level) => face.pane(frame, hole, around(level, HOTEL.ribbon.frame), 0.05))];
}

function ribbonPieces() {
  const { ribbon, podium, length, ground } = HOTEL;
  const from = podium.x[1];
  const face = faceOn([from, ribbon.z], [length, ribbon.z]);
  const piers = marks([0, face.length], ribbon.pier).map((at) => block("fhWhite", around(from + at, ribbon.dark), [0, ribbon.y[1]], [ribbon.z - 0.06, ribbon.z + 0.3]));
  return [
    face.pane("fhWhite", [0, face.length], [ribbon.y[1], ribbon.white[1]]), face.pane("fhWhite", [0, face.length], [ribbon.white[0], ribbon.y[0]]),
    ...glazedRun(face, [0, face.length], ribbon.y, ribbon.every, "fhFrame"),
    faceOn([from, 2.4], [length, 2.4]).pane("fhDark", [0, face.length], [0, ground]), face.lid("fhDark", [0, face.length], ground, [-3.3, 0], -1), ...piers,
  ];
}

function podiumPieces() {
  const { x, z, top, cope, glass, pier } = HOTEL.podium;
  const faces = facesOf({ x, z });
  const front = faces[0];
  const hole = glass.x.map((at) => at - x[0]);
  const holes = [[0, front.length, [0, glass.y[0]]], [0, front.length, [glass.y[1], top]], [0, hole[0], glass.y], [hole[1], front.length, glass.y]];
  const deep = faceOn([x[0], z[0] + 0.25], [x[1], z[0] + 0.25]);
  const cut = [[pier.x[0], z[0] - 0.05], [pier.x[1], z[0] - 0.05]];
  const lean = faceOn(...cut);
  return [
    ...holes.map(([from, to, y]) => front.pane("fhWhite", [from, to], y)), ...glazedRun(deep, hole, glass.y, glass.every, "fhIron"), front.lid("fhWhite", hole, glass.y[0], [-0.25, 0], 1), front.lid("fhShade", hole, glass.y[1], [-0.25, 0], -1),
    faces[1].pane("fhWhite", [0, faces[1].length], [0, top]), faces[3].pane("fhWhite", [0, faces[3].length], [0, top]), block("fhWhite", [x[0] - 0.05, x[1] + 0.05], [top, top + cope], [z[0] - 0.05, z[0] + 0.25]),
    platePiece("fhShade", ringOf({ x, z }), top - 0.3, 1), lean.pane("fhWhite", [0, lean.length], [0, top])
  ];
}

function porchPieces() {
  const { x, z, y, soffit, inset, posts, beam } = HOTEL.porch;
  const under = [[x[0] + inset, x[1] - inset], [z[0] + inset, z[1]]];
  const legs = posts.x.flatMap((px) => posts.z.map((pz) => block("fhStone", around(px, posts.size), [0, y[0]], around(pz, posts.size))));
  const beams = posts.x.map((px) => block("fhSoffit", around(px, beam), [y[0] - soffit - 0.12, y[0]], under[1]));
  const door = faceOn([x[0], HOTEL.ribbon.z + 1.6], [x[1], HOTEL.ribbon.z + 1.6]);
  return [block("fhTeal", x, y, z), block("fhSoffit", under[0], [y[0] - soffit, y[0]], under[1]), ...legs, ...(LOW ? [] : [...beams, block("fhTealDeep", [x[0] + 1.6, x[1] - 1.6], [y[0] + 0.25, y[1] - 0.25], [z[0] - 0.05, z[0]])]), door.pane("fhDark", [0, door.length], [0, y[0]])];
}

function tankPieces() {
  const { x, z, y, every, bar } = HOTEL.tank;
  const faces = facesOf({ x, z });
  const skin = faces.map((face) => face.pane("fhLattice", [0, face.length], y));
  if (LOW) return skin;
  return [...skin, ...faces.slice(0, 2).flatMap((face) => [...marks([0, face.length], every).map((at) => face.pane("fhFrame", around(at, bar), y, 0.05)), ...marks(y, every).map((level) => face.pane("fhFrame", [0, face.length], around(level, bar), 0.06))])];
}

function seaPieces() {
  const { east, end, floors, roof, length, stair, storey } = HOTEL;
  const face = faceOn([length, 0], [length, east.z[1]]);
  const stops = marks([0, stair.z[0]], end.every);
  const cells = stops.slice(1).flatMap((to, index) => floors.flatMap((level) => {
    const hole = [stops[index] + end.side, to - end.side];
    const glass = face.pane(glassAt(index * 17 + Math.round(level)), hole, [level + end.rail, level + end.hole[1]], 0.02);
    return LOW ? [glass] : [glass, block("fhWhite", [length, length + end.deep], [level - 0.15, level + end.rail], [stops[index] + 0.1, to - 0.1]), block("fhWhite", [length, length + end.deep], [level, level + storey - 0.15], around(to, 0.16))];
  }));
  return [face.pane("fhWhite", [0, face.length], [2.2, roof.y[0]]), face.pane("fhWhite", [0, face.length], [0, 2.2]), block("fhTeal", [length, length + end.deep + 0.2], roof.y, [0, stair.z[0]]), ...cells, block("fhPink", stair.x, [0, stair.top], stair.z)];
}

function plainFace(from, to) {
  const { back2, floors, roof } = HOTEL;
  const face = faceOn(from, to);
  const stops = LOW ? [] : marks([0, face.length], back2.every).slice(1).map((at) => at - face.length / (Math.max(1, Math.round(face.length / back2.every)) * 2));
  return [face.pane("fhWhite", [0, face.length], [0, roof.y[0]]), face.pane("fhTeal", [0, face.length], roof.y, 0.1), ...stops.flatMap((at, index) => [3.2, ...floors].map((level) => face.pane(glassAt(index * 5 + Math.round(level)), around(at, back2.wide), lifted(back2.y, level), 0.02)))];
}

function shellPieces() {
  const { length, depth, east, back, roof, hut } = HOTEL;
  const loop = [[0, back.z[1]], [0, 0]];
  const rear = [[length, east.z[1]], [east.x[0], east.z[1]], [east.x[0], depth], [back.x[1], depth], [back.x[1], back.z[1]], [0, back.z[1]]];
  const cabin = facesOf(hut).map((face) => face.pane("fhWhite", [0, face.length], [roof.y[0], hut.top]));
  const front = faceOn([0, 0], [length, 0]);
  return [plainFace(...loop), ...rear.slice(1).map((to, index) => plainFace(rear[index], to))].flat().concat(cabin, platePiece("fhShade", ringOf(hut), hut.top, 1), front.pane("fhInner", [0, front.length], [2.2, roof.y[0]]), platePiece("concrete", [[0, 0], [length, 0], ...rear], roof.y[1] - 0.5, 1));
}

export const fifthHotelPieces = () => [...shellPieces(), ...frontPieces(), ...ribbonPieces(), ...podiumPieces(), ...porchPieces(), ...tankPieces(), ...seaPieces()];
