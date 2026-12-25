import { hash } from "../city/planMath.js";
import { beam, box, metricGrid } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { platePiece } from "./laneHomes.js";
import { CAMPUS, MAUVE, YARD } from "./seventhConfig.js";
import { around, block, facesOf, lifted, mid, ringOf, sashWindow, size } from "./seventhParts.js";

const LOW = QUALITY.id === "low";
const SALT = 733;
const PANES = ["glassHotelDark", "glassHotelCurtain", "glassHotelDark", "glassHotelSky"];
const glassAt = (seed) => PANES[Math.floor(hash(seed, SALT) * PANES.length)];
const levels = [0, ...CAMPUS.floors];

function windowOn(face, hole, y, seed) {
  return LOW ? [face.pane("glassHotelDark", hole, y, 0.03)] : sashWindow(face, hole, y, { glass: glassAt(seed), frame: "campusSash" });
}

function corridorBay(face, [from, to], index) {
  const { solid, window, door, inset } = CAMPUS.corridor;
  if (index < solid) return [];
  const [a, b] = [from + inset, to - inset];
  const split = a + (b - a) * 0.3;
  return levels.flatMap((level, floor) => [
    face.pane(floor === 0 ? "campusShade" : "campusSash", [a, split - 0.25], lifted(door, level), 0.03),
    ...windowOn(face, [split, b], lifted(window, level), index * 9 + floor),
  ]);
}

function frontBay(face, [from, to], index) {
  const { window, inset } = CAMPUS.front;
  return levels.flatMap((level, floor) => windowOn(face, [from + inset, to - inset], lifted(window, level), 90 + index * 9 + floor));
}

const between = (marks) => marks.slice(1).map((to, index) => [marks[index], to]);

function shellPieces() {
  const { x, z, top, columns } = CAMPUS;
  const [front, court, ...rest] = facesOf(CAMPUS);
  const walls = [front, court, ...rest].map((face) => face.pane("campusBrick", [0, face.length], [0, top]));
  const bays = between(columns.zs.map((at) => at - z[0])).flatMap((bay, index) => corridorBay(court, bay, index));
  const windows = between(columns.front.map((at) => at - x[0])).flatMap((bay, index) => frontBay(front, bay, index));
  return [...walls, ...bays, ...windows];
}

function columnPieces() {
  const { size: wide, front, x, zs } = CAMPUS.columns;
  const y = [0, CAMPUS.top];
  return [...zs.map((at) => block("campusWhite", around(x, wide), y, around(at, wide))), ...front.map((at) => block("campusWhite", around(at, wide), y, around(CAMPUS.z[0] - 0.12, wide)))];
}

function bandPieces(level) {
  const { x, z, band, front } = CAMPUS;
  const outer = x[1] + band.out;
  const y = lifted(band.y, level);
  const cope = [y[1], y[1] + band.cope];
  const run = [band.from, z[1]];
  const parts = [
    block("campusEave", [outer - band.thick, outer], y, run), block("campusCope", [outer - band.thick - 0.05, outer + 0.06], cope, run),
    block("campusCeil", [x[1], outer - band.thick], [level - 0.2, level], [band.from - band.thick, z[1]]), block("campusEave", [x[1], outer], y, [band.from - band.thick, band.from]),
    block("campusEave", x, lifted(front.band.y, level), [z[0] - 0.3, z[0]]), block("campusCope", x, [level + front.band.y[1], level + front.band.y[1] + 0.1], [z[0] - 0.36, z[0]]),
  ];
  const blocks = LOW ? [] : CAMPUS.columns.zs.slice(1).map((at) => block("campusCope", [outer, outer + 0.14], [cope[0] - 0.12, cope[1] + 0.08], around(at - 1.1, band.block)));
  return [...parts, ...blocks];
}

function eavePieces() {
  const { x, z, eave } = CAMPUS;
  const outline = (out) => ringOf({ x: [x[0] - 0.6, x[1] + out], z: [z[0] - out * 0.7, z[1] + 0.6] });
  const [low, high] = [outline(eave.out - 0.35), outline(eave.out)];
  const sides = low.flatMap((from, index) => {
    const next = (index + 1) % low.length;
    const centre = [mid(x), mid(z)];
    const facing = [mid([from[0], low[next][0]]) - centre[0], 0, mid([from[1], low[next][1]]) - centre[1]];
    const at = ([a, b], y) => [a, y, b];
    return [
      metricGrid("campusEave", [[at(from, eave.y[0]), at(low[next], eave.y[0])], [at(high[index], eave.y[1]), at(high[next], eave.y[1])]], facing),
      beam("campusRoof", at(high[index], eave.y[1]), at(high[next], eave.y[1]), [0.3, eave.lip]),
    ];
  });
  return [...sides, platePiece("campusCeil", low, eave.y[0], -1), platePiece("concrete", high, eave.y[1], 1)];
}

