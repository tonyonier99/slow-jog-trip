import * as THREE from "three";
import { piece } from "../city/landmarkParts.js";
import { hash } from "../city/planMath.js";
import { paintMesh } from "./schoolPaint.js";
import { BAMBOO, sixthPoint } from "./sixthStreetConfig.js";

const roll = (index, salt, [low, high]) => low + (high - low) * hash(index, BAMBOO.salt + salt);
const lerp = (from, to, share) => from.map((value, axis) => value + (to[axis] - value) * share);

function shapeOf(material, triangles) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(triangles.flat(2), 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(new Array(triangles.length * 6).fill(0), 2));
  geometry.computeVertexNormals();
  return piece(material, geometry);
}

function culmAt(index) {
  const [from, to] = BAMBOO.s;
  const s = from + ((to - from) * (index + hash(index, BAMBOO.salt))) / BAMBOO.count;
  const t = roll(index, 1, BAMBOO.t);
  const high = roll(index, 2, BAMBOO.high);
  const [x, z] = sixthPoint(s, t);
  const [ex, ez] = sixthPoint(s + roll(index, 3, BAMBOO.lean), t + roll(index, 4, BAMBOO.lean));
  return { foot: [x, 0, z], tip: [ex, high, ez] };
}

function culmFaces({ foot, tip }) {
  const { radius } = BAMBOO;
  const corners = [0, 1, 2].map((side) => { const turn = (side * Math.PI * 2) / 3; return [Math.cos(turn) * radius, Math.sin(turn) * radius]; });
  return corners.flatMap(([ax, az], side) => {
    const [bx, bz] = corners[(side + 1) % 3];
    const [a, b] = [[foot[0] + ax, foot[1], foot[2] + az], [foot[0] + bx, foot[1], foot[2] + bz]];
    return [[a, tip, b]];
  });
}

function leafFaces({ foot, tip }, index) {
  const joint = lerp(foot, tip, roll(index, 5, BAMBOO.leafFrom));
  const turn = roll(index, 6, [0, Math.PI * 2]);
  const [length, drop, wide] = [roll(index, 7, BAMBOO.leaf.length), roll(index, 8, BAMBOO.leaf.drop), BAMBOO.leaf.wide];
  const [dx, dz] = [Math.cos(turn), Math.sin(turn)];
  const at = (out, side, fall) => [joint[0] + dx * out - dz * side, joint[1] - fall, joint[2] + dz * out + dx * side];
  const [root, left, right, end] = [at(0, 0, 0), at(length * 0.4, wide, drop * 0.2), at(length * 0.4, -wide, drop * 0.2), at(length, 0, drop)];
  return [[root, left, right], [left, end, right]];
}

export function bambooMesh(textures) {
  const culms = Array.from({ length: BAMBOO.count }, (_, index) => culmAt(index));
  const leaves = BAMBOO.tones.map((tone, group) => shapeOf(tone, culms.flatMap((culm, index) => Array.from({ length: BAMBOO.leaves }, (_, leaf) => index * BAMBOO.leaves + leaf).filter((leaf) => leaf % BAMBOO.tones.length === group).flatMap((leaf) => leafFaces(culm, leaf)))));
  const mesh = paintMesh([shapeOf("culm", culms.flatMap(culmFaces)), ...leaves], textures, BAMBOO.skin);
  mesh.material.side = THREE.DoubleSide;
  return mesh;
}
