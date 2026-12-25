import * as THREE from "three";
import { assemble, beam, box, disc, lathe, metricGrid, posed, post } from "../city/landmarkParts.js";
import { R, bars, faceBox, facePoint, steps } from "./recHallKit.js";
import { worldOf } from "./recHallPlan.js";
import { eaves, galleries, westPieces } from "./recHallFaces.js";
import { rootPieces } from "./recHallRoots.js";
import { extruded, northPieces } from "./recHallNorth.js";
import { eastPieces, southPieces, stairPieces } from "./recHallEast.js";

const [WIDE, DEEP] = R.size;
const span = ([a, b]) => [Math.abs(b - a), (a + b) / 2];

function slab(look, x, [y0, y1], z) {
  const [[wx, cx], [wz, cz]] = [span(x), span(z)];
  return box(look, [wx, y1 - y0, wz], [cx, y0, cz]);
}

const massPieces = () => R.masses.map(({ x, z, y, look }) => slab(look, x, y, z));

function hallRoofPieces() {
  const { x: [x0, x1], z: [z0, z1], eave, rise, over, thick, fascia } = R.hallRoof;
  const ridge = (x0 + x1) / 2;
  const [length, mid] = [z1 - z0 + over * 2, (z0 + z1) / 2];
  const slope = rise / (ridge - x0);
  const edge = (x) => [x, eave - over * slope + thick / 2, mid];
  const top = [ridge, eave + rise + thick / 2, mid];
  const gable = [[x0, eave], [x1, eave], [ridge, eave + rise]];
  return [
    beam("recRoof", edge(x0 - over), top, [length, thick]),
    beam("recRoof", edge(x1 + over), top, [length, thick]),
    ...[x0 - over, x1 + over].flatMap((x) => [z0 - over, z1 + over].map((z) => beam("recBlue", [x, eave - over * slope, z], [ridge, eave + rise, z], [0.1, fascia]))),
    extruded("recMetal", gable, [z0, z0 + 0.3]),
    extruded("recMetal", gable, [z1 - 0.3, z1]),
  ];
}

function headPieces() {
  const { z, low, outer, inner, look } = R.heads;
  const [x0, x1] = R.hallRoof.x;
  return [[0, x0], [WIDE, x1]].map(([side, hall]) => extruded(look, [[side, low], [hall, low], [hall, inner], [side, outer]], z));
}

function hazePieces() {
  const { y, out, mullion, every } = R.haze;
  const { x: [x0, x1], z } = R.hallRoof;
  return [["west", -x0], ["east", x1 - WIDE]].flatMap(([face, wall]) => [faceBox(face, "recHaze", z, y, [wall, wall + out]), ...bars(face, "recFin", z, y, [wall + out, wall + out + 0.03], every, mullion)]);
}

function hallRailPieces() {
  const { z, y, every, bar } = R.hallRail;
  const wall = -R.hallRoof.x[0];
  const t = [wall - bar, wall];
  return [...bars("west", "recFin", z, y, t, every, bar), faceBox("west", "recFin", z, [y[1] - bar, y[1]], t)];
}

function groundPieces() {
  const { x, z, lift } = R.pave;
  const { rings, lift: high, tile } = R.deck;
  const [north] = rings;
  const { sides, rim } = R.pot;
  return [
    slab("recPave", x, [0, lift], z),
    ...rings.map((ring) => slab("recDeck", ring.x, [0, high], ring.z)),
    ...R.galleries[0].joints.map((at) => slab("recTile", [at - tile / 2, at + tile / 2], [high, high + 0.006], north.z)),
    slab("recTile", north.x, [high, high + 0.006], [north.z[0], north.z[0] + tile]),
    ...R.pots.flatMap(({ at: [px, pz], radius, height }) => [post("recConcrete", radius, height, [px, 0, pz], sides, radius + rim), post("recSoil", radius - rim, 0.02, [px, height - 0.06, pz], sides)]),
  ];
}

function taperedCurb([s0, s1]) {
  const { t: [t0, far], curb, height, low } = R.beds;
  const t1 = far - curb;
  const at = (s, y, t) => {
    const [x, z] = facePoint("west", s, t);
    return [x, y, z];
  };
  const side = (s, out) => metricGrid("recStone", [[at(s, low, t0), at(s, height, t1)], [at(s, 0, t0), at(s, 0, t1)]], [0, 0, out]);
  return [side(s0, -1), side(s1, 1), metricGrid("recStone", [[at(s0, low, t0), at(s0, height, t1)], [at(s1, low, t0), at(s1, height, t1)]], [0, 1, 0])];
}

