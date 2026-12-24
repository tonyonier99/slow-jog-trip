import * as THREE from "three";
import { placeInstances } from "../city/instances.js";
import { hash } from "../city/planMath.js";
import { tuftGeometry, tuftMaterial } from "../city/riverTufts.js";
import { TUFTS } from "../city/riverDressConfig.js";
import { QUALITY } from "../quality.js";
import { buildLitter } from "../city/hillThicket.js";

const lerp = ([ax, az], [bx, bz], share) => [ax + (bx - ax) * share, az + (bz - az) * share];
const spanOf = ([ax, az], [bx, bz]) => Math.hypot(bx - ax, bz - az);
const pick = ([low, high], share) => low + (high - low) * share;

function tuft(at, height, seed, lift) {
  return { x: at[0], y: lift, z: at[1], scale: pick(height, hash(seed, TUFTS.salt + 2)), yaw: hash(seed, TUFTS.salt + 3) * Math.PI * 2, tint: TUFTS.tints[Math.floor(hash(seed, TUFTS.salt + 4) * TUFTS.tints.length)] };
}

function alongKerb([a, b], [d, c], band, seedBase, lift) {
  const width = spanOf(a, d);
  const count = Math.round(spanOf(a, b) * band.density);
  return Array.from({ length: count }, (_, index) => {
    const seed = seedBase + index * 3.17;
    const along = hash(seed, TUFTS.salt);
    const across = pick(band.band, hash(seed, TUFTS.salt + 1)) / Math.max(width, band.band[1]);
    return tuft(lerp(lerp(a, b, along), lerp(d, c, along), across), band.height, seed, lift);
  });
}

function edgeTufts(rings, band, lift) {
  return rings.flatMap((ring, index) => {
    const [a, b, c, d] = ring;
    const seed = Math.round(a[0] * 13 + a[1] * 7) + index;
    return [...alongKerb([a, b], [d, c], band, seed, lift), ...alongKerb([d, c], [a, b], band, seed + 0.5, lift)];
  });
}

function underTree([x, z], look, seedBase, lift) {
  const count = Math.round(Math.PI * look.radius * look.radius * look.density);
  return Array.from({ length: count }, (_, index) => {
    const seed = seedBase + index * 2.31;
    const reach = Math.sqrt(hash(seed, TUFTS.salt)) * look.radius;
    const turn = hash(seed, TUFTS.salt + 1) * Math.PI * 2;
    return tuft([x + Math.cos(turn) * reach, z + Math.sin(turn) * reach], look.height, seed, lift);
  });
}

const sidesOf = ([a, b, , d]) => [spanOf(a, b), spanOf(a, d)];

function scatter(ring, density, salt, make) {
  const [a, b, c, d] = ring;
  const [length, width] = sidesOf(ring);
  return Array.from({ length: Math.round(length * width * density) }, (_, index) => {
    const seed = Math.round(a[0] * 17 + a[1] * 3) + index * 2.93;
    const along = hash(seed, salt);
    return make(lerp(lerp(a, b, along), lerp(d, c, along), hash(seed, salt + 1)), seed);
  });
}

const brighter = (gain) => Object.assign(tuftMaterial(), { color: new THREE.Color().fromArray(gain) });

const tallGrass = ({ rings, density, height, tints }, lift) => rings.flatMap((ring) => scatter(ring, density, TUFTS.salt + 21, (at, seed) => ({ ...tuft(at, height, seed, lift), tint: tints[Math.floor(hash(seed, TUFTS.salt + 25) * tints.length)] })));

function leafSpots({ rings, density, cells, size, lift, tints, salt }) {
  return rings.flatMap((ring) => scatter(ring, density, salt, ([x, z], seed) => ({ x, z, y: lift + hash(seed, salt + 7) * 0.015, scale: pick(size, hash(seed, salt + 2)), yaw: hash(seed, salt + 3) * Math.PI * 2, layer: cells[Math.floor(hash(seed, salt + 4) * cells.length)], tint: tints[Math.floor(hash(seed, salt + 5) * tints.length)] })));
}

export function buildMedianTufts(walk, dress) {
  const group = new THREE.Group();
  if (!dress || !walk || !TUFTS.on || QUALITY.id === "low") return group;
  const trees = walk.trees.map(([x, z]) => [x, z]);
  const spots = [...edgeTufts(walk.median, dress.edge, dress.lift), ...trees.flatMap((at, index) => underTree(at, dress.under, Math.round(at[0] * 11 + at[1] * 5) + index, dress.lift))];
  const piece = { geometry: tuftGeometry(), material: tuftMaterial(), tinted: true, loaded: true };
  group.add(placeInstances([piece], spots, { range: dress.range }));
  if (dress.tall) group.add(placeInstances([{ ...piece, material: brighter(dress.tall.gain) }], tallGrass(dress.tall, dress.lift), { range: dress.range }));
  if (dress.leaves) group.add(buildLitter([dress.leaves, { ...dress.leaves, ...dress.leaves.thin }].flatMap(leafSpots), dress.leaves.look));
  return group;
}