function mauvePieces() {
  const { high, seam, window, brick, tall } = MAUVE;
  const [front] = facesOf(MAUVE);
  const walls = facesOf(MAUVE).map((face) => face.pane("mauveWall", [0, face.length], [0, high]));
  const hole = window.x.map((at) => at - MAUVE.x[0]);
  const back = facesOf(tall).map((face) => face.pane("mauveTin", [0, face.length], [0, tall.high]));
  const roof = beam("flatRed", [tall.x[0] - tall.roof.out, mid(tall.roof.y), mid(tall.z)], [tall.x[1] + tall.roof.out, mid(tall.roof.y), mid(tall.z)], [size(tall.z) + tall.roof.out * 2, 0.14]);
  const base = [...walls, platePiece("concrete", ringOf(MAUVE), high, 1), ...back, roof];
  if (LOW) return base;
  const seams = [front.pane("mauveDark", [0, front.length], around(high - seam, 0.03), 0.01), ...[1.2, 2.4, 3.6, 4.8].map((s) => front.pane("mauveDark", around(s, 0.02), [0, high], 0.01))];
  const posts = [tall.x[0], mid(tall.x), tall.x[1]].map((at) => block("wireSteel", around(at, 0.09), [tall.high, tall.roof.y[1] - 0.3], around(tall.z[0] - 0.4, 0.09)));
  return [...base, ...seams, ...posts, ...sashWindow(front, hole, window.y, { glass: "glassHotelDark", frame: "campusSash", lights: 4 }), front.pane("campusSash", hole, [brick, window.y[0]], 0.02), front.pane("campusPost", [hole[0], front.length * 0.42], [0, brick], 0.02)];
}

function stainPieces([from, to], count, seed) {
  const [face] = facesOf({ x: [from, to], z: [YARD.u - YARD.thick / 2, YARD.u] });
  return Array.from({ length: count }, (_, index) => {
    const at = hash(index + seed, SALT + 1) * (to - from - 0.6);
    const wide = 0.03 + hash(index + seed, SALT + 2) * 0.17;
    const drop = 0.25 + hash(index + seed, SALT + 3) * 0.85;
    return face.pane("wallStain>wallPale", [at, at + wide], [YARD.high - drop, YARD.high], 0.006 + index * 0.0002);
  });
}

function coilPieces([from, to]) {
  const { radius, pitch, sides, thick } = YARD.wire;
  const count = Math.round(((to - from) / pitch) * sides);
  const at = (index) => { const turn = (index / sides) * Math.PI * 2; return [from + ((to - from) * index) / count, YARD.top + radius * 0.6 + Math.sin(turn) * radius, YARD.u + Math.cos(turn) * radius]; };
  return Array.from({ length: count }, (_, index) => beam("wireSteel", at(index), at(index + 1), [thick, thick]));
}

function railRun([ax, az], [bx, bz]) {
  const levelsAt = [YARD.high, YARD.top];
  const net = metricGrid("bars", levelsAt.map((y) => [[ax, y, az], [bx, y, bz]]), [0, 0, -1]);
  const rails = [YARD.high + 0.12, YARD.top - 0.14].map((y) => beam("gateTan", [ax, y, az], [bx, y, bz], [0.05, 0.05]));
  const count = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / YARD.postEvery));
  const posts = Array.from({ length: count + 1 }, (_, index) => index / count).map((share) => box("gateTan", [YARD.post, size(levelsAt), YARD.post], [ax + (bx - ax) * share, YARD.high, az + (bz - az) * share]));
  return [net, ...rails, ...posts];
}

function wallPieces() {
  const { u, thick, high, runs, turn, stains, door } = YARD;
  const walls = runs.map((run) => block("wallPale", run, [0, high], around(u, thick)));
  const [a, b] = turn;
  const corner = beam("wallPale", [a[0], high / 2, a[1]], [b[0], high / 2, b[1]], [thick, high]);
  const rails = [...railRun([runs[0][0], u], [runs[1][1], u]), ...railRun(a, b)];
  const base = [...walls, corner, ...rails, block("gateTan", door.x, door.y, around(u, 0.05))];
  if (LOW) return base;
  return [...base, ...runs.flatMap((run, index) => stainPieces(run, Math.round((stains * size(run)) / 17), index * 100)), ...coilPieces([runs[0][0], runs[1][1]])];
}

function gatePieces() {
  const { u, gate, pillars, pillar, grates, grateU } = YARD;
  const [[low, high], [from, to]] = [gate.y, gate.x];
  const net = metricGrid("bars", [low, high].map((y) => [[from, y, u], [to, y, u]]), [0, 0, -1]);
  const frame = [low, high].map((y) => beam("gateTan", [from, y, u], [to, y, u], [gate.frame, gate.frame]));
  const stiles = [from, mid(gate.x), to].map((at) => block("gateTan", around(at, gate.frame), gate.y, around(u, gate.frame)));
  const posts = pillars.flatMap((x) => [
    block("campusPost", x, [0, pillar.high], around(u, pillar.deep)),
    block("campusCope", [x[0] - pillar.cap[0], x[1] + pillar.cap[0]], [pillar.high, pillar.high + pillar.cap[1]], around(u, pillar.deep + pillar.cap[0] * 2)),
  ]);
  const drains = LOW ? [] : [...grates.map((x) => block("stopGrey", x, [0.03, 0.062], grateU)), block("gutterGrey", YARD.gutter.x, [0.03, 0.058], YARD.gutter.u)];
  return [net, ...frame, ...stiles, ...posts, ...drains];
}

export const seventhSchoolPieces = () => [...shellPieces(), ...columnPieces(), ...CAMPUS.floors.flatMap(bandPieces), ...eavePieces(), ...mauvePieces(), ...wallPieces(), ...gatePieces()];
