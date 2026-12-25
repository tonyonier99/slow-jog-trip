import * as THREE from "three";
import { beam, box, lathe, metricGrid, piece, post } from "../city/landmarkParts.js";
import { KIT } from "./venueKitConfig.js";

const tube = (material, from, to, thick) => beam(material, from, to, [thick, thick]);

function body({ block: [wide, deep], height, stair }) {
  const [x0, x1, z0, z1] = [-wide / 2, wide / 2, -deep / 2, deep / 2];
  const wall = (from, to, facing) => metricGrid("whiteBrick", [[[from[0], 0, from[1]], [to[0], 0, to[1]]], [[from[0], height, from[1]], [to[0], height, to[1]]]], facing);
  const wedge = (z, facing) => metricGrid("whiteBrick", [[[x1, 0, z], [x1 + stair.run, 0, z]], [[x1, height, z], [x1 + stair.run, 0.01, z]]], facing);
  return [
    wall([x0, z1], [x1, z1], [0, 0, 1]),
    wall([x0, z0], [x1, z0], [0, 0, -1]),
    wall([x0, z0], [x0, z1], [-1, 0, 0]),
    wall([x1, z0], [x1, z1 - stair.width], [1, 0, 0]),
    wedge(z1, [0, 0, 1]),
    wedge(z1 - stair.width, [0, 0, -1]),
    box("whiteBrick", [wide, 0.02, deep], [0, height - 0.02, 0]),
  ];
}

function archGeometry(width, height) {
  const radius = width / 2;
  const outline = new THREE.Shape();
  outline.moveTo(-radius, 0);
  outline.lineTo(radius, 0);
  outline.lineTo(radius, height - radius);
  outline.absarc(0, height - radius, radius, 0, Math.PI, false);
  outline.lineTo(-radius, 0);
  return new THREE.ShapeGeometry(outline, 8);
}

function openings({ block: [wide, deep], arches: list, archProud, doors, windows, stair }) {
  const front = deep / 2;
  const shaped = list.flatMap((arch) =>
    [[front, 1], [front - stair.width, -1]].map(([z, facing]) => {
      const geometry = archGeometry(arch.width, arch.height);
      return piece("archDark", (facing < 0 ? geometry.rotateY(Math.PI) : geometry).translate(arch.at, 0, z + facing * archProud));
    }),
  );
  const door = doors.sills.map((sill) => box(doors.material, [doors.size[0], doors.size[1], archProud * 2], [doors.at, sill, front]));
  const panes = windows.sills.flatMap((sill) => windows.acrosses.map((z) => box(windows.material, [archProud * 2, windows.size[1], windows.size[0]], [-wide / 2, sill, z])));
  return [...shaped, ...door, ...panes];
}

function stairs({ block: [wide, deep], height, stair }) {
  const [tread, rise] = [stair.run / stair.count, height / stair.count];
  const across = deep / 2 - stair.width / 2;
  return Array.from({ length: stair.count }, (_, index) => box("whitewash", [tread, rise + stair.proud, stair.width - 2 * stair.inset], [wide / 2 + tread * (index + 0.5), height - rise * (index + 1), across]));
}

function fenceLine([from, to], rail) {
  const shares = Array.from({ length: rail.posts }, (_, index) => index / (rail.posts - 1));
  const at = (share) => from.map((value, axis) => value + (to[axis] - value) * share);
  const raised = ([x, y, z], up) => [x, y + up, z];
  return [
    ...[1, 0.5].map((share) => tube("steel", raised(from, rail.height * share), raised(to, rail.height * share), rail.bar)),
    ...shares.map((share) => box("steel", [rail.bar, rail.height, rail.bar], at(share))),
  ];
}

function rails({ block: [wide, deep], height, stair, rail }) {
  const [x0, x1, z0, z1] = [-wide / 2 + rail.inset, wide / 2, -deep / 2 + rail.inset, deep / 2 - rail.inset];
  const inner = deep / 2 - stair.width + rail.inset;
  const slope = (z) => [[x1, height, z], [x1 + stair.run, 0, z]];
  return [
    [[x0, height, z0], [x0, height, z1]], [[x0, height, z0], [x1, height, z0]], [[x0, height, z1], [x1, height, z1]], [[x1, height, z0], [x1, height, inner]], slope(z1), slope(inner),
  ].flatMap((line) => fenceLine(line, rail));
}

function pillar({ height, block: [, deep], pillar: spec }) {
  const { width, proud, foot, inset, slabs, groove } = spec;
  const slab = (height - foot) / slabs;
  const back = -deep / 2 - proud / 2;
  return [
    box("drumRed", [width - 2 * inset, height - foot, proud - inset], [0, foot, back]),
    ...Array.from({ length: slabs }, (_, index) => box("drumRed", [width, slab - groove, proud], [0, foot + index * slab, back])),
  ];
}

function bowl({ height, bowl: spec }) {
  const { count, reach, radius, high } = spec.legs;
  const legs = Array.from({ length: count }, (_, index) => (2 * Math.PI * index) / count).map((turn) => post("steel", radius, high, [Math.sin(turn) * reach, height, Math.cos(turn) * reach], 6));
  return [...legs, lathe("bronze", spec.profile, [0, height + high, 0])];
}

export function cauldronPieces() {
  const spec = KIT.cauldron;
  return [...body(spec), ...openings(spec), ...stairs(spec), ...rails(spec), ...pillar(spec), ...bowl(spec)];
}
