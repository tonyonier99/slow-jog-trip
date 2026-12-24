import * as THREE from "three";
import { plaqueMap } from "../city/landmarkText.js";
import { beam, box, posed } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { railPanel } from "./coastGlassHall.js";
import { CORNER_HALL as HALL } from "./coastTownConfig.js";
import { faceOn, slabFace, wallPieces } from "./laneHomes.js";
import { LETTER_FONT } from "./schoolFacade.js";
import { hallFrame, toWorld } from "./schoolFrontPlan.js";

const LOW = QUALITY.id === "low";
const mid = ([a, b]) => (a + b) / 2;
const size = ([a, b]) => b - a;
const block = (material, x, y, z) => box(material, [size(x), size(y), size(z)], [mid(x), y[0], mid(z)]);
const pairs = (items) => items.map((item, index) => [item, items[(index + 1) % items.length]]);

function granite(x, z, y, seam, seed) {
  const corners = [[x[0], z[0]], [x[1], z[0]], [x[1], z[1]], [x[0], z[1]]];
  return pairs(corners).flatMap(([from, to], side) => [[y[0], seam], [seam, y[1]]].map((part, row) => slabFace(faceOn(from, to), part, seed * 11 + side * 3 + row)));
}

function pillars() {
  const { pillar, columns } = HALL;
  return [
    block(pillar.baseMaterial, pillar.x, [0, pillar.base], pillar.z),
    ...granite(pillar.x, pillar.z, [pillar.base, pillar.high], pillar.seam, 7),
    ...columns.zs.flatMap((z, index) => granite(columns.x, [z - columns.width / 2, z + columns.width / 2], [0, pillar.high], columns.seam, index + 11)),
  ];
}

function lids() {
  const { soffits, soffit, roof, floor, coping, ring, top } = HALL;
  return [
    ...soffits.map(({ x, z }) => block(soffit.material, x, [soffit.y, soffit.y + soffit.thick], z)),
    block(roof.material, roof.x, [roof.y, roof.y + roof.thick], roof.z),
    block(floor.material, floor.x, [0, floor.high], floor.z),
    ...pairs(ring).map(([a, b]) => beam(coping.material, [a[0], top, a[1]], [b[0], top, b[1]], coping.size)),
  ];
}

function rails() {
  const { ring, top, rail } = HALL;
  return pairs(ring).slice(0, 2).flatMap(([a, b]) => railPanel([a[0], top, a[1]], [b[0], top, b[1]], rail));
}

function canopyPieces() {
  const { x, from, to, reach, thick, material, posts, post, postMaterial } = HALL.canopy;
  return [
    beam(material, [mid(x), from, 0], [mid(x), to, -reach], [size(x), thick]),
    ...posts.map((at) => box(postMaterial, [post, to, post], [at, 0, -reach + 0.2])),
  ];
}

function gatePieces() {
  const { from, to, y, thick, rim, material, rimMaterial } = HALL.gate;
  const rail = (level) => beam(rimMaterial, [from[0], level, from[1]], [to[0], level, to[1]], [rim, rim]);
  return [
    beam(material, [from[0], mid(y), from[1]], [to[0], mid(y), to[1]], [thick, size(y)]),
    ...y.map(rail),
    ...[from, to].map(([x, z]) => box(rimMaterial, [rim, y[1], rim], [x, 0, z])),
  ];
}

export const cornerHallPieces = () => [...HALL.walls.flatMap(wallPieces), ...pillars(), ...lids(), ...rails(), ...canopyPieces(), ...gatePieces()];

function nameMesh(hall) {
  const { text, ink, size: panel, x, y, proud, roughness, metalness } = HALL.name;
  const map = plaqueMap({ text, ground: null, ink, upright: true, aspect: panel[1] / panel[0], frame: false, font: LETTER_FONT });
  const frame = hallFrame(hall);
  const [px, pz] = toWorld(frame, [x, HALL.pillar.z[0] - proud]);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(...panel).rotateY(Math.PI + frame.yaw).translate(px, y, pz), new THREE.MeshStandardMaterial({ map, alphaTest: 0.5, roughness, metalness }));
  mesh.castShadow = false;
  return mesh;
}

export const cornerNames = (school) => (LOW ? [] : school.halls.filter(({ kind }) => kind === "cornerHall").map(nameMesh));
