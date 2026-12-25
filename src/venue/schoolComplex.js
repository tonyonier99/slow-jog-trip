import { box, disc, post } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { faceBox, facesOf } from "./schoolFaces.js";
import { arcWall, slabPieces } from "./schoolBow.js";
import { COMPLEX_BLOCK as C, COMPLEX_DOOR as DOOR } from "./schoolComplexConfig.js";

const LITE = QUALITY.id === "low";
const middle = ([a, b]) => (a + b) / 2;
const block = (material, [x0, x1], [y0, y1], [z0, z1]) => box(material, [x1 - x0, y1 - y0, z1 - z0], [(x0 + x1) / 2, y0, (z0 + z1) / 2]);
const steps = (from, to, every) => Array.from({ length: Math.max(0, Math.floor((to - from) / every)) }, (_, index) => from + every * (index + 1));
const inwards = (face, by) => ({ ...face, at: face.at - face.sign * by });

const { length: L, depth: D, tower: T, recess: R } = C;
const FACES = facesOf(L, D);
const LONGS = [[0, T.long], [L - T.long, L]];
const WIDES = [[0, T.wide], [D - T.wide, D]];
const MID = [T.long, L - T.long];

function bandPieces(face, u, top) {
  const { grooves, bands, base } = C;
  const line = (material, y, height, proud) => faceBox(material, face, u, [y, y + height], [0, proud]);
  const dark = bands.dark.filter((y) => y < top).flatMap((y) => (LITE ? [y] : [y, y + bands.twin]).map((at) => line("cplxLine", at, bands.height, bands.proud)));
  const pale = LITE ? [] : bands.pale.filter((y) => y < top).map((y) => line("cplxPale", y, bands.height * 0.6, bands.proud));
  const low = LITE ? [] : steps(0, base - 0.1, grooves.every).map((y) => line("cplxLine", y, grooves.height, grooves.proud));
  return [...dark, ...pale, ...low];
}

function towerBlock(long, wide) {
  const { top, cap, capOut } = T;
  const outer = { x: long[0] === 0 ? FACES.south : FACES.north, z: wide[0] === 0 ? FACES.road : FACES.campus };
  const inner = long[0] === 0 ? { axis: "x", at: long[1], sign: 1 } : { axis: "x", at: long[0], sign: -1 };
  const reach = wide[0] === 0 ? [0, R.inset] : [D - R.inset, D];
  return [
    block("cplxBase", long, [0, C.base], wide),
    block("cplxTile", long, [C.base, top], wide),
    block("cplxCap", [long[0] - capOut, long[1] + capOut], [top, top + cap], [wide[0] - capOut, wide[1] + capOut]),
    ...bandPieces(outer.x, wide, top),
    ...bandPieces(outer.z, long, top),
    ...bandPieces(inner, reach, top),
  ];
}

function glazing(face, [u0, u1], [low, high], { grille = false } = {}) {
  const { frame, bar, every, proud } = C.window;
  const cols = Math.max(1, Math.round((u1 - u0) / every));
  const at = Array.from({ length: cols - 1 }, (_, index) => u0 + ((u1 - u0) * (index + 1)) / cols);
  const line = (across, up) => faceBox("cplxSash", face, across, up, [0, proud[2]]);
  const bars = grille ? steps(u0, u1, 0.24) : [];
  return [
    faceBox("cplxSash", face, [u0, u1], [low, high], [0, proud[0]]),
    faceBox("cplxGlass", face, [u0 + frame, u1 - frame], [low + frame, high - frame], [0, proud[1]]),
    ...(LITE ? [] : [...at.map((u) => line([u - bar / 2, u + bar / 2], [low, high])), line([u0, u1], [low + (high - low) * 0.66, low + (high - low) * 0.66 + bar])]),
    ...(LITE ? [] : bars.map((u) => faceBox("cplxSash", face, [u - 0.012, u + 0.012], [low, high], [R.skin - 0.08, R.skin - 0.05]))),
  ];
}

function coolerPieces(face, u, low) {
  const { size: [w, h, d], fan } = C.cooler;
  const off = face.at + face.sign * (R.skin + d + 0.01);
  return [faceBox("frameWhite", face, [u - w / 2, u + w / 2], [low, low + h], [R.skin * 0.4, R.skin + d]), ...(LITE ? [] : [disc("libJoint", fan, 0.03, [u - 0.08, low + h / 2, off], 14)])];
}

