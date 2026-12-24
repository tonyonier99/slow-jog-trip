import * as THREE from "three";
import { beam, box, disc, lathe, piece, post, posed } from "../city/landmarkParts.js";
import { FINE, onWall, sign, solid } from "./cornerKit.js";
import { metricShape } from "./courtSurface.js";
import { loft, sheet } from "./westParts.js";
import { SOUTH_BED, WEST_CABINETS, WEST_CLASSIC_LAMP, WEST_LOOP, WEST_POLES, WEST_SIGNAL, WHITE_FRAME } from "./westStreetConfig.js";

const FACING_WEST = -Math.PI / 2;
const mid = ([low, high]) => (low + high) / 2;
const wide = ([low, high]) => high - low;
const westDisc = (look, radius, thick, [x, y, z], sides = 20) => posed(disc(look, radius, thick, [0, 0, 0], sides), { yaw: FACING_WEST, at: [x, y, z] });

function headPieces() {
  const { at: [x, y, z], size, lens, hood, looks } = WEST_SIGNAL.head;
  const face = x - size[0] / 2;
  const eyes = [-1, 0, 1].flatMap((side) => {
    const spot = z + side * lens.step;
    return [westDisc(looks.off, lens.radius, lens.deep, [face - 0.01, y + size[1] / 2, spot]), box(looks.hood, hood, [face - hood[0] / 2, y + size[1] / 2 + lens.radius, spot])];
  });
  return [box(looks.body, size, [x, y, z]), ...eyes];
}

export function westLenses() {
  const { at: [x, y, z], size, lens } = WEST_SIGNAL.head;
  return [-1, 0, 1].map((side, index) => ({ at: [x - size[0] / 2 - 0.01 - lens.deep / 2, y + size[1] / 2, z + side * lens.step], normal: [-1, 0], index, radius: lens.radius }));
}

function roundSign([x, y, z], radius, inner, [rim, face, mark]) {
  return [
    westDisc(rim, radius, 0.04, [x, y, z]),
    westDisc(face, inner, 0.05, [x - 0.005, y, z]),
    beam(rim, [x - 0.035, y - inner * 0.75, z - inner * 0.75], [x - 0.035, y + inner * 0.75, z + inner * 0.75], [0.02, 0.07]),
    box(mark, [0.02, inner * 0.8, 0.07], [x - 0.03, y - inner * 0.4, z]),
  ];
}

export function westSignalPieces() {
  const { post: stand, arm, armWide, board, walker, banned } = WEST_SIGNAL;
  const [x, z] = stand.at;
  return [
    post(stand.look, stand.radius, stand.high, [x, 0, z], stand.sides, stand.radius * 0.8),
    ...arm.slice(1).map((to, index) => beam(stand.look, arm[index], to, [armWide, armWide])),
    box(board.look, board.size, board.at),
    box(walker.look, walker.size, walker.at),
    ...headPieces(),
    ...roundSign(banned.at, banned.radius, banned.inner, banned.looks),
  ];
}

function cabinetPieces({ at: [x, z], size: [w, h, d], yaw }) {
  const { look, top, cap, seam } = WEST_CABINETS;
  const parts = [
    box(look, [w, h - cap, d], [0, 0, 0]),
    box(top, [w + cap, cap, d + cap], [0, h - cap, 0]),
    ...[-1, 1].map((side) => box(seam.look, [seam.wide, h * 0.8, 0.01], [0, h * 0.08, (side * (d + 0.006)) / 2])),
  ];
  return parts.map((item) => posed(item, { yaw, at: [x, 0, z] }));
}

export const westCabinetPieces = () => WEST_CABINETS.units.flatMap(cabinetPieces);

function lampAt([x, z]) {
  const { look, shaft, glass, hat, bands, sides } = WEST_CLASSIC_LAMP;
  const at = [x, 0, z];
  const rings = Array.from({ length: glass.rings }, (_, index) => post(look, glass.wide, 0.012, [x, glass.y + (glass.high * (index + 0.5)) / glass.rings, z], sides));
  return [
    lathe(look, shaft, at, sides),
    post(glass.look, glass.radius, glass.high, [x, glass.y, z], sides),
    lathe(look, hat, at, sides * 2),
    ...(FINE ? [...rings, ...bands.map((y) => post("cornerSteel", 0.066, 0.03, [x, y, z], sides))] : []),
  ];
}

export const westLampPieces = () => WEST_CLASSIC_LAMP.spots.flatMap(lampAt);

