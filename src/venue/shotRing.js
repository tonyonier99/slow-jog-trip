import * as THREE from "three";
import { box, lathe, piece, posed } from "../city/landmarkParts.js";
import { SHOT_RING } from "./fieldWearConfig.js";
import { KIT } from "./venueKitConfig.js";

// 出處：docs/技術規範.md 第 9 節第 38 條（鉛球區）。
const { band, pad, board } = SHOT_RING;
const SEGMENTS = KIT.shotCircle.sides;

export const shotLevels = () => {
  const top = pad.base + band.proud;
  return Object.freeze({ pad: pad.base, top });
};

function rim(radius) {
  const { pad: level, top } = shotLevels();
  const outer = radius + band.thick;
  const profile = [[outer + band.depth, band.skirt], [outer, top - band.shoulder], [outer, top], [radius, top], [radius, level]];
  return lathe("white", profile, [0, 0, 0], SEGMENTS);
}

function stopBoard(radius) {
  const { top } = shotLevels();
  const span = board.arc / radius;
  const step = span / board.pieces;
  const middle = radius + board.width / 2;
  const length = 2 * (radius + board.width) * Math.sin(step / 2) * 1.02;
  return Array.from({ length: board.pieces }, (_, index) => {
    const angle = -span / 2 + step * (index + 0.5);
    const segment = box("white", [length, board.height, board.width], [0, top, 0]);
    return posed(segment, { yaw: angle, at: [middle * Math.sin(angle), 0, middle * Math.cos(angle)] });
  });
}

export function shotRing() {
  const { radius } = KIT.shotCircle;
  const level = shotLevels().pad;
  return [piece("concrete", new THREE.CylinderGeometry(radius, radius, level, SEGMENTS).translate(0, level / 2, 0)), rim(radius), ...stopBoard(radius)];
}
