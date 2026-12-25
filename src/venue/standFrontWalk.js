import { beam, box, metricGrid } from "../city/landmarkParts.js";
import { STAND_BACK } from "./standBackConfig.js";
import { paintKey } from "./venueMaterials.js";

const FACE = STAND_BACK.face;
const LOW = 0.02;

function rampWall({ high, low, far, top, wall }) {
  const { thick, color } = wall;
  const material = paintKey(color);
  const [near, out] = [far - thick, far];
  const [y0, y1] = [top + wall.high, wall.low];
  const side = (z, face) => metricGrid(material, [[[high, 0, z], [low, 0, z]], [[high, y0, z], [low, y1, z]]], [0, 0, face]);
  const cap = metricGrid(material, [[[high, y0, near], [low, y1, near]], [[high, y0, out], [low, y1, out]]], [0, 1, 0]);
  return [side(near, -1), side(out, 1), cap, box(material, [thick, y0, thick], [high, 0, far - thick / 2]), box(material, [thick, y1, thick], [low, 0, far - thick / 2])];
}

function rampOf({ side, reach, width, kerb, wall }, top) {
  const { deck, podium } = STAND_BACK.steps;
  const [near, far] = [FACE + podium - width, FACE + podium];
  const [high, low] = [side * deck, side * (deck + reach)];
  return [
    metricGrid("concrete", [[[high, top, near], [low, LOW, near]], [[high, top, far], [low, LOW, far]]], [0, 1, 0]),
    ...[[near, -1], [far, 1]].map(([z, face]) => metricGrid("concrete", [[[high, 0, z], [low, 0, z]], [[high, top, z], [low, LOW, z]]], [0, 0, face])),
    ...(wall ? rampWall({ high, low, far, top, wall }) : [beam("concrete", [high, top + kerb[1] / 2, far], [low, kerb[1] / 2, far], kerb)]),
  ];
}

export const rampPieces = (top) => STAND_BACK.ramps.flatMap((ramp) => rampOf(ramp, top));

export function vendingPieces(floor) {
  const { x, z, size: [wide, high, deep], front, body, window, tray } = STAND_BACK.vending;
  const face = z + deep / 2;
  return [
    box(paintKey(body), [wide, high, deep], [x, floor, z]),
    box("frameRed", [wide - 0.06, high - 0.08, 0.03], [x, floor + 0.04, face + 0.015]),
    box(front, window.size, [x + window.shift, floor + window.lift, face + 0.03]),
    box("archDark", tray.size, [x, floor + tray.lift, face + 0.03]),
  ];
}
