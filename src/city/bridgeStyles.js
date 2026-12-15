import * as THREE from "three";
import { pushSolidBox } from "./detailBuffers.js";
import { BANK, WATERSIDE } from "./watersideConfig.js";

export const styleOf = (span) => BANK.bridge.styles?.[span.name] ?? null;

function postsAlong([from, to], step, post) {
  const count = Math.max(1, Math.round((to - from) / step));
  return Array.from({ length: count + 1 }, (_, index) => Math.min(from + ((to - from) * index) / count, to - post));
}

export function pushBarrierRail(buffers, frame, reach, centre, rail) {
  const tone = new THREE.Color(rail.color);
  const { base, height, bar, post, step } = rail;
  pushSolidBox(buffers, frame, reach, [height - bar, height], [centre - bar / 2, centre + bar / 2], tone);
  postsAlong(reach, step, post).forEach((s) => pushSolidBox(buffers, frame, [s, s + post], [base, height], [centre - post / 2, centre + post / 2], tone));
}

export function pushBalusters(buffers, frame, [from, to], centre, balusters, tone) {
  const { top } = WATERSIDE.deck;
  const { spacing, width, height, cap, capColor } = balusters;
  for (let s = from + spacing / 2; s < to - width; s += spacing) pushSolidBox(buffers, frame, [s, s + width], [top, height], [centre - width / 2, centre + width / 2], tone);
  pushSolidBox(buffers, frame, [from, to], [height, height + cap.height], [centre - cap.width / 2, centre + cap.width / 2], new THREE.Color(capColor));
}
