import { beam, box, frustum, piece, post } from "../city/landmarkParts.js";
import { metricShape } from "./courtSurface.js";
import { cornerPieces } from "./northCorner.js";
import { NORTH_KIT as K } from "./northSideConfig.js";
import { gateDress, hallDress, innoDress, yardDress } from "./xianCampus.js";
import { rowBody, rowDetails } from "./xianRow.js";
import { storeBody, storeDetails } from "./xianStore.js";
import { tinBody, tinDetails } from "./xianTin.js";

const pairsOf = (points) => points.slice(1).map((point, index) => [points[index], point]);
const none = Object.freeze([]);

export const kerbPieces = (points, { width, height, look } = K.kerb) =>
  pairsOf(points).map(([a, b]) => beam(look, [a[0], height / 2, a[1]], [b[0], height / 2, b[1]], [width, height]));

const flat = (ring, look, lift) => piece(look, metricShape(ring, lift, 1));

const gratePiece = ([x, z]) => box(K.grate.look, K.grate.size, [x, K.grate.lift, z]);

function hoardingPieces({ line, y: [low, high], thick, look }) {
  const middle = (low + high) / 2;
  return pairsOf(line).map(([a, b]) => beam(look, [a[0], middle, a[1]], [b[0], middle, b[1]], [thick, high - low]));
}

function tentPieces([x, z]) {
  const { half, eave, top, pole, valance, look, poleLook } = K.tent;
  const corners = [-1, 1].flatMap((side) => [-1, 1].map((end) => post(poleLook, pole, eave, [x + side * half, 0, z + end * half], 6)));
  return [frustum(look, [half * 2.1, half * 2.1], [0.1, 0.1], top - eave, [x, eave, z]), box(look, [half * 2.1, valance, half * 2.1], [x, eave - valance, z]), ...corners];
}

function conePieces([x, z]) {
  const { base, radius, tip, height, sides, look, band } = K.cone;
  const at = (level) => radius + ((tip - radius) * level) / height;
  return [box(look, base, [x, 0, z]), post(look, radius, height, [x, 0, z], sides, tip), post(band.look, at(band.from) + 0.008, band.height, [x, band.from, z], sides, at(band.from + band.height) + 0.008)];
}

export function warningBand([x, z], radius) {
  const { from, count, height, grow, looks } = K.warning;
  return Array.from({ length: count }, (_, index) => post(looks[index % looks.length], radius + grow, height, [x, from + index * height, z], K.lamp.sides));
}

function lampPieces({ at: [x, z] }) {
  const { height, base, top, sides, arm, head, look } = K.lamp;
  return [post(look, base, height, [x, 0, z], sides, top), beam(look, [x, height - 0.1, z], [x, height + 0.25, z - arm], [0.07, 0.07]), box(look, [head[2], head[1], head[0]], [x, height + 0.2, z - arm - head[0] / 2]), ...warningBand([x, z], base)];
}

function rackPieces([x, z]) {
  const { width, height, bend, tube, look } = K.rack;
  const half = width / 2;
  const path = [[-half, 0], [-half, height - bend], [-half + bend * 0.3, height - bend * 0.3], [-half + bend, height], [half - bend, height], [half - bend * 0.3, height - bend * 0.3], [half, height - bend], [half, 0]];
  return pairsOf(path).map(([a, b]) => beam(look, [x + a[0], a[1], z], [x + b[0], b[1], z], [tube, tube]));
}

function vaultPieces([x, z]) {
  const { size, look, stripes } = K.vault;
  const wide = size[0] / stripes;
  return [box(look, size, [x, 0, z]), ...Array.from({ length: stripes }, (_, index) => box(K.warning.looks[index % 2], [wide, size[1] * 0.7, 0.02], [x - size[0] / 2 + wide * (index + 0.5), 0.08, z - size[2] / 2 - 0.01]))];
}

function floodPole([x, z]) {
  const { height, base, top, sides, bar, levels, heads, size, look, lampLook } = K.flood;
  const lampAt = (level) => Array.from({ length: heads }, (_, index) => (index / (heads - 1) - 0.5) * bar).flatMap((shift) => [box(look, size, [x + shift, height + level, z]), box(lampLook, [size[0] - 0.08, size[1] - 0.08, 0.03], [x + shift, height + level + 0.04, z + size[2] / 2])]);
  return [post(look, base, height, [x, 0, z], sides, top), ...levels.flatMap((level) => [box(look, [bar, 0.08, 0.08], [x, height + level - 0.08, z]), ...lampAt(level)])];
}

function boothPieces({ x: [x0, x1], z: [z0, z1], top, base, window: [w0, w1], sash, frame, roof }) {
  const [width, depth, cx, cz] = [x1 - x0, z1 - z0, (x0 + x1) / 2, (z0 + z1) / 2];
  const glass = top - base - 0.15;
  const bars = Array.from({ length: Math.round((w1 - w0) / sash) + 1 }, (_, index) => box("northSteel", [frame, glass, 0.05], [w0 + index * sash, base, z0 - 0.02]));
  const side = Array.from({ length: Math.round(depth / sash) + 1 }, (_, index) => box("northSteel", [0.05, glass, frame], [x0 - 0.02, base, z0 + (index * depth) / Math.round(depth / sash)]));
  return [
    box("northConcrete", [width, top, depth], [cx, 0, cz]),
    box("northGlass", [w1 - w0, glass, 0.04], [(w0 + w1) / 2, base, z0]),
    box("northGlass", [0.04, glass, depth], [x0, base, cz]),
    ...bars,
    ...side,
    beam("northConcrete", [roof.x[0], roof.y[0], cz], [roof.x[1], roof.y[1], cz], [depth + roof.over * 2, roof.thick]),
  ];
}