function roundedFrame({ long, high, bar, deep, round, look }) {
  const outline = (inset, Kind) => {
    const [a, b, c, d, r] = [inset, inset, long - inset, high - inset, round - inset * 0.6];
    const ring = new Kind();
    ring.moveTo(a + r, b).lineTo(c - r, b).quadraticCurveTo(c, b, c, b + r).lineTo(c, d - r).quadraticCurveTo(c, d, c - r, d).lineTo(a + r, d).quadraticCurveTo(a, d, a, d - r).lineTo(a, b + r).quadraticCurveTo(a, b, a + r, b);
    return ring;
  };
  const shape = outline(0, THREE.Shape);
  shape.holes = [outline(bar, THREE.Path)];
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: deep, bevelEnabled: false, curveSegments: 6 }).translate(0, 0.06, -deep / 2);
  geometry.setIndex(Array.from({ length: geometry.getAttribute("position").count }, (_, index) => index));
  return piece(look, geometry);
}

export function westLoopPieces() {
  const { from, to, panel, foot, look } = WEST_LOOP;
  const long = Math.hypot(to[0] - from[0], to[1] - from[1]);
  return onWall([
    roundedFrame({ ...WEST_LOOP, long }),
    solid(look, panel.s, panel.y, [panel.t[0], panel.t[1] - 0.012]),
    sign("loop", panel.s, panel.y, panel.t[1]),
    solid(look, foot.s, foot.y, [foot.t[0] - 0.1, foot.t[1] - 0.012]),
    sign("loopFoot", foot.s, foot.y, foot.t[1]),
  ], from, to);
}

function boxFront({ front, band, door }, from, { wide: size, high }) {
  const face = (look, z, y, deep) => box(look, [deep, wide(y), wide(z)], [front - deep / 2 + 0.002, y[0], mid(z)]);
  const at = (share) => band + (high - band) * share;
  const { slats, inset, seamOver, plate, handle, look } = door;
  const seams = [[from + inset / 2, 0.012], [from + size - inset / 2, 0.012], ...(size > seamOver ? [[from + size / 2, 0.014]] : [])];
  return [
    ...slats.map((share) => face(look, [from + inset * 1.5, from + size - inset * 1.5], [at(share), at(share) + 0.018], 0.012)),
    ...seams.map(([z, thick]) => face(look, [z, z + thick], [band + 0.03, at(0.92)], 0.008)),
    face(plate.look, [from + inset * 1.6, from + inset * 1.6 + plate.size[0]], [at(plate.y), at(plate.y) + plate.size[1]], 0.014),
    face(handle.look, [from + size / 2 + 0.05, from + size / 2 + 0.05 + handle.size[0]], [at(handle.y), at(handle.y) + handle.size[1]], 0.05),
  ];
}

function bedBoxPieces() {
  const { boxes } = SOUTH_BED;
  const { front, deep, from, gap, band, units, looks, slope, bandLook, stripe } = boxes;
  const starts = units.reduce((done, { wide: size }) => [...done, done.at(-1) + size + gap], [from]);
  const whole = [from - 0.05, starts.at(-1)];
  const cases = units.map(({ wide: size, high }, index) => {
    const outline = [[front, band], [front + deep, band], [front + deep, high], [front, high - slope]];
    const place = (z) => ([x, y]) => [x, y, z];
    return loft(looks[index], outline, place(starts[index]), place(starts[index] + size));
  });
  const count = Math.floor(wide(whole) / stripe.every);
  const stripes = Array.from({ length: count }, (_, index) => whole[0] + index * stripe.every).map((z) => sheet(stripe.look, [[z, 0], [z + stripe.wide, 0], [z + stripe.wide + stripe.lean, band], [z + stripe.lean, band]], ([s, y]) => [front - 0.045, y, s], [-1, 0, 0]));
  const fronts = FINE ? units.flatMap((unit, index) => boxFront(boxes, starts[index], unit)) : [];
  return [...cases, ...fronts, box(bandLook, [deep + 0.04, band, wide(whole)], [front + deep / 2 - 0.02, 0, mid(whole)]), ...stripes];
}

function polePieces({ at: [x, z], radius, high, look }) {
  return [post(look, radius, high, [x, 0, z], 10, radius * 0.7)];
}

function clothPieces({ at: [x, z] }, cloth) {
  return box(cloth.look, [0.05, wide(cloth.y), wide(cloth.across)], [x - 0.12, cloth.y[0], z + mid(cloth.across)]);
}