function skinPieces(material, face, u, [y0, y1], rows) {
  const edges = [y0, ...rows.flatMap(({ y }) => y), y1];
  const strips = Array.from({ length: edges.length / 2 }, (_, index) => [edges[index * 2], edges[index * 2 + 1]]);
  const solids = ({ holes }) => { const cuts = [u[0], ...holes.flat(), u[1]]; return Array.from({ length: cuts.length / 2 }, (_, index) => [cuts[index * 2], cuts[index * 2 + 1]]).filter(([a, b]) => b - a > 0.02); };
  return [
    ...strips.map((y) => faceBox(material, face, u, y, [0, R.skin])),
    ...rows.flatMap((row) => solids(row).map((across) => faceBox(material, face, across, row.y, [0, R.skin]))),
    ...rows.flatMap((row) => row.holes.flatMap((hole) => glazing(face, hole, row.y, row))),
    ...rows.flatMap((row) => (row.coolers ?? []).flatMap((at) => coolerPieces(face, at, row.y[0] + 0.02))),
  ];
}

function sidePieces(outer, { base, upper }) {
  const face = inwards(outer, R.inset + R.skin);
  const front = inwards(outer, R.inset);
  const { grooves, bands } = C;
  const free = (y) => ![...base, ...upper].some((row) => y > row.y[0] - 0.08 && y < row.y[1] + 0.02);
  const lines = LITE ? [] : steps(0, C.base - 0.1, grooves.every).filter(free).map((y) => faceBox("cplxLine", front, MID, [y, y + grooves.height], [0, grooves.proud]));
  return [
    ...skinPieces("cplxBase", face, MID, [0, C.base], base),
    ...skinPieces("cplxTile", face, MID, [C.base, C.jetty.low], upper),
    ...lines,
    faceBox("cplxLine", front, MID, [C.base, C.base + bands.height], [0, bands.proud]),
    ...jettyPieces(front),
    ...bowBand(front),
  ];
}

function jettyPieces(front) {
  const { low, out, slots } = C.jetty;
  const face = inwards(front, -out);
  return [
    faceBox("cplxTile", front, MID, [low, C.body], [-R.skin, out]),
    faceBox("cplxCap", front, MID, [C.body, C.body + 0.16], [-R.skin, out + 0.06]),
    ...slots.flatMap(({ u, y }) => glazing(face, u, y)),
  ];
}

function bowBand(front) {
  const { span, base, bulge, sill, head, cap, posts, post: thick, ribs, rib } = C.bow;
  const near = C.jetty.out;
  const frame = { from: [0, front.at], dir: [1, 0], out: [0, front.sign] };
  const curve = { back: near, base: near + base, bulge };
  const glass = { ...curve, base: near + base - 0.18 };
  const ribAt = Array.from({ length: ribs }, (_, index) => span[0] + ((span[1] - span[0]) * (index + 0.5)) / ribs);
  const reach = (u) => { const t = (u - span[0]) / (span[1] - span[0]); return near + base + bulge * 4 * t * (1 - t); };
  const mullions = Array.from({ length: posts - 1 }, (_, index) => span[0] + ((span[1] - span[0]) * (index + 1)) / posts);
  return [
    ...slabPieces("cplxTile", frame, span, curve, [C.jetty.low, sill - C.jetty.low]),
    ...slabPieces("cplxTile", frame, span, curve, [head, C.body - head]),
    ...slabPieces("cplxCap", frame, span, { ...curve, base: curve.base + 0.06 }, [C.body, cap]),
    arcWall("cplxGlass", frame, span, glass, [sill, head]),
    ...span.map((u, index) => faceBox("cplxGlass", front, index === 0 ? [u + 0.1, u + 0.14] : [u - 0.14, u - 0.1], [sill, head], [near, near + base - 0.18])),
    ...(LITE ? [] : mullions.map((u) => faceBox("cplxSash", front, [u - thick / 2, u + thick / 2], [sill, head], [reach(u) - 0.24, reach(u) - 0.12]))),
    ...(LITE ? [] : ribAt.map((u) => faceBox("cplxPale", front, [u - rib[0] / 2, u + rib[0] / 2], [C.jetty.low - rib[1], C.jetty.low], [0, reach(u) - 0.25]))),
  ];
}

function tubePieces(outer) {
  const { at, radius, out, top, every, ring, cap, base } = C.tubes;
  const z = outer.at + outer.sign * out;
  return at.flatMap((x) => [
    post("glassGreen", radius, top, [x, 0, z], 14),
    ...(LITE ? [] : steps(0, top - 0.3, every).map((y) => post("cplxSash", radius + 0.015, ring, [x, y, z], 14))),
    post("cplxCap", cap[0], cap[1], [x, top, z], 14),
    post("cplxCap", base[0], base[1], [x, 0, z], 14),
  ]);
}

