import { beam, box, piece, posed } from "../city/landmarkParts.js";
import { metricPlane } from "./chainLink.js";
import { GATE_PILLAR, GATE_POST, GUARD_HUT, PARKED_GATE, SCHOOL_BANNERS, SCHOOL_FENCE, SCHOOL_SIGN } from "./schoolFrontConfig.js";
import { hash } from "../city/planMath.js";
import { fenceSegments, inward } from "./schoolFrontPlan.js";
import { lowBarsSegment, panelSegment, pipeRailSegment, waveSegment } from "./schoolCoastWall.js";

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

function wallSegment([a, b], { wall, cap, color, capColor = "concrete" }) {
  return [beam(color, [a[0], wall[1] / 2, a[1]], [b[0], wall[1] / 2, b[1]], wall), beam(capColor, [a[0], wall[1] + cap[1] / 2, a[1]], [b[0], wall[1] + cap[1] / 2, b[1]], cap)];
}

const lowSegment = (segment) => wallSegment(segment, SCHOOL_FENCE.low);

// 見 docs/技術規範.md 第 9 節第 171 條「海岸路灰牆」。
// 單段 height 見 docs/技術規範.md 第 9 節第 171 條「第三輪：圍籬」。
const solidSegment = (segment, _index, { height }) => wallSegment(segment, height ? { ...SCHOOL_FENCE.solid, wall: Object.freeze([SCHOOL_FENCE.solid.wall[0], height]) } : SCHOOL_FENCE.solid);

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

const SEGMENTS = Object.freeze({ bars: barsSegment, low: lowSegment, planter: planterSegment, bed: bedSegment, solid: solidSegment, lowBars: lowBarsSegment, panel: panelSegment, wave: waveSegment, pipeRail: pipeRailSegment });

function bannerFace({ wide, top, pattern }) {
  const { low, thick } = SCHOOL_BANNERS;
  const { head, foot, block, proud } = SCHOOL_BANNERS.layout;
  const tall = top - low;
  const front = -(thick + proud) / 2;
  const layer = (color, [w, h], y, x = 0) => box(color, [w, h, proud], [x, y, front]);
  const halves = (block.split * (1 - block.inset * 2) * wide) - block.gap / 2;
  const blockX = (side) => side * (halves / 2 + block.gap / 2);
  return [
    layer(pattern.head, [wide, tall * head], tall * (1 - head)),
    ...(pattern.foot ? [layer(pattern.foot, [wide, tall * foot], 0)] : []),
    ...(pattern.block ? [-1, 1].map((side) => layer(pattern.block, [halves, tall * (block.high - block.low)], tall * block.low, blockX(side))) : []),
  ];
}

function bannerSpans(length, salt) {
  const { width, gap, high, patterns } = SCHOOL_BANNERS;
  const spans = [];
  for (let at = gap, index = 0; at < length - width[0]; index += 1) {
    const wide = Math.min(length - at - gap, width[0] + (width[1] - width[0]) * hash(salt + index, 3));
    spans.push({ at, wide, top: high[0] + (high[1] - high[0]) * hash(salt + index, 4), pattern: patterns[(salt + index) % patterns.length] });
    at += wide + gap;
  }
  return spans;
}

function bannerRun([a, b], salt) {
  const { low, thick, out, post } = SCHOOL_BANNERS;
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [dx, dz] = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  const [nx, nz] = inward([a, b]);
  const yaw = Math.atan2(-dz, dx);
  const spot = (along) => [a[0] + dx * along + nx * out, a[1] + dz * along + nz * out];
  return bannerSpans(length, salt).flatMap((span) => {
    const [x, z] = spot(span.at + span.wide / 2);
    const cloth = [box(span.pattern.body, [span.wide, span.top - low, thick], [0, 0, 0]), ...bannerFace(span)];
    return [...cloth.map((item) => posed(item, { yaw, at: [x, low, z] })), ...[span.at, span.at + span.wide].map((along) => posed(box("white", [post[0], post[1], post[0]], [0, 0, 0]), { yaw, at: [spot(along)[0], 0, spot(along)[1]] }))];
  });
}

export const fencePieces = (fence) => [...fenceSegments(fence).flatMap((segment, index) => SEGMENTS[fence.kind](segment, index, fence)), ...(fence.banners ? fenceSegments(fence).flatMap((segment, index) => bannerRun(segment, index * 7)) : [])];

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
  const local = [box(base.material, [width + base.grow * 2, base.height, depth + base.grow * 2], [0, 0, 0]), box("brick", [width, height - base.height, depth], [0, base.height, 0]), ...pillarJoints(GATE_PILLAR.size, base.height)];
  return local.map((item) => posed(item, { yaw, at: [at[0], 0, at[1]] }));
}

export function postPieces({ at, yaw }) {
  const { size, cap, material, capMaterial } = GATE_POST;
  const local = [box(material, size, [0, 0, 0]), box(capMaterial, [size[0] + cap, cap, size[2] + cap], [0, size[1], 0])];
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

// 規則見 docs/技術規範.md 第 9 節第 143 條（校門旁收起的門照 campus_9 是紅褐色木柵）。
function picketPieces({ from, to }, { height, width, every, thick, rail, rails, material }) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const yaw = Math.atan2(-(to[1] - from[1]), to[0] - from[0]);
  const count = Math.max(2, Math.round(length / every));
  const at = (share) => [from[0] + (to[0] - from[0]) * share, from[1] + (to[1] - from[1]) * share];
  const boards = Array.from({ length: count + 1 }, (_, index) => at(index / count)).map(([x, z]) => posed(box(material, [width, height, thick], [0, 0, 0]), { yaw, at: [x, 0, z] }));
  return [...boards, ...rails.map((y) => beam(material, [from[0], y, from[1]], [to[0], y, to[1]], rail))];
}

export function parkedPieces({ from, to }) {
  const { height, tube, clearance, stile, stand } = PARKED_GATE;
  if (PARKED_GATE.pickets) return picketPieces({ from, to }, PARKED_GATE.pickets);
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const yaw = Math.atan2(-(to[1] - from[1]), to[0] - from[0]);
  const panel = metricPlane(length, height - clearance - tube).rotateY(yaw).translate((from[0] + to[0]) / 2, clearance + (height - clearance) / 2, (from[1] + to[1]) / 2);
  const rail = (y) => beam("white", [from[0], y, from[1]], [to[0], y, to[1]], [tube, tube]);
  return [piece("bars", panel), rail(clearance), rail(height - tube), ...[from, to].map((point) => box("white", [stile, height, stile], [point[0], 0, point[1]])), box("concrete", stand, [to[0], 0, to[1]])];
}

export function signPieces({ at, yaw }) {
  const { panel, lift, leg, color } = SCHOOL_SIGN;
  const legs = [-1, 1].map((side) => box("metal", [leg[0], lift + panel[1] * 0.5, leg[0]], [side * (panel[0] / 2 - leg[1] / 2), 0, 0]));
  return [box(color, panel, [0, lift, 0]), ...legs].map((item) => posed(item, { yaw, at: [at[0], 0, at[1]] }));
}
