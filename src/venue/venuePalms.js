import * as THREE from "three";
import { hash } from "../city/planMath.js";
import { lathe, piece, post } from "../city/landmarkParts.js";
import { PALM } from "./venueKitConfig.js";
import { paintKey } from "./venueMaterials.js";

const TAU = 2 * Math.PI;
const between = ([low, high], share) => low + (high - low) * share;

function frondQuads(top, azimuth, length, seed) {
  const { droop, rise, leaflets, leaflet } = PALM.crown;
  const out = [Math.cos(azimuth), Math.sin(azimuth)];
  const spine = (t) => [top[0] + out[0] * length * t, top[1] + length * (rise * t - droop * t * t), top[2] + out[1] * length * t];
  const quads = [];
  for (let index = 1; index <= leaflets; index += 1) {
    const t = index / (leaflets + 1);
    const reach = leaflet[0] * (0.45 + 0.55 * Math.sin(Math.PI * t)) * (0.85 + 0.3 * hash(seed + index, 3));
    const [from, to] = [spine(t - leaflet[1] / length), spine(t + leaflet[1] / length)];
    [-1, 1].forEach((side) => {
      const tip = [side * -out[1] * reach, -reach * PALM.crown.sag, side * out[0] * reach];
      quads.push([from, to, [to[0] + tip[0], to[1] + tip[1], to[2] + tip[2]], [from[0] + tip[0], from[1] + tip[1], from[2] + tip[2]]]);
    });
  }
  return quads;
}

function quadsGeometry(quads) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(quads.flat(2), 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(quads.flatMap(() => [0, 0, 1, 0, 1, 1, 0, 1]), 2));
  geometry.setIndex(quads.flatMap((_, index) => [0, 1, 2, 0, 2, 3].map((corner) => index * 4 + corner)));
  geometry.computeVertexNormals();
  return geometry;
}

export function palmPieces([x, z], seed) {
  const { trunk, crown } = PALM;
  const height = between(trunk.height, hash(seed, 1));
  const [sheathRadius, sheathLength] = crown.sheath;
  const top = [x, height + sheathLength, z];
  const fronds = Array.from({ length: crown.fronds }, (_, index) => frondQuads(top, (index / crown.fronds) * TAU + hash(seed + index, 2), between(crown.length, hash(seed + index, 5)), seed * 31 + index * 7)).flat();
  return [
    lathe(paintKey(trunk.color), [[trunk.base, 0], [trunk.bulge, height * 0.35], [trunk.top, height]], [x, 0, z], 12),
    post(paintKey(crown.sheathColor), sheathRadius, sheathLength, [x, height, z], 10, sheathRadius * 0.6),
    piece("frond", quadsGeometry(fronds)),
  ];
}
