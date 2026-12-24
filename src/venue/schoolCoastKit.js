import * as THREE from "three";
import { beam, box, disc, metricGrid, piece, posed, post } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { coastPoint } from "./coastLine.js";
import { coastPropPieces, coastPropStops } from "./coastParkProps.js";
import { COAST_KIT as KIT } from "./schoolCoastKitConfig.js";
import { shaded } from "./xinyiBackKit.js";

const LOW = QUALITY.id === "low";
const mid = ([a, b]) => (a + b) / 2;
const evenly = (count) => Array.from({ length: count }, (_, index) => index);
const placed = (items, [s, o]) => {
  const [x, z] = coastPoint(s, o);
  return items.map((item) => posed(item, { yaw: KIT.yaw, at: [x, 0, z] }));
};
const flatPlate = (material, [w, h], [x, y, z]) => piece(material, new THREE.PlaneGeometry(w, h).translate(x, y, z));

function towerPieces() {
  const { size: [w, h, d], lid, seams, seam, vents, locks, louvers, plinth, rust } = KIT.tower;
  const front = d / 2;
  const top = plinth + h;
  const body = [box("kitBase", [w + 0.12, plinth, d + 0.12], [0, 0, 0]), shaded(box("kitGreen", [w, h, d], [0, plinth, 0]), 0.78, 1.06)];
  const roof = [box("kitGreenLid", [w + lid.out * 2, lid.thick, d + lid.out * 2], [0, top, 0]), box("kitGreenLid", [w * 0.7, lid.rise, d * 0.7], [0, top + lid.thick, 0])];
  if (LOW) return [...body, ...roof];
  const lines = seams.flatMap((share) => [box("kitGreenDark", [w + 0.006, seam, d + 0.006], [0, plinth + h * share, 0])]);
  const holes = vents.xs.flatMap((x) => [disc("kitGreenDark", vents.radius, 0.03, [x, vents.y, front], 14), disc("kitInk", vents.radius * 0.68, 0.034, [x, vents.y, front], 12)]);
  const knobs = locks.ys.flatMap((y) => [disc("kitInk", locks.radius, 0.05, [locks.x, y, front], 10), box("kitGreenDark", [0.012, 0.16, 0.03], [locks.x + 0.06, y - 0.08, front])]);
  const slats = evenly(louvers.count).map((index) => box("kitGreenDark", [louvers.x[1] - louvers.x[0], 0.014, 0.03], [mid(louvers.x), louvers.y[0] + (index * (louvers.y[1] - louvers.y[0])) / louvers.count, front]));
  const stains = rust.map(([x, y, a, b]) => shaded(flatPlate("kitRust", [a, b], [x, y + b / 2, front + 0.004]), 0.9, 1.25));
  return [...body, ...roof, ...lines, ...holes, ...knobs, ...slats, ...stains];
}

function sidePieces() {
  const { size: [w, h, d], out } = KIT.side;
  const body = [shaded(box("kitWhite", [w, h, d], [0, 0, 0]), 0.75, 1), box("kitWhite", [w + out * 2, 0.04, d + out * 2], [0, h, 0])];
  return LOW ? body : [...body, ...[0.3, 0.55, 0.78].map((y) => box("kitInk", [0.03, 0.07, 0.03], [w / 2 - 0.06, y, d / 2])), box("kitGreenDark", [w * 0.82, 0.01, d + 0.006], [0, 0.12, 0])];
}

function stripedBase([w, d], { height, stripe }) {
  const face = (length, turn, shift) => evenly(Math.floor(length / stripe)).map((index) => {
    const x0 = -length / 2 + index * stripe;
    const lean = Math.min(stripe, length / 2 - x0 - stripe);
    const strip = metricGrid(index % 2 === 0 ? "kitYellow" : "kitInk", [[[x0, 0.02, 0], [x0 + stripe, 0.02, 0]], [[x0 + lean, height, 0], [x0 + stripe + lean, height, 0]]], [0, 0, 1]);
    return posed(strip, { yaw: turn, at: shift });
  });
  return [box("kitBase", [w, height, d], [0, 0, 0]), ...(LOW ? [] : [...face(w, 0, [0, 0, d / 2 + 0.006]), ...face(d, Math.PI / 2, [w / 2 + 0.006, 0, 0])].map((item) => shaded(item, 0.6, 0.95)))];
}

function lowPieces() {
  const { size: [w, h, d], seams, lid, base } = KIT.low;
  const top = base.height + h;
  const body = [...stripedBase([w + base.out * 2, d + base.out * 2], base), shaded(box("kitLilac", [w, h, d], [0, base.height, 0]), 0.82, 1.04), box("kitLilacLid", [w + 0.05, lid, d + 0.05], [0, top, 0])];
  if (LOW) return body;
  const lines = seams.map((share) => box("kitInk", [w + 0.006, h - 0.02, 0.012], [0, base.height, -d / 2 + d * share]));
  const across = box("kitInk", [w + 0.006, 0.01, d * 0.28], [0, base.height + h * 0.5, d * 0.36 - d * 0.72 + d * 0.0]);
  const grips = seams.map((share) => box("kitInk", [0.03, 0.1, 0.03], [w / 2, base.height + h * 0.62, -d / 2 + d * share - 0.09]));
  const foot = [box("kitRust", [w + 0.01, 0.05, d + 0.01], [0, base.height, 0])];
  return [...body, ...lines, across, ...grips, ...foot];
}

