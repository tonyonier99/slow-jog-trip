import { frameOf, pushBox } from "../detailBuffers.js";
import { hash } from "../planMath.js";
import { pushSlope } from "./dadaocheng_shapes.js";
import { PALETTE, frontEdges, pick } from "./chishang_parts.js";

const AWNING = Object.freeze({ share: 0.7, top: 3.25, drop: 0.3, reach: 1.3, inset: 0.25, minFront: 4, arm: 0.05, armStep: 2.6, salts: Object.freeze({ show: 901, color: 902 }) });

function pushArms(buffers, frame, [from, to], { top, drop, reach, arm, armStep }) {
  const count = Math.max(2, Math.round((to - from) / armStep) + 1);
  for (let index = 0; index < count; index += 1) {
    const s = from + ((to - from - arm) * index) / (count - 1);
    pushBox(buffers, frame, [s, s + arm], [top - drop - arm, top - drop], [0, reach], PALETTE.steel);
  }
}

export function pushFrontAwning(buffers, building) {
  if (building.levels < 2 || hash(building.index, AWNING.salts.show) > AWNING.share) return;
  const [front] = frontEdges(building);
  if (front.length < AWNING.minFront) return;
  const frame = frameOf(front);
  const span = [AWNING.inset, front.length - AWNING.inset];
  const { top, drop, reach } = AWNING;
  pushSlope(buffers, frame, span, [0.02, top], [reach, top - drop], pick(PALETTE.tinRoofs, building.index, AWNING.salts.color));
  pushArms(buffers, frame, span, AWNING);
}
