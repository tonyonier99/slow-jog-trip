import * as THREE from "three";
import { box, disc, piece, posed } from "../city/landmarkParts.js";
import { LIVE_SIGNALS } from "../traffic/liveSignals.js";
import { SIGNAL_POLE } from "./gateCrossingConfig.js";

const SMOOTH = 0.03;

export function plain({ material, geometry }) {
  const copy = geometry.clone();
  const uv = copy.getAttribute("uv");
  copy.setAttribute("uv", new THREE.Float32BufferAttribute(Array.from(uv.array, (value) => value * SMOOTH), 2));
  return piece(material, copy);
}

export const tube = (material, points, radius, { steps, sides }) =>
  piece(material, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point))), steps, radius, sides, false));

export function hood([x, y, z]) {
  const { radius, thick, length, cut, sides } = SIGNAL_POLE.head.hood;
  const profile = [[radius, 0], [radius, length], [radius - thick, length], [radius - thick, 0]].map(([r, along]) => new THREE.Vector2(r, along));
  const geometry = new THREE.LatheGeometry(profile, sides, 0, cut).rotateY(-cut / 2 + Math.PI).rotateX(Math.PI / 2);
  return piece("signalHood", geometry.translate(x, y, z));
}

const LENSES = Object.freeze(["lensRed", "lensAmber", "lensGreen"]);
const lens = (material, radius, at) => disc(material, radius, SIGNAL_POLE.head.glass, at, 14);

const spotGeometry = ([x, y, z]) => new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute([x, y, z, x, y, z + 1], 3));

export function signalHead({ upright = false, lit: still }) {
  const lit = LIVE_SIGNALS ? null : still;
  const { lens: radius, pitch, box: size } = SIGNAL_POLE.head;
  const front = size[2] / 2;
  const spot = (index) => (upright ? [0, (1 - index) * pitch, 0] : [(index - 1) * pitch, 0, 0]);
  const shell = upright ? [size[1], size[0], size[2]] : size;
  const lenses = LENSES.map((material, index) => ({ material, index, at: spot(index) }));
  return {
    solid: [
      box("signalCase", shell, [0, -shell[1] / 2, 0]),
      ...lenses.flatMap(({ at: [x, y] }) => [hood([x, y, front])]),
      ...lenses.filter(({ index }) => index !== lit).map(({ material, at: [x, y] }) => lens(material, radius, [x, y, front + 0.005])),
    ],
    glow: lenses.filter(({ index }) => index === lit).map(({ index, at: [x, y] }) => lens(index === 0 ? "red" : "green", radius, [x, y, front + 0.005])),
    spots: lenses.map(({ index, at: [x, y] }) => piece(index, spotGeometry([x, y, front + 0.005 + SIGNAL_POLE.head.glass / 2]))),
  };
}

export function walkerHead() {
  const { box: size, lens: glass, hood: depth } = SIGNAL_POLE.walker;
  const front = size[2] / 2;
  const cell = size[1] / 2;
  const shade = (y) => [
    box("signalHood", [size[0], 0.015, depth], [0, y + cell - 0.02, front + depth / 2]),
    ...[-1, 1].map((side) => box("signalHood", [0.015, cell - 0.06, depth], [side * (size[0] / 2 - 0.01), y + 0.05, front + depth / 2])),
  ];
  return {
    solid: [box("signalCase", size, [0, -cell, 0]), ...[0, -cell].flatMap(shade), box("lensGreen", [glass[0], glass[1], 0.01], [0, -cell + (cell - glass[1]) / 2, front + 0.005])],
    glow: [box("red", [glass[0] * 0.42, glass[1] * 0.8, 0.012], [0, (cell - glass[1] * 0.8) / 2, front + 0.006])],
  };
}

export function keepRightDisc() {
  const { radius, thick, out, sides, rim, arrow } = SIGNAL_POLE.disc;
  const { length, shaft, head, headLength, turn } = arrow;
  const [tail, neck, tip] = [-length / 2, length / 2 - headLength, length / 2];
  const outline = [[tail, -shaft / 2], [neck, -shaft / 2], [neck, -head / 2], [tip, 0], [neck, head / 2], [neck, shaft / 2], [tail, shaft / 2]];
  const shape = new THREE.ShapeGeometry(new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)))).rotateZ(turn);
  return [
    disc("signWhite", radius, thick * 0.8, [0, 0, out], sides),
    disc("boardBlue", radius - rim, thick, [0, 0, out], sides),
    disc("signBack", radius - rim, thick * 0.4, [0, 0, out - thick], sides),
    piece("signWhite", shape.translate(0, 0, out + thick / 2 + 0.004)),
  ];
}

export function reflectorPlate() {
  const { size, thick, out, dots, dot, rim } = SIGNAL_POLE.plate;
  const pitch = (size - rim * 2) / dots;
  const cells = Array.from({ length: dots * dots }, (_, index) => [(index % dots) - 1, Math.floor(index / dots) - 1]);
  const local = [
    box("chevronYellow", [size, size, thick * 0.8], [0, -size / 2, 0]),
    box("plateBlack", [size - rim, size - rim, thick], [0, -(size - rim) / 2, 0]),
    ...cells.map(([x, y]) => disc("dotAmber", dot, 0.012, [x * pitch, y * pitch, thick / 2 + 0.004], 6)),
  ];
  return local.map((item) => posed(item, { tilt: Math.PI / 4, at: [0, 0, out] }));
}

export function stripedSleeve(radius) {
  const { y: [low, high], stripe, slope, grow, sides } = SIGNAL_POLE.sleeve;
  const clamp = (value) => Math.min(high, Math.max(low, value));
  const band = (index) => {
    const geometry = new THREE.CylinderGeometry(radius + grow * 1.4, radius + grow * 1.4, 1, sides, 1, true);
    const spot = geometry.getAttribute("position");
    const base = low + (index * 2 - 2) * stripe;
    const lift = Array.from({ length: spot.count }, (_, point) => {
      const upper = spot.getY(point) > 0 ? stripe : 0;
      return clamp(base + upper + slope * (1 + Math.sin(Math.atan2(spot.getX(point), spot.getZ(point)))));
    });
    const flat = Array.from({ length: spot.count }, (_, point) => [spot.getX(point), lift[point], spot.getZ(point)]).flat();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(flat, 3));
    return piece("plateBlack", geometry);
  };
  const count = Math.ceil((high - low) / (stripe * 2)) + 2;
  const sleeve = piece("dotAmber", new THREE.CylinderGeometry(radius + grow, radius + grow, high - low, sides).translate(0, (low + high) / 2, 0));
  return [sleeve, ...Array.from({ length: count }, (_, index) => band(index))];
}
