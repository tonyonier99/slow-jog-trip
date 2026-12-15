import { beam, box, piece, posed } from "../city/landmarkParts.js";
import { metricPlane } from "./chainLink.js";
import { GATE_PILLAR, GUARD_HUT, PARKED_GATE, SCHOOL_FENCE } from "./schoolFrontConfig.js";
import { fenceSegments } from "./schoolFrontPlan.js";

// 規則見 docs/技術規範.md 第 9 節第 41 條。
function postsOn([a, b]) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const count = Math.max(1, Math.round(length / SCHOOL_FENCE.postEvery));
  return Array.from({ length: count + 1 }, (_, index) => index / count).map((share) => [a[0] + (b[0] - a[0]) * share, a[1] + (b[1] - a[1]) * share]);
}

function segmentPieces([a, b]) {
  const { curb, height, post, rail } = SCHOOL_FENCE;
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const yaw = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
  const top = curb[1] + height;
  const panel = metricPlane(length, height - rail * 2).rotateY(yaw).translate((a[0] + b[0]) / 2, curb[1] + height / 2, (a[1] + b[1]) / 2);
  return [
    beam("concrete", [a[0], curb[1] / 2, a[1]], [b[0], curb[1] / 2, b[1]], [curb[0], curb[1]]),
    piece("bars", panel),
    ...[curb[1] + rail / 2, top - rail / 2].map((y) => beam("white", [a[0], y, a[1]], [b[0], y, b[1]], [rail, rail])),
    ...postsOn([a, b]).map(([x, z]) => posed(box("white", [post, height, post], [0, 0, 0]), { yaw, at: [x, curb[1], z] })),
  ];
}

export const fencePieces = (fence) => fenceSegments(fence).flatMap(segmentPieces);

export function pillarPieces({ at, yaw, plate }) {
  const [width, height, depth] = GATE_PILLAR.size;
  const { cap } = GATE_PILLAR;
  const [plateWide, plateTall, plateThick] = GATE_PILLAR.plate.size;
  const face = plate ? [box("white", [plateThick, plateTall, plateWide], [width / 2 + plateThick / 2, GATE_PILLAR.plate.lift, 0])] : [];
  const local = [box("salmon", [width, height, depth], [0, 0, 0]), box("concrete", [width + cap.out * 2, cap.thick, depth + cap.out * 2], [0, height, 0]), ...face];
  return local.map((item) => posed(item, { yaw, at: [at[0], 0, at[1]] }));
}

export function hutPieces({ at, yaw }) {
  const [width, depth] = GUARD_HUT.size;
  const { base, glass, band, roof } = GUARD_HUT;
  const local = [
    box("concrete", [width, base, depth], [0, 0, 0]),
    box("glass", [width, glass, depth], [0, base, 0]),
    box("salmon", [width, band, depth], [0, base + glass, 0]),
    box("concrete", [width + roof.out * 2, roof.thick, depth + roof.out * 2], [0, base + glass + band, 0]),
  ];
  return local.map((item) => posed(item, { yaw, at: [at[0], 0, at[1]] }));
}

export function parkedPieces({ from, to }) {
  const { height, tube, clearance, stile, stand } = PARKED_GATE;
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const yaw = Math.atan2(-(to[1] - from[1]), to[0] - from[0]);
  const panel = metricPlane(length, height - clearance - tube).rotateY(yaw).translate((from[0] + to[0]) / 2, clearance + (height - clearance) / 2, (from[1] + to[1]) / 2);
  const rail = (y) => beam("white", [from[0], y, from[1]], [to[0], y, to[1]], [tube, tube]);
  return [piece("bars", panel), rail(clearance), rail(height - tube), ...[from, to].map((point) => box("white", [stile, height, stile], [point[0], 0, point[1]])), box("concrete", stand, [to[0], 0, to[1]])];
}
