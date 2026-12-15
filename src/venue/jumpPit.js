import * as THREE from "three";
import { box, piece } from "../city/landmarkParts.js";
import { hash } from "../city/planMath.js";
import { JUMP_PIT, KIT } from "./venueKitConfig.js";
import { SAND_BED } from "./fieldWearConfig.js";
import { paintKey, rubberKey } from "./venueMaterials.js";

const SIDES = Object.freeze([-1, 1]);

function bump(x, z) {
  const { landing, dent, ripple, rakeEvery, rake } = JUMP_PIT.sand;
  const fromLanding = Math.hypot((x - landing[0]) / landing[1], z / landing[2]);
  const pocked = -dent * Math.exp(-fromLanding * fromLanding);
  const furrow = rake * Math.sin((z / rakeEvery) * Math.PI * 2);
  const cell = Math.floor(x * 2) * 31 + Math.floor(z * 2);
  return pocked + furrow + ripple * (hash(cell, 7) - 0.5);
}

const localUv = (geometry) => {
  const position = geometry.getAttribute("position");
  const uv = geometry.getAttribute("uv");
  for (let index = 0; index < uv.count; index += 1) uv.setXY(index, position.getX(index), position.getZ(index));
  return geometry;
};

function sandBed([length, width], level) {
  const { cells } = JUMP_PIT.sand;
  const geometry = new THREE.PlaneGeometry(length, width, cells[0], cells[1]).rotateX(-Math.PI / 2);
  const position = geometry.getAttribute("position");
  const heights = Array.from({ length: position.count }, (_, index) => {
    const [x, z] = [position.getX(index) + length / 2, position.getZ(index)];
    const edge = Math.min(x, length - x, width / 2 - Math.abs(z));
    return level + (edge > JUMP_PIT.sand.margin ? bump(x, z) : 0);
  });
  heights.forEach((y, index) => position.setY(index, y));
  geometry.translate(length / 2, 0, 0);
  localUv(geometry);
  geometry.computeVertexNormals();
  return piece("sand", geometry);
}

function spillFrame([length, width], ground) {
  const { reach, edgeLift } = SAND_BED.spill;
  const level = ground + edgeLift;
  const flat = (w, d, x, z) => piece("sand", localUv(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate(x, level, z)));
  return [
    ...SIDES.map((side) => flat(length + reach * 2, reach, length / 2, side * (width / 2 + reach / 2))),
    ...[-reach / 2, length + reach / 2].map((x) => flat(reach, width, x, 0)),
  ];
}

function rim(pit, lift) {
  const { width, height } = JUMP_PIT.rim;
  const [length, across] = pit;
  return [
    ...SIDES.map((side) => box("concrete", [length + width * 2, height, width], [length / 2, lift - height, side * (across / 2 + width / 2)])),
    ...[-width / 2, length + width / 2].map((x) => box("concrete", [width, height, across], [x, lift - height, 0])),
  ];
}

function takeoff(width, lift) {
  const { at, board, plasticine, frame, clay, thick, margin } = JUMP_PIT.takeoff;
  return [
    box(paintKey(frame), [board + plasticine + margin, thick, width + margin], [-at - (board - plasticine) / 2, lift - thick / 2, 0]),
    box("white", [board, thick, width], [-at - board / 2, lift, 0]),
    box(paintKey(clay), [plasticine, thick, width], [-at + plasticine / 2, lift, 0]),
  ];
}

export function longJump(item) {
  const { runway, width, pit, lift } = KIT.longJump;
  const strip = (material, size, x) => box(material, [size[0], 0.012, size[1]], [x, lift, 0]);
  return [
    strip(rubberKey(item.runwayColor), [runway, width], -runway / 2),
    ...SIDES.map((side) => box("white", [runway, 0.014, 0.05], [-runway / 2, lift, (side * width) / 2])),
    ...takeoff(width, lift + 0.002),
    ...rim(pit, lift + JUMP_PIT.rim.proud),
    sandBed(pit, lift + JUMP_PIT.sand.level),
    ...spillFrame(pit, lift),
  ];
}
