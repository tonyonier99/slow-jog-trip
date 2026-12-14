import * as THREE from "three";
import { beam, box, lathe, metricGrid, piece, post } from "../city/landmarkParts.js";
import { KIT } from "./venueKitConfig.js";

const SIDES = Object.freeze([-1, 1]);
const tube = (material, from, to, thick) => beam(material, from, to, [thick, thick]);

function body({ base: [base, depth], top, height }) {
  const [bh, th] = [base / 2, top / 2];
  const face = (z) => metricGrid("whiteBrick", [[[-bh, 0, z], [bh, 0, z]], [[-th, height, z], [th, height, z]]], [0, 0, Math.sign(z)]);
  const slopeFace = (end) => metricGrid("whiteBrick", [[[end * bh, 0, -depth / 2], [end * bh, 0, depth / 2]], [[end * th, height, -depth / 2], [end * th, height, depth / 2]]], [end, 1, 0]);
  return [...SIDES.map((side) => face((side * depth) / 2)), ...SIDES.map(slopeFace), box("whiteBrick", [top, 0.02, depth], [0, height - 0.02, 0])];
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

function arches({ base: [, depth], arches: list, archProud }) {
  return SIDES.flatMap((face) =>
    list.flatMap((arch) =>
      SIDES.map((side) => {
        const geometry = archGeometry(arch.width, arch.height);
        const turned = face < 0 ? geometry.rotateY(Math.PI) : geometry;
        return piece("archDark", turned.translate(side * arch.at, arch.sill, face * (depth / 2 + archProud)));
      }),
    ),
  );
}

function stairs({ base: [base, depth], top, height, steps, rail }) {
  const run = (base - top) / 2;
  const [tread, rise] = [run / steps.count, height / steps.count];
  const edges = SIDES.map((side) => side * (depth / 2 - rail.inset));
  return SIDES.flatMap((end) => [
    ...Array.from({ length: steps.count }, (_, index) => box("whitewash", [tread, rise * (index + 1) + steps.proud, depth - 2 * steps.inset], [end * (base / 2 - tread * (index + 0.5)), 0, 0])),
    ...edges.flatMap((z) => [
      tube("steel", [end * (base / 2), rail.height, z], [end * (top / 2), height + rail.height, z], rail.bar),
      ...Array.from({ length: rail.posts }, (_, index) => {
        const share = index / (rail.posts - 1);
        return box("steel", [rail.bar, rail.height, rail.bar], [end * (base / 2 - run * share), height * share, z]);
      }),
    ]),
  ]);
}

function pillar({ height, base: [, depth], pillar: spec }) {
  const [width, proud] = [spec.width, spec.proud];
  const slab = (height - spec.foot) / spec.slabs;
  return [
    box("drumRed", [width - 2 * spec.inset, height - spec.foot, depth + 2 * proud - 2 * spec.inset], [0, spec.foot, 0]),
    ...Array.from({ length: spec.slabs }, (_, index) => box("drumRed", [width, slab - spec.groove, depth + 2 * proud], [0, spec.foot + index * slab, 0])),
  ];
}

function bowl({ height, bowl: spec }) {
  return [post("bronze", spec.stem[0], spec.stem[1], [0, height, 0], 16), lathe("bronze", spec.profile, [0, height + spec.stem[1], 0])];
}

function plinth({ base: [base, depth], curb }) {
  const [width, rise] = curb;
  return [
    ...SIDES.map((side) => box("whitewash", [base + 2 * curb[2], rise, width], [0, 0, side * (depth / 2 + curb[2] - width / 2)])),
    ...SIDES.map((side) => box("whitewash", [width, rise, depth + 2 * curb[2]], [side * (base / 2 + curb[2] - width / 2), 0, 0])),
  ];
}

export function cauldronPieces() {
  const spec = KIT.cauldron;
  return [...body(spec), ...arches(spec), ...stairs(spec), ...pillar(spec), ...bowl(spec), ...plinth(spec)];
}
