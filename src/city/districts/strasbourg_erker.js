import * as THREE from "three";
import { CITY } from "../cityConfig.js";
import { pushBox } from "../detailBuffers.js";
import { baysOf } from "../facadeLayout.js";
import { PALETTE, pushPlate, pushQuad, storeyFloor } from "./strasbourg_parts.js";

const ERKER = Object.freeze({
  minBays: 3,
  minLevels: 4,
  depth: 0.8,
  margin: 0.12,
  corbel: Object.freeze({ height: 0.6, depth: 0.5, inset: 0.25 }),
  topGap: 0.5,
  glass: Object.freeze({ inset: 0.32, low: 0.95, high: 2.4, out: 0.005 }),
  band: Object.freeze({ height: 0.14, out: 0.06 }),
  cap: Object.freeze({ rise: 1.1, inset: 0.22, back: 0.1 }),
  bodyMatch: 0.78,
});

function pushCap(buffers, frame, [from, to], top) {
  const { rise, inset, back } = ERKER.cap;
  const depth = ERKER.depth;
  const peak = top + rise;
  pushQuad(buffers, frame, [[from, top, depth], [to, top, depth], [to - inset, peak, back], [from + inset, peak, back]], [0, 1, 1], PALETTE.slate);
  pushQuad(buffers, frame, [[from, top, 0], [from, top, depth], [from + inset, peak, back], [from + inset, peak, back]], [-1, 1, 0], PALETTE.slate);
  pushQuad(buffers, frame, [[to, top, 0], [to, top, depth], [to - inset, peak, back], [to - inset, peak, back]], [1, 1, 0], PALETTE.slate);
}

export function pushErker(buffers, building, { edge, frame }, roll) {
  const bays = baysOf(edge.length);
  if (bays.count < ERKER.minBays || building.levels < ERKER.minLevels) return;
  const bay = roll < 0.5 ? 1 : bays.count - 2;
  const span = [bay * bays.width + ERKER.margin, (bay + 1) * bays.width - ERKER.margin];
  const [bottom, top] = [storeyFloor(1), storeyFloor(building.levels) - ERKER.topGap];
  const body = new THREE.Color(building.tone).multiplyScalar(ERKER.bodyMatch);
  const { corbel, glass, band } = ERKER;
  pushBox(buffers, frame, [span[0] + corbel.inset, span[1] - corbel.inset], [bottom - corbel.height, bottom], [0, corbel.depth], PALETTE.sandstone);
  pushBox(buffers, frame, span, [bottom, top], [0, ERKER.depth], body);
  for (let storey = 1; storey < building.levels; storey += 1) {
    const floor = storeyFloor(storey);
    const high = Math.min(floor + glass.high, top - band.height);
    pushPlate(buffers, frame, [span[0] + glass.inset, span[1] - glass.inset], [floor + glass.low, high], ERKER.depth + glass.out, PALETTE.glass);
    pushBox(buffers, frame, span, [floor + CITY.levelHeight * 0.02, floor + CITY.levelHeight * 0.02 + band.height], [0, ERKER.depth + band.out], PALETTE.sandstone);
  }
  pushCap(buffers, frame, span, top);
}
