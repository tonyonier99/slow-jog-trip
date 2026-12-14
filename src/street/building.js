import * as THREE from "three";
import { addClutter } from "./clutter.js";
import { addRooftop } from "./extras.js";
import { addGroundFloor, addUpperFloor } from "./facade.js";
import { box, cylinder } from "./mesh.js";
import { SHOP_ROOM } from "./shopRoom.js";
import { textPanel, verticalSign } from "./signs.js";
import { SIGN_COLORS, STREET } from "./streetConfig.js";

const WALL_THICKNESS = STREET.wallThickness;
const ROOF = Object.freeze({ pitchDeg: 24, thickness: 0.14, overhang: 0.7, parapetHeight: 0.5, parapetThickness: 0.2 });
const EAVE = Object.freeze({ depth: 1.0, thickness: 0.1, pitchDeg: 18 });
const SIDE_SIGN = Object.freeze({ width: 0.55, height: 2.4, thickness: 0.1, reach: 0.5, chance: 0.65 });
const LANTERN = Object.freeze({ radius: 0.2, stretch: 1.35, capRadius: 0.09, capHeight: 0.06, y: 2.25, reach: 0.35 });

const heightOf = (spec) => STREET.groundFloorHeight + (spec.floors - 1) * STREET.floorHeight;

function gabledRoof(group, spec, height, mats) {
  const pitch = THREE.MathUtils.degToRad(ROOF.pitchDeg);
  const run = spec.depth / 2 + ROOF.overhang;
  const slope = run / Math.cos(pitch);
  const rise = Math.tan(pitch) * run;
  [1, -1].forEach((side) => {
    const slab = box(mats.roofTiles, [spec.width + 0.3, ROOF.thickness, slope], [0, height + rise / 2, -spec.depth / 2 + (side * run) / 2]);
    slab.rotation.x = side * pitch;
    group.add(slab);
  });
}

function flatRoof(group, spec, height, mats) {
  const y = height + ROOF.parapetHeight / 2;
  const t = ROOF.parapetThickness;
  group.add(box(mats.concrete, [spec.width, ROOF.parapetHeight, t], [0, y, -t / 2]));
  group.add(box(mats.concrete, [spec.width, ROOF.parapetHeight, t], [0, y, -spec.depth + t / 2]));
  [-1, 1].forEach((side) => group.add(box(mats.concrete, [t, ROOF.parapetHeight, spec.depth], [(side * (spec.width - t)) / 2, y, -spec.depth / 2])));
}

function tiledEave(group, spec, mats) {
  const eave = box(mats.roofTiles, [spec.width, EAVE.thickness, EAVE.depth], [0, STREET.groundFloorHeight - 0.25, EAVE.depth / 2 - 0.05]);
  eave.rotation.x = THREE.MathUtils.degToRad(EAVE.pitchDeg);
  group.add(eave);
}

function sideSign(group, spec, random) {
  const colors = random.pick(SIGN_COLORS);
  const size = [SIDE_SIGN.width, SIDE_SIGN.height];
  const material = spec.locale.verticalSigns
    ? verticalSign(spec.shop.short, ...size, colors, spec.locale.font)
    : textPanel([spec.shop.short], ...size, colors, spec.locale.font, true);
  const x = random.pick([-1, 1]) * (spec.width / 2 - 0.4);
  const y = STREET.groundFloorHeight + SIDE_SIGN.height / 2 + 0.2;
  const sign = box(material, [SIDE_SIGN.width, SIDE_SIGN.height, SIDE_SIGN.thickness], [x, y, SIDE_SIGN.reach]);
  sign.rotation.y = Math.PI / 2;
  group.add(sign);
}

function lantern(group, mats, x) {
  const body = new THREE.Mesh(new THREE.SphereGeometry(LANTERN.radius, 20, 14), mats.lanternRed);
  body.scale.y = LANTERN.stretch;
  body.position.set(x, LANTERN.y, LANTERN.reach);
  body.castShadow = true;
  group.add(body);
  [-1, 1].forEach((side) => {
    const y = LANTERN.y + side * LANTERN.radius * LANTERN.stretch;
    group.add(cylinder(mats.darkMetal, LANTERN.capRadius, LANTERN.capHeight, [x, y, LANTERN.reach]));
  });
}

export function createBuilding(spec, mats, random) {
  const group = new THREE.Group();
  const height = heightOf(spec);
  const coreWidth = spec.width - WALL_THICKNESS * 2;
  const upperHeight = height - STREET.groundFloorHeight;
  const upperDepth = spec.depth - WALL_THICKNESS;
  const groundDepth = spec.depth - SHOP_ROOM.depth;
  group.add(box(mats.interior, [coreWidth, upperHeight, upperDepth], [0, STREET.groundFloorHeight + upperHeight / 2, -WALL_THICKNESS - upperDepth / 2]));
  group.add(box(mats.interior, [coreWidth, STREET.groundFloorHeight, groundDepth], [0, STREET.groundFloorHeight / 2, -SHOP_ROOM.depth - groundDepth / 2]));
  group.add(box(spec.wall, [spec.width, height, WALL_THICKNESS], [0, height / 2, -spec.depth + WALL_THICKNESS / 2]));
  [-1, 1].forEach((side) =>
    group.add(box(spec.wall, [WALL_THICKNESS, height, spec.depth], [(side * (spec.width - WALL_THICKNESS)) / 2, height / 2, -spec.depth / 2])),
  );
  addGroundFloor(group, spec, mats, random);
  for (let floor = 1; floor < spec.floors; floor += 1) addUpperFloor(group, spec, floor, mats, random);

  if (spec.style === "traditional") {
    gabledRoof(group, spec, height, mats);
    tiledEave(group, spec, mats);
    lantern(group, mats, random.pick([-1, 1]) * 1.35);
  } else {
    flatRoof(group, spec, height, mats);
    if (spec.clutter) addRooftop(group, spec, mats, random, height);
    if (random.chance(SIDE_SIGN.chance)) sideSign(group, spec, random);
  }
  if (spec.clutter) addClutter(group, spec, mats, random, height);
  return group;
}
