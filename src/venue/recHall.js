import * as THREE from "three";
import { assemble, beam, box, lathe, piece, posed, post } from "../city/landmarkParts.js";
import { R, steps, worldOf } from "./recHallKit.js";
import { northPieces, westPieces } from "./recHallFaces.js";
import { clerestoryPieces, eastPieces, plainPieces, southWestPieces, stairPieces } from "./recHallEast.js";

// 見 docs/技術規範.md 第 9 節第 177 條「育樂館專屬建模」。
const [WIDE, DEEP] = R.size;
const span = ([a, b]) => [Math.abs(b - a), (a + b) / 2];

function massPieces() {
  return R.masses.map(({ x, z, top, look }) => {
    const [[wx, cx], [wz, cz]] = [span(x), span(z)];
    return box(look, [wx, top, wz], [cx, 0, cz]);
  });
}

const indexed = (geometry) => geometry.setIndex([...Array(geometry.getAttribute("position").count).keys()]);
const slab = (shape, depth, z) => piece("recStucco", indexed(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false }).translate(0, 0, z)));

function gable(z, thick) {
  const { x: [x0, x1], eave, rise } = R.hallRoof;
  const shape = new THREE.Shape([new THREE.Vector2(x0, eave), new THREE.Vector2(x1, eave), new THREE.Vector2((x0 + x1) / 2, eave + rise)]);
  return slab(shape, thick, z);
}

function hallRoofPieces() {
  const { x: [x0, x1], z: [z0, z1], eave, rise, over, thick, fascia } = R.hallRoof;
  const ridge = (x0 + x1) / 2;
  const [length, mid] = [z1 - z0 + over * 2, (z0 + z1) / 2];
  const slope = rise / (ridge - x0);
  const edge = (x) => [x, eave - over * slope, mid];
  const top = [ridge, eave + rise + thick / 2, mid];
  return [
    beam("recRoof", edge(x0 - over), top, [length, thick]),
    beam("recRoof", edge(x1 + over), top, [length, thick]),
    ...[x0 - over, x1 + over].map((x) => box("recWhite", [0.12, fascia, length], [x, eave - over * slope - fascia / 2, mid])),
    gable(z0, 0.3),
    gable(z1 - 0.3, 0.3),
  ];
}

function parapetPieces() {
  const { x, z, top } = R.masses[1];
  const { height, thick } = R.parapet;
  const [[wx, cx], [wz, cz]] = [span(x), span(z)];
  return [
    ...[z[0], z[1]].map((edge) => box("recWhite", [wx, height, thick], [cx, top, edge])),
    ...[x[0], x[1]].map((edge) => box("recWhite", [thick, height, wz], [edge, top, cz])),
  ];
}

function westRoofPieces() {
  const { y, out, top, skylight } = R.west.eave;
  const [z0, z1] = R.west.z;
  const inner = R.hallRoof.x[0];
  const [low, high] = [[-out, y[1], (z0 + z1) / 2], [inner, top, (z0 + z1) / 2]];
  const share = 0.3;
  const sx = low[0] + (high[0] - low[0]) * share;
  const sy = low[1] + (high[1] - low[1]) * share;
  const lights = Array.from({ length: Math.floor((z1 - z0) / skylight.every) }, (_, index) => z0 + (index + 0.5) * skylight.every);
  const wall = R.masses[3].top;
  const atWall = low[1] + ((high[1] - low[1]) * -low[0]) / (high[0] - low[0]);
  const end = new THREE.Shape([new THREE.Vector2(0, wall), new THREE.Vector2(inner, wall), new THREE.Vector2(inner, top), new THREE.Vector2(0, atWall)]);
  return [
    slab(end, 0.3, z0),
    beam("recRoof", low, high, [z1 - z0, 0.15]),
    ...lights.map((z) => box("recSky", [skylight.size[0], skylight.rise, skylight.size[1]], [sx, sy, z])),
  ];
}

function groundPieces() {
  const { x, z, lift } = R.pave;
  const [[wx, cx], [wz, cz]] = [span(x), span(z)];
  const { radius, height, rim } = R.pot;
  return [
    box("recPave", [wx, lift, wz], [cx, 0, cz]),
    ...R.pots.flatMap(({ at: [px, pz] }) => [post("recConcrete", radius, height, [px, 0, pz], 14, radius + rim), post("recSoil", radius - rim, 0.02, [px, height - 0.06, pz], 12)]),
  ];
}

function treeRingPieces() {
  const { trees, radius, thick, height, sides } = R.rings;
  const profile = [[radius - thick, 0], [radius - thick, height], [radius, height], [radius, 0]];
  return trees.flatMap(({ at: [x, z] }) => [lathe("recConcrete", profile, [x, 0, z], sides), post("recSoil", radius - thick, height - 0.1, [x, 0, z], sides)]);
}

const localPieces = () => [...massPieces(), ...hallRoofPieces(), ...parapetPieces(), ...westRoofPieces(), ...northPieces(), ...westPieces(), ...eastPieces(), ...stairPieces(), ...southWestPieces(), ...plainPieces(), ...clerestoryPieces(), ...groundPieces()];

export function recHallPieces(spot) {
  const placed = localPieces().map((item) => posed(item, { yaw: spot.yaw, at: [spot.at[0], 0, spot.at[1]] }));
  return [...placed, ...treeRingPieces()];
}

function lookMaterial(textures, { texture, tint, meters, roughness, metalness }) {
  if (!texture) return new THREE.MeshStandardMaterial({ color: tint, roughness, metalness });
  const material = new THREE.MeshStandardMaterial({ ...textures.set(texture), color: tint, roughness, metalness });
  material.userData.meters = meters;
  return material;
}

export function recHallGroup(spot, textures) {
  const materials = Object.fromEntries(Object.entries(R.looks).map(([key, look]) => [key, lookMaterial(textures, look)]));
  return assemble(recHallPieces(spot), materials, { shadeless: R.shadeless });
}

const rect = ([x0, x1], [z0, z1]) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

export function recHallSolids(spot) {
  const world = worldOf(spot);
  const northStairs = R.north.ground.filter(({ kind }) => kind === "stair").map(({ x }) => rect(x, [-R.north.stair.out, 0]));
  return [rect([0, WIDE], [0, DEEP]), rect(R.stair.x, [R.stair.z[0], R.stair.landing[1]]), rect(R.westStair.x, R.westStair.z), ...northStairs].map((ring) => ring.map(world));
}

export function recHallStops(spot) {
  const world = worldOf(spot);
  const circle = ([x, z], radius) => ({ x, z, radius });
  const cuts = steps(R.west.z, R.every);
  return [
    ...cuts.map((z) => circle(world([-R.west.columns.out, z]), R.west.columns.radius + R.pot.stop)),
    ...cuts.map((z) => circle(world([WIDE - R.east.column / 2, z]), R.east.column / 2 + R.pot.stop)),
    ...R.pots.map(({ at }) => circle(world(at), R.pot.radius + R.pot.stop)),
    ...R.rings.trees.map(({ at }) => circle(at, R.rings.radius + R.pot.stop)),
  ];
}

export function recHallHedges(spot) {
  const world = worldOf(spot);
  const { scale, lift, length } = R.pot.shrub;
  return R.pots.map(({ at: [x, z] }) => ({ line: [world([x - length / 2, z]), world([x + length / 2, z])], scale, lift }));
}
