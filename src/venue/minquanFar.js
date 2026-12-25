import * as THREE from "three";
import { YAW_ALONG } from "../city/minquanFrame.js";
import { beam, box, posed } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { chainLinkMaterial, metricPlane } from "./chainLink.js";
import { FAR_BARS, YARD_STEPS } from "./minquanSchoolConfig.js";
import { hiddenBeyond } from "./schoolFine.js";

const STONE = "stainWall";
const PIPE = "columnGrey";

export function farBars() {
  if (QUALITY.id === "low") return [];
  const { line: [a, b], foot, height, color, look, view } = FAR_BARS;
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const geometry = metricPlane(length, height).rotateY(Math.atan2(-(b[1] - a[1]), b[0] - a[0])).translate((a[0] + b[0]) / 2, foot + height / 2, (a[1] + b[1]) / 2);
  return [hiddenBeyond(new THREE.Mesh(geometry, chainLinkMaterial(color, look, "minquan-dorm-bars")), view)];
}

export function yardStepPieces() {
  if (QUALITY.id === "low") return [];
  const { spots, width, count, tread, rise, rail, pipe } = YARD_STEPS;
  const steps = Array.from({ length: count }, (_, index) => box(STONE, [width, rise * (index + 1), tread], [0, 0, index * tread]));
  const rails = [-1, 1].flatMap((side) => {
    const x = (side * width) / 2;
    const [low, high] = [[x, rail, 0], [x, rail + rise * count, tread * (count - 1)]];
    return [beam(PIPE, low, high, [pipe, pipe]), box(PIPE, [pipe, rail, pipe], [x, 0, 0]), box(PIPE, [pipe, rail + rise * count, pipe], [x, 0, tread * (count - 1)])];
  });
  return spots.flatMap((at) => [...steps, ...rails].map((item) => posed(item, { yaw: Math.PI / 2 - YAW_ALONG + Math.PI, at: [at[0], 0, at[1]] })));
}