function mirrorPieces() {
  const { radius, height, bands, disc: plateDisc, plate } = KIT.mirror;
  const pitch = height / bands;
  const pole = evenly(bands).map((index) => post(index % 2 === 0 ? "kitYellow" : "kitInk", radius, pitch, [0, index * pitch, 0], 10));
  const { radius: wide, y, rim, thick } = plateDisc;
  return [...pole, disc("kitInk", wide + rim, thick, [0, y, -radius - thick], 24), disc("kitMirror", wide, thick + 0.01, [0, y, -radius - thick], 24), post("kitInk", radius + 0.012, 0.12, [0, height, 0], 10), box("kitInk", plate.size, [0, plate.y, -radius - 0.02])];
}

function matPieces() {
  const { s, o, lift } = KIT.mat;
  return [shaded(box("kitMat", [s[1] - s[0], lift, o[1] - o[0]], [0, 0, 0]), 0.7, 1)];
}

function manholePieces([s, o]) {
  const { radius, ring, lift, bars } = KIT.manhole;
  const flat = (material, r, y, sides = 28) => piece(material, new THREE.CircleGeometry(r, sides).rotateX(-Math.PI / 2).translate(0, y, 0));
  const plates = [flat("kitIronPale", radius, lift), flat("kitIron", radius - ring, lift + 0.002)];
  const slots = evenly(bars).map((index) => ((index + 0.5) / bars - 0.5) * 2 * (radius - ring * 1.6));
  const line = (at, turn) => {
    const half = Math.sqrt(Math.max(0, (radius - ring * 1.4) ** 2 - at * at));
    return piece("kitIronPale", new THREE.PlaneGeometry(half * 2, 0.022).rotateX(-Math.PI / 2).translate(0, lift + 0.004, at).rotateY(turn));
  };
  return placed([...plates, ...(LOW ? [] : slots.flatMap((at) => [line(at, 0), line(at, Math.PI / 2)]))], [s, o]);
}

function yardRailPieces() {
  const { line: [a, b], heights, pipe, postEvery, material } = KIT.yardRail;
  const length = Math.abs(b[0] - a[0]);
  const count = Math.round(length / postEvery);
  const at = (share, y) => {
    const [x, z] = coastPoint(a[0] + (b[0] - a[0]) * share, a[1] + (b[1] - a[1]) * share);
    return [x, y, z];
  };
  return [
    ...heights.map((y) => beam(material, at(0, y), at(1, y), [pipe, pipe])),
    ...evenly(count + 1).map((index) => post(material, pipe / 2, heights.at(-1), at(index / count, 0), 6)),
  ];
}

export function coastKitGroups() {
  const { tower, side, low, between, mirror, mat, manhole } = KIT;
  const [w, h, d] = between.size;
  const boxes = [
    ...placed(towerPieces(), tower.at),
    ...placed(sidePieces(), side.at),
    ...placed(lowPieces(), low.at),
    ...placed([shaded(box("kitWhite", [w, h, d], [0, 0, 0]), 0.7, 0.95), box("kitLilacLid", [w + 0.03, 0.03, d + 0.03], [0, h, 0])], between.at),
    ...placed(mirrorPieces(), mirror.at),
    ...placed(matPieces(), [mid(mat.s), mid(mat.o)]),
  ];
  const cabinets = KIT.parkBoxes.flatMap(([s, o, wide, high, deep]) => placed([box("kitCabinet", [wide, high, deep], [0, 0, 0])], [s, o]));
  return [boxes, cabinets, [...manhole.spots.flatMap(manholePieces), ...yardRailPieces()], coastPropPieces()];
}

export function coastLampPieces({ at: [x, z], yaw, band = false }, armPieces) {
  const { height, pole, sleeve, bow, sides } = KIT.lamp;
  const point = (share) => [bow.out * Math.sin(share * Math.PI) + 0.06, bow.from + (bow.to - bow.from) * share, 0];
  const steps = evenly(LOW ? 0 : bow.steps);
  const crescent = steps.map((index) => beam("lampBow", point(index / bow.steps), point((index + 1) / bow.steps), [bow.width * 0.5, bow.width * (0.4 + Math.sin(((index + 0.5) / bow.steps) * Math.PI))]));
  const collars = LOW ? [] : [0, sleeve.height * 0.9].map((y) => post("lampSleeve", sleeve.collar, sleeve.thick * (y === 0 ? 2 : 1), [0, y, 0], sides));
  const { from, to, material } = sleeve.band;
  const local = [post("lampWhite", pole[0], height, [0, 0, 0], sides, pole[1]), post("lampSleeve", sleeve.radius, sleeve.height, [0, 0, 0], sides, sleeve.radius * 0.93), ...collars, ...(LOW || !band ? [] : [post(material, pole[0] + 0.004, to - from, [0, from, 0], sides)]), ...crescent, ...armPieces("lampBow", height)];
  return local.map((item) => posed(item, { yaw, at: [x, 0, z] }));
}

const PARK_STOPS = KIT.parkBoxes.map(([s, o, wide]) => [s, o, wide * 0.6]);
export const coastKitStops = () => [...[...KIT.stops, ...PARK_STOPS].map(([s, o, radius]) => {
  const [x, z] = coastPoint(s, o);
  return { x, z, radius };
}), ...coastPropStops()];
