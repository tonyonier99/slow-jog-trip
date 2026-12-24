import { box, posed } from "../city/landmarkParts.js";
import { YAW_ALONG, spot } from "../city/minquanFrame.js";

const STEPS = Object.freeze({ a: -32.3, from: 27.4, count: 8, run: 0.32, rise: 0.17, width: 1.1 });
const placed = (item, a, o) => {
  const [x, z] = spot(a, o);
  return posed(item, { yaw: Math.PI / 2 - YAW_ALONG, at: [x, 0, z] });
};

export const standEndPieces = () => Array.from({ length: STEPS.count }, (_, index) => placed(box("stairBlue", [STEPS.width, (index + 1) * STEPS.rise, STEPS.run], [0, 0, 0]), STEPS.a, STEPS.from + index * STEPS.run));
