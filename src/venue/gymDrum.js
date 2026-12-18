import * as THREE from "three";
import { box, lathe, piece, post } from "../city/landmarkParts.js";
import { GYM_DRUM } from "./campusLookConfig.js";
import { SKIN_KEYS as SKIN } from "./landmarkSkinConfig.js";
import { bandedBlock, bodyLevels } from "./gymSkin.js";

const range = (count) => Array.from({ length: Math.max(0, count) }, (_, index) => index);

export function drumLocal(fit) {
  const [x, z] = [GYM_DRUM.at[0] - fit.center[0], GYM_DRUM.at[1] - fit.center[1]];
  const facing = [Math.sin(fit.yaw), Math.cos(fit.yaw)];
  return [x * facing[1] - z * facing[0], x * facing[0] + z * facing[1]];
}

function ring(material, radius, [low, high], thick, at) {
  return lathe(material, [[radius, low], [radius, high], [radius - thick, high], [radius - thick, low], [radius, low]], at, GYM_DRUM.sides);
}

export function railTube(material, radius, [low, high], [x, y, z], sides) {
  const geometry = new THREE.CylinderGeometry(radius, radius, high - low, sides, 1, true);
  const uv = geometry.getAttribute("uv");
  const girth = 2 * Math.PI * radius;
  for (let index = 0; index < uv.count; index += 1) uv.setXY(index, uv.getX(index) * girth, uv.getY(index) * (high - low));
  return piece(material, geometry.translate(x, y + (low + high) / 2, z));
}

function storeyKit(radius, level, [x, z]) {
  const { slab, rail, planter, band } = GYM_DRUM;
  const edge = radius + slab.out;
  const floor = post(slab.material, edge, slab.thick, [x, level - slab.thick, z], GYM_DRUM.sides);
  const parapet = post(band.material, radius + band.out, band.height, [x, level, z], GYM_DRUM.sides);
  return GYM_DRUM.fine ? [
    parapet,
    floor,
    ring(planter.material, edge - rail.back, [0, planter.height], planter.width, [x, level, z]),
    railTube(rail.material, edge - rail.back, [planter.height, rail.height], [x, level, z], GYM_DRUM.sides),
  ] : [floor, parapet];
}

export function drumLevels() {
  const { height, ground, floor, crown } = GYM_DRUM;
  return range(Math.floor((height - ground) / floor) + 1).map((index) => ground + index * floor).filter((level) => level < height - crown.height);
}

export function gymDrum(at) {
  const { radius, height, ground, recess, sides, columns, crown } = GYM_DRUM;
  const [x, z] = at;
  const levels = drumLevels();
  const posts = range(columns.count).map((index) => (index / columns.count) * 2 * Math.PI);
  return [
    post(SKIN.shopfront, radius - recess, ground, [x, 0, z], sides),
    ...posts.map((angle) => post(columns.material, columns.radius, ground, [x + Math.sin(angle) * (radius - columns.radius), 0, z + Math.cos(angle) * (radius - columns.radius)], columns.sides)),
    post(SKIN.curtain, radius, height - ground, [x, ground, z], sides),
    ...levels.flatMap((level) => storeyKit(radius, level, at)),
    post(SKIN.stained, radius + crown.out, crown.height, [x, height - crown.height, z], sides),
  ];
}

export function drumLink(fit, at, side) {
  const { link } = GYM_DRUM;
  const from = Math.abs(at[0]);
  const span = fit.width / 2 - from;
  const back = -fit.depth / 2;
  const deep = at[1] - back;
  const centre = [side * (from + span / 2), back + deep / 2];
  return span <= 0 ? [] : [
    ...bandedBlock({ width: span, depth: deep, bottom: 0, top: link.height, levels: bodyLevels(drumLevels(), 0, link.height), at: centre }),
    box(SKIN.stained, [span, link.crown, deep], [centre[0], link.height, centre[1]]),
  ];
}
