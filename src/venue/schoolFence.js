import { beam, box, piece, posed } from "../city/landmarkParts.js";
import { metricPlane } from "./chainLink.js";
import { GATE_PILLAR, GUARD_HUT, PARKED_GATE, SCHOOL_BANNERS, SCHOOL_FENCE } from "./schoolFrontConfig.js";
import { hash } from "../city/planMath.js";
import { fenceSegments, inward } from "./schoolFrontPlan.js";

// 規則見 docs/技術規範.md 第 9 節第 41、54、57 條。
function postsOn([a, b]) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const count = Math.max(1, Math.round(length / SCHOOL_FENCE.postEvery));
  return Array.from({ length: count + 1 }, (_, index) => index / count).map((share) => [a[0] + (b[0] - a[0]) * share, a[1] + (b[1] - a[1]) * share]);
}

function barsSegment([a, b]) {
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

function lowSegment([a, b]) {
  const { wall, cap, color } = SCHOOL_FENCE.low;
  return [beam(color, [a[0], wall[1] / 2, a[1]], [b[0], wall[1] / 2, b[1]], wall), beam("concrete", [a[0], wall[1] + cap[1] / 2, a[1]], [b[0], wall[1] + cap[1] / 2, b[1]], cap)];
}

function planterSegment([a, b]) {
  const { wall, width, soil, color } = SCHOOL_FENCE.planter;
  const [nx, nz] = inward([a, b]);
  const shift = (point, by) => [point[0] + nx * by, point[1] + nz * by];
  const [a2, b2] = [shift(a, width), shift(b, width)];
  return [
    beam(color, [a[0], wall[1] / 2, a[1]], [b[0], wall[1] / 2, b[1]], wall),
    beam(color, [a2[0], wall[1] / 2, a2[1]], [b2[0], wall[1] / 2, b2[1]], wall),
    beam("soil", [(a[0] + a2[0]) / 2, soil / 2, (a[1] + a2[1]) / 2], [(b[0] + b2[0]) / 2, soil / 2, (b[1] + b2[1]) / 2], [width - wall[0], soil]),
  ];
}

function bedSegment([a, b]) {
  const { curb, color } = SCHOOL_FENCE.bed;
  return [beam(color, [a[0], curb[1] / 2, a[1]], [b[0], curb[1] / 2, b[1]], curb)];
}

const SEGMENTS = Object.freeze({ bars: barsSegment, low: lowSegment, planter: planterSegment, bed: bedSegment });

function bannerRun([a, b], salt) {
  const { low, high, width, gap, thick, out, post, colors } = SCHOOL_BANNERS;
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [dx, dz] = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  const [nx, nz] = inward([a, b]);
  const yaw = Math.atan2(-dz, dx);
  const spans = [];
  for (let at = gap, index = 0; at < length - width[0]; index += 1) {
    const wide = Math.min(length - at - gap, width[0] + (width[1] - width[0]) * hash(salt + index, 3));
    spans.push({ at, wide, top: high[0] + (high[1] - high[0]) * hash(salt + index, 4), color: colors[(salt + index) % colors.length] });
    at += wide + gap;
  }
  const spot = (along) => [a[0] + dx * along + nx * out, a[1] + dz * along + nz * out];
  return spans.flatMap(({ at, wide, top, color }) => {
    const [x, z] = spot(at + wide / 2);
    return [posed(box(color, [wide, top - low, thick], [0, 0, 0]), { yaw, at: [x, low, z] }), ...[at, at + wide].map((along) => posed(box("white", [post[0], post[1], post[0]], [0, 0, 0]), { yaw, at: [spot(along)[0], 0, spot(along)[1]] }))];
  });
}

export const fencePieces = (fence) => [...fenceSegments(fence).flatMap(SEGMENTS[fence.kind]), ...(fence.banners ? fenceSegments(fence).flatMap((segment, index) => bannerRun(segment, index * 7)) : [])];

function pillarJoints([width, height, depth], low) {
  const { every, columns, width: line, proud } = GATE_PILLAR.joints;
  const rows = Math.floor((height - low) / every);
  const shell = [width + proud * 2, line, depth + proud * 2];
  const courses = Array.from({ length: rows }, (_, index) => box("grout", shell, [0, low + every * (index + 1), 0]));
  const verticals = Array.from({ length: columns - 1 }, (_, index) => (index + 1) / columns - 0.5).flatMap((share) => [
    box("grout", [line, height - low, depth + proud * 2], [share * width, low, 0]),
    box("grout", [width + proud * 2, height - low, line], [0, low, share * depth]),
  ]);
  return [...courses, ...verticals];
}

export function pillarPieces({ at, yaw }) {
  const [width, height, depth] = GATE_PILLAR.size;
  const { base } = GATE_PILLAR;
  const local = [box("stone", [width + base.grow * 2, base.height, depth + base.grow * 2], [0, 0, 0]), box("brick", [width, height - base.height, depth], [0, base.height, 0]), ...pillarJoints(GATE_PILLAR.size, base.height)];
  return local.map((item) => posed(item, { yaw, at: [at[0], 0, at[1]] }));
}

export function hutPieces({ at, yaw }) {
  const [width, depth] = GUARD_HUT.size;
  const { base, glass, band, roof } = GUARD_HUT;
  const local = [
    box("concrete", [width, base, depth], [0, 0, 0]),
    box("glass", [width, glass, depth], [0, base, 0]),
    box(GUARD_HUT.color, [width, band, depth], [0, base + glass, 0]),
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