function bedLampPieces() {
  const { lamp } = SOUTH_BED;
  const [x, z] = lamp.at;
  const [reach, rise, head] = lamp.arm;
  return [
    ...polePieces(lamp),
    box("westCurb", lamp.foot, [x, 0, z]),
    beam(lamp.look, [x, lamp.high, z], [x + reach * 0.4, lamp.high + rise * 0.8, z], [0.09, 0.09]),
    beam(lamp.look, [x + reach * 0.4, lamp.high + rise * 0.8, z], [x + reach, lamp.high + rise, z], [0.08, 0.08]),
    box("westSteel", [head, 0.1, 0.2], [x + reach, lamp.high + rise - 0.05, z]),
    ...lamp.flags.map(({ from, wide: size, y, look }) => box(look, [0.03, wide(y), size], [x, y[0], z + from + size / 2])),
  ];
}

function pedestalPieces() {
  const { at: [x, z], size, foot, head, look } = SOUTH_BED.pedestal;
  return [box(look, foot, [x, 0, z]), box(look, size, [x, foot[1], z]), box(look, head, [x, foot[1] + size[1], z])];
}

export function southBedPieces() {
  const { soil, back, banner, sign: ban, pots } = SOUTH_BED;
  const [[ax, az], [bx, bz]] = back.line;
  const [thick, tall] = back.size;
  return [
    ...bedBoxPieces(),
    piece(soil.look, metricShape(soil.ring, soil.lift, 1)),
    beam(back.look, [ax, tall / 2, az], [bx, tall / 2, bz], [thick, tall]),
    ...pedestalPieces(),
    ...bedLampPieces(),
    ...polePieces(banner),
    ...[banner.cloth, banner.head].map((cloth) => clothPieces(banner, cloth)),
    ...onWall([sign("banner", [banner.at[1] + banner.cloth.across[0], banner.at[1] + banner.cloth.across[1]], [banner.cloth.y[0], banner.head.y[1]], 0)], [banner.at[0] - 0.16, 0], [banner.at[0] - 0.16, 1]),
    post("westSteel", ban.post, ban.at[1], [ban.at[0] + 0.08, 0, ban.at[2]], 8),
    ...roundSign(ban.at, ban.radius, ban.inner, ["westSignRed", "westWhite", "westBlack"]),
    ...pots.map(({ at: [x, z], radius, high }) => post("westCurb", radius * 0.8, high, [x, soil.lift, z], 12, radius)),
  ];
}

export function whiteFramePieces() {
  const { at: [x, z], yaw, width, thick, deep, high, beam: top, look, bar } = WHITE_FRAME;
  const parts = [
    ...[-1, 1].map((side) => box(look, [thick, high, deep], [(side * (width + thick)) / 2, 0, 0])),
    box(look, [width + thick * 2, top, deep], [0, high, 0]),
    box(bar.look, [width, bar.tall, bar.tall], [0, bar.y, 0]),
  ];
  return parts.map((item) => posed(item, { yaw, at: [x, 0, z] }));
}

function streetLamp([x, z], { y, reach }) {
  const { radius, high, bulb, tall } = WEST_POLES.shade;
  const tip = z + reach;
  return [beam("westSteel", [x, y, z], [x, y, tip], [0.05, 0.05]), post("westWhite", bulb * 0.6, tall, [x, y, tip], 10, bulb), post("westSteel", radius, high, [x, y + tall, tip], 12, 0.06)];
}

function polePlate([x, z], { z: span, y, look, edge }) {
  return [beam("westPoleBlue", [x, mid(y), z], [x, mid(y), span[1]], [0.07, 0.07]), box(edge, [0.04, wide(y), wide(span)], [x - 0.06, y[0], mid(span)]), box(look, [0.05, wide(y) - 0.12, wide(span) - 0.12], [x - 0.07, y[0] + 0.06, mid(span)])];
}

function streetPole({ at: spot, radius, high, look, lamp, plate }) {
  return [post(look, radius, high, [spot[0], 0, spot[1]], 12, radius * 0.8), ...(lamp ? streetLamp(spot, lamp) : []), ...(plate ? polePlate(spot, plate) : [])];
}

export const gatePolePieces = () => WEST_POLES.poles.flatMap(streetPole);

export const westBannerPieces = () => WEST_POLES.banners.flatMap(({ x, z, y, look, mark }) => [box(look, [0.06, wide(y), wide(z)], [x, y[0], mid(z)]), box(mark, [0.08, wide(y) * 0.32, wide(z) * 0.5], [x, y[0] + wide(y) * 0.5, mid(z)])]);