function walkPieces() {
  const { walk, strip, notice, marker } = R.beds;
  const [a, b] = notice.s;
  const legs = [a, b - notice.leg].map((s) => faceBox("west", "recSteel", [s, s + notice.leg], [0, notice.y[1]], notice.t));
  const [px, pz] = facePoint("west", marker.s, marker.t);
  return [
    faceBox("west", "recConcrete", walk.s, [0, walk.lift], walk.t),
    faceBox("west", "recWalk", strip.s, [0, strip.lift], strip.t),
    ...legs,
    faceBox("west", "recSteel", notice.s, notice.y, notice.t),
    faceBox("west", "recNotice", [a + notice.rim, b - notice.rim], [notice.y[0] + notice.rim, notice.y[1] - notice.rim], [notice.t[1], notice.t[1] + 0.02]),
    post("recSteel", marker.pole, marker.high, [px, 0, pz], 8),
    posed(disc("recRound", marker.radius, 0.03, [0, 0, 0]), { yaw: Math.PI / 2, at: [px - marker.pole - 0.02, marker.high - marker.radius, pz] }),
  ];
}

function bedPieces({ s: [s0, s1], walk = null }) {
  const { t: [t0, t1], curb, height, fill } = R.beds;
  const edge = (s, t) => faceBox("west", "recStone", s, [0, height], t);
  return [
    edge([s0, s1], [t0, t0 + curb]),
    edge([s0, s1], [t1 - curb, t1]),
    ...[[s0, s0 + curb], [s1 - curb, s1]].flatMap((s, index) => (index === walk ? taperedCurb(s) : [edge(s, [t0 + curb, t1 - curb])])),
    faceBox("west", "recBed", [s0 + curb, s1 - curb], [0, fill], [t0 + curb, t1 - curb]),
  ];
}

function treeRingPieces() {
  const { trees, radius, thick, height, sides } = R.rings;
  const profile = [[radius, 0], [radius, height], [radius - thick, height], [radius - thick, 0]];
  return trees.flatMap(({ at: [x, z] }) => [lathe("recCurb", profile, [x, 0, z], sides), post("recSoil", radius - thick, height - 0.1, [x, 0, z], sides)]);
}

const localPieces = () => [...massPieces(), ...hallRoofPieces(), ...headPieces(), ...hazePieces(), ...hallRailPieces(), ...galleries(), ...eaves(), ...northPieces(), ...westPieces(), ...eastPieces(), ...southPieces(), ...stairPieces(), ...groundPieces(), ...R.beds.runs.flatMap(bedPieces), ...walkPieces()];

export function recHallPieces(spot) {
  const placed = localPieces().map((item) => posed(item, { yaw: spot.yaw, at: [spot.at[0], 0, spot.at[1]] }));
  return [...placed, ...treeRingPieces(), ...rootPieces()];
}

function lookMaterial(textures, { texture, tint, meters, roughness, metalness, matte = false }) {
  if (!texture) return new THREE.MeshStandardMaterial({ color: tint, roughness, metalness });
  const { map, normalMap, ...rest } = textures.set(texture);
  const maps = matte ? { map, normalMap } : { map, normalMap, ...rest };
  const material = new THREE.MeshStandardMaterial({ ...maps, color: tint, roughness: matte ? 1 : roughness, metalness: matte ? 0 : metalness });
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
  const { t: [t0, t1], curb, runs } = R.beds;
  const stair = R.westStair;
  const [back, southBack] = [-R.west.back, -R.south.back];
  const rings = [
    rect([back, WIDE - back], [R.north.back, R.south.span[0]]),
    rect([southBack, WIDE - southBack], [R.south.span[0], DEEP]),
    ...R.north.blocks.map(({ from, far, z }) => rect([Math.min(from, far), Math.max(from, far)], z)),
    rect([-stair.t[1], -stair.t[0]], [stair.s[0], stair.landing[1]]),
    ...runs.flatMap(({ s: [s0, s1] }) => [rect([-t0 - curb, -t0], [s0, s1]), rect([-t1, -t1 + curb], [s0, s1]), rect([-t1, -t0], [s0, s0 + curb]), rect([-t1, -t0], [s1 - curb, s1])]),
  ];
  return rings.map((ring) => ring.map(world));
}

export function recHallStops(spot) {
  const world = worldOf(spot);
  const circle = ([x, z], radius) => ({ x, z, radius: radius + R.pot.stop });
  const { columns, post: thin } = R.north;
  const { boards, board } = R.west;
  return [
    ...R.posts.at.map((s) => circle(world([-R.posts.t, s]), R.posts.radius)),
    ...boards.flatMap(({ s }) => steps(s, 0.5).map((at) => circle(world([-board.t[1], at]), 0))),
    ...columns.x.map((x) => circle(world([x, columns.z]), columns.size / 2)),
    circle(world([thin.x, thin.z]), thin.size / 2),
    ...R.pots.map(({ at, radius }) => circle(world(at), radius)),
    ...R.rings.trees.map(({ at }) => circle(at, R.rings.radius)),
  ];
}

export function recHallHedges(spot) {
  const world = worldOf(spot);
  const { scale, lift, length } = R.pot.shrub;
  return R.pots.map(({ at: [x, z] }) => ({ line: [world([x - length / 2, z]), world([x + length / 2, z])], scale, lift }));
}
