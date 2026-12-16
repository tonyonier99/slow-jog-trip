import * as THREE from "three";
import { pushSolidBox } from "./detailBuffers.js";
import { BANK, WATERSIDE } from "./watersideConfig.js";

function placedStyle(span) {
  const placed = BANK.bridge.placed;
  if (!placed) return null;
  const beam = span.beams[Math.floor(span.beams.length / 2)];
  const mid = [(beam.a[0] + beam.b[0]) / 2, (beam.a[1] + beam.b[1]) / 2];
  return placed.list.find((look) => Math.hypot(look.near[0] - mid[0], look.near[1] - mid[1]) <= placed.reach)?.style ?? null;
}

export const styleOf = (span) => placedStyle(span) ?? BANK.bridge.styles?.[span.name] ?? null;

function postsAlong([from, to], step, post) {
  const count = Math.max(1, Math.round((to - from) / step));
  return Array.from({ length: count + 1 }, (_, index) => Math.min(from + ((to - from) * index) / count, to - post));
}

export function pushBarrierRail(buffers, frame, reach, centre, rail) {
  const tone = new THREE.Color(rail.color);
  const { base, height, bar, post, step } = rail;
  pushSolidBox(buffers, frame, reach, [height - bar, height], [centre - bar / 2, centre + bar / 2], tone);
  postsAlong(reach, step, post).forEach((s) => {
    pushSolidBox(buffers, frame, [s, s + post], [base, height], [centre - post / 2, centre + post / 2], tone);
    if (rail.plate) pushPlate(buffers, frame, s + post / 2, base, centre, rail.plate);
  });
}

function pushPlate(buffers, frame, s, base, centre, { size, height, color }) {
  pushSolidBox(buffers, frame, [s - size / 2, s + size / 2], [base, base + height], [centre - size / 2, centre + size / 2], new THREE.Color(color));
}

export function pushJoints(buffers, frame, [from, to], half, { width, lift, thick, color }) {
  const tone = new THREE.Color(color);
  [from, to].forEach((s) => pushSolidBox(buffers, frame, [s - width / 2, s + width / 2], [lift, lift + thick], [-half, half], tone));
}

export function pushBalusters(buffers, frame, [from, to], centre, balusters, tone) {
  const { top } = WATERSIDE.deck;
  const { spacing, width, height, cap, capColor } = balusters;
  for (let s = from + spacing / 2; s < to - width; s += spacing) pushSolidBox(buffers, frame, [s, s + width], [top, height], [centre - width / 2, centre + width / 2], tone);
  pushSolidBox(buffers, frame, [from, to], [height, height + cap.height], [centre - cap.width / 2, centre + cap.width / 2], new THREE.Color(capColor));
}