function cabinPieces({ x: [x0, x1], z: [z0, z1], top, band: [low, high], roof, frame }) {
  const [width, depth, cx, cz] = [x1 - x0, z1 - z0, (x0 + x1) / 2, (z0 + z1) / 2];
  const count = Math.round(width / frame.every);
  const uprights = Array.from({ length: count + 1 }, (_, index) => x0 + (width * index) / count).flatMap((x) => frame.z.map((z) => box("northSteel", [frame.size, frame.y, frame.size], [x, 0, z - 0.15 * Math.sign(cz - z)])));
  return [
    box("northWhite", [width, top, depth], [cx, 0, cz]),
    box("northCabin", [width - 1.2, high - low, 0.03], [cx, low, z0 - 0.02]),
    box("northWhite", [width + 0.3, roof, depth + 0.3], [cx, top, cz]),
    ...uprights,
    ...frame.z.map((z) => box("northSteel", [width, frame.size, frame.size], [cx, frame.y, z])),
  ];
}

function chevronPieces([x, z], out) {
  const { size, lift, stroke, reach } = K.chevron;
  const y = lift + size[1] / 2;
  const tip = [x + reach, y, z - out - 0.05];
  const arm = (side) => beam("northBlack", tip, [x - reach, y + side * (size[1] / 2 - stroke), z - out - 0.05], [stroke * 1.6, 0.02]);
  return [box("northYellow", size, [x, lift, z - out]), arm(-1), arm(1)];
}

export const signPolePieces = ({ at: [x, z], height, radius = 0.07 }) => [...(height > 0 ? [post("northSteel", radius, height, [x, 0, z], K.lamp.sides)] : none), ...warningBand([x, z], radius)];

const polePieces = ({ at: [x, z], height, panel }) => [post("northSteel", 0.06, height, [x, 0, z], K.lamp.sides), box("northBlack", panel, [x, height, z])];

function mastPieces({ at: [x, z], height, reach: [out, rise], radius }) {
  const bend = Array.from({ length: 7 }, (_, index) => index / 6).map((share) => [x + out * (1 - Math.cos((share * Math.PI) / 2)), height + rise * Math.sin((share * Math.PI) / 2) * 0.5, z + share * 0.6]);
  return [
    post("northSteel", radius, height, [x, 0, z], K.lamp.sides, radius * 0.8), box("northSteel", [0.42, 0.06, 0.42], [x, 0.05, z]), ...warningBand([x, z], radius),
    ...bend.slice(1).map((to, index) => beam("northSteel", bend[index], to, [radius * 1.1, radius * 1.1])),
  ];
}

const boardPiece = ({ x: [x0, x1], y: [y0, y1], z: [z0, z1], look }) => box(look, [x1 - x0, y1 - y0, z1 - z0], [(x0 + x1) / 2, y0, (z0 + z1) / 2]);

const tagPiece = ({ at: [x, z], y, size, look }) => box(look, size, [x, y, z]);

function streetPieces(spec) {
  const each = (key, build) => (spec[key] ?? none).flatMap(build);
  return [
    ...each("walks", ({ ring, look }) => [flat(ring, look, K.walkLift)]),
    ...each("gutters", (ring) => [flat(ring, "northSlab", K.gutterLift)]),
    ...each("kerbs", (points) => kerbPieces(points)),
    ...each("grates", (spot) => [gratePiece(spot)]),
    ...each("tents", tentPieces),
    ...each("cones", conePieces),
    ...each("lamps", lampPieces),
    ...each("poles", polePieces),
    ...each("masts", mastPieces),
    ...each("racks", rackPieces),
    ...each("vaults", vaultPieces),
    ...each("floods", floodPole),
    ...each("tags", (tag) => [tagPiece(tag)]),
    ...(spec.hoarding ? hoardingPieces(spec.hoarding) : none),
    ...(spec.booth ? boothPieces(spec.booth) : none),
    ...(spec.board ? [boardPiece(spec.board)] : none),
    ...(spec.cabin ? cabinPieces(spec.cabin) : none),
    ...(spec.signPole ? [...signPolePieces(spec.signPole), ...chevronPieces(spec.signPole.at, spec.signPole.radius + 0.03)] : none),
  ];
}

const PARTS = Object.freeze({
  corner: cornerPieces,
  xianBody: (spec) => [...rowBody(), ...storeBody(), ...tinBody(), ...streetPieces(spec)],
  gateDress,
  hallDress,
  innoDress,
  yardDress,
  xianDetails: () => [...rowDetails(), ...storeDetails(), ...tinDetails()],
});

export const northSidePieces = (spec) => (PARTS[spec.part] ?? streetPieces)(spec);

export const northSidePoints = (spec) => (spec.part === "corner" ? spec.plaza.ring : spec.spots ?? spec.walks.flatMap(({ ring }) => ring));