function stairGlass(face, u) {
  const { y, every, slab, hood } = C.stairs;
  const levels = steps(y[0], y[1] - 0.4, every);
  return [
    faceBox("cplxGlass", face, u, y, [0, 0.06]),
    ...levels.map((at) => faceBox("cplxPale", face, u, [at, at + slab * 0.3], [0, 0.08])),
    ...[u[0], u[1]].map((at) => faceBox("cplxSash", face, [at - 0.05, at + 0.05], y, [0, 0.12])),
    faceBox("cplxSash", face, [u[0] - 0.1, u[1] + 0.1], [y[1], y[1] + hood[0]], [0, hood[1]]),
  ];
}

function endPieces(outer) {
  const face = inwards(outer, R.end);
  const across = [T.wide, D - T.wide];
  const { slits, width, rows } = C.ends;
  return [
    ...bandPieces(face, across, C.crown.top).filter(Boolean),
    ...slits.flatMap((z) => rows.flatMap((y) => glazing(face, [z - width / 2, z + width / 2], y))),
  ];
}

function arcadeCounter() {
  const { z, back, high, counter, boards, board, posts, post: thick } = C.arcade;
  const face = { axis: "x", at: back, sign: -1 };
  return [
    faceBox("hallShade", face, z, [0, high], [0, 0.03]),
    ...boards.map((u, index) => faceBox(["cplxPale", "glassBlue", "hallCream"][index % 3], face, u, board, [0.03, 0.08])),
    block("cplxCap", [back - counter.deep - 0.6, back - 0.6], [0, counter.high], counter.z),
    ...posts.map((at) => block("cplxTile", [R.end, R.end + thick], [0, high], [at - thick / 2, at + thick / 2])),
  ];
}

function bodyPieces() {
  const { crown, arcade } = C;
  const x = [R.end, L - R.end];
  const z = [R.inset + R.skin, D - R.inset - R.skin];
  const top = [crown.inset, D - crown.inset];
  return [
    block("cplxTile", x, [arcade.high, C.body], z),
    block("cplxBase", [arcade.back, x[1]], [0, arcade.high], z),
    block("cplxBase", [x[0], arcade.back], [0, arcade.high], [z[0], arcade.z[0]]),
    block("cplxBase", [x[0], arcade.back], [0, arcade.high], [arcade.z[1], z[1]]),
    faceBox("cplxBase", { axis: "x", at: x[0], sign: -1 }, [T.wide, D - T.wide], [arcade.high, C.base], [0, 0.03]),
    block("cplxTile", x, [C.body, crown.top], top),
    block("cplxCap", [x[0] - 0.1, x[1] + 0.1], [crown.top, crown.top + crown.cap], [top[0] - 0.1, top[1] + 0.1]),
    ...[{ axis: "z", at: top[0], sign: -1 }, { axis: "z", at: top[1], sign: 1 }].flatMap((face) => crown.squares.at.map((u) => faceBox("cplxGlass", face, [u - crown.squares.size / 2, u + crown.squares.size / 2], [crown.squares.low, crown.squares.low + crown.squares.size], [0, 0.04]))),
  ];
}

function doorPieces() {
  const face = inwards(FACES.road, R.inset);
  const { u, high, leaves, rail, steps: stair } = DOOR;
  const wide = (u[1] - u[0]) / leaves;
  const treads = Array.from({ length: stair.count }, (_, index) => faceBox("cplxCap", face, stair.u, [stair.rise * (stair.count - index - 1), stair.rise * (stair.count - index)], [0, stair.out - R.inset + stair.tread * index + 1.2]));
  const floor = stair.rise * stair.count;
  return [
    faceBox("cplxGlass", face, u, [floor, floor + high], [0, 0.05]),
    ...Array.from({ length: leaves + 1 }, (_, index) => u[0] + wide * index).map((at) => faceBox("arcBeige", face, [at - rail, at + rail], [floor, floor + high], [0, 0.1])),
    ...[0.05, 1, 2.3, high - 0.1].map((y) => faceBox("arcBeige", face, u, [floor + y, floor + y + 0.12], [0, 0.1])),
    ...treads,
  ];
}

export function complexPieces() {
  return [
    ...bodyPieces(),
    ...LONGS.flatMap((long) => WIDES.flatMap((wide) => towerBlock(long, wide))),
    ...sidePieces(FACES.road, C.gate),
    ...sidePieces(FACES.campus, C.lawn),
    ...endPieces(FACES.south).filter(Boolean),
    ...endPieces(FACES.north),
    ...arcadeCounter(),
    ...[FACES.road, FACES.campus].flatMap(tubePieces),
    ...stairGlass(FACES.south, C.stairs.z),
    ...stairGlass(FACES.north, [D - C.stairs.z[1], D - C.stairs.z[0]]),
    ...doorPieces(),
  ];
}
