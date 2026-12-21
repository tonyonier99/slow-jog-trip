import { beam, box, piece } from "../city/landmarkParts.js";
import { metricPlane } from "./chainLink.js";
import { metricShape } from "./courtSurface.js";
import { EAST_GATE } from "./eastGateConfig.js";

// 見 docs/技術規範.md 第 9 節第 179 條。
const ringOf = ([x0, z0, x1, z1]) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

function clipHalf(points, normal, limit) {
  const side = ([x, z]) => limit - (x * normal[0] + z * normal[1]);
  return points.flatMap((point, index) => {
    const next = points[(index + 1) % points.length];
    const [a, b] = [side(point), side(next)];
    const kept = a >= 0 ? [point] : [];
    if (a * b >= 0) return kept;
    const share = a / (a - b);
    return [...kept, [point[0] + (next[0] - point[0]) * share, point[1] + (next[1] - point[1]) * share]];
  });
}

function bandRing(area, normal, centre, width) {
  const upper = clipHalf(ringOf(area), normal, centre + width / 2);
  return clipHalf(upper, [-normal[0], -normal[1]], -(centre - width / 2));
}

function bandPieces(area) {
  const { look, origin, step, width, lifts } = EAST_GATE.bands;
  return [[Math.SQRT1_2, Math.SQRT1_2], [Math.SQRT1_2, -Math.SQRT1_2]].flatMap((normal, family) => {
    const dots = ringOf(area).map(([x, z]) => (x - origin[0]) * normal[0] + (z - origin[1]) * normal[1]);
    const first = Math.ceil(Math.min(...dots) / step);
    const last = Math.floor(Math.max(...dots) / step);
    const base = origin[0] * normal[0] + origin[1] * normal[1];
    return Array.from({ length: Math.max(0, last - first + 1) }, (_, index) => bandRing(area, normal, base + (first + index) * step, width))
      .filter((ring) => ring.length >= 3)
      .map((ring) => piece(look, metricShape(ring, lifts[family], 1)));
  });
}

function lawnPieces() {
  const { look, lift, rect, kerb } = EAST_GATE.lawn;
  const ring = ringOf(rect);
  const edges = ring.map((point, index) => [point, ring[(index + 1) % ring.length]]);
  return [piece(look, metricShape(ring, lift, 1)), ...edges.map(([a, b]) => beam(kerb.look, [a[0], kerb.height / 2, a[1]], [b[0], kerb.height / 2, b[1]], [kerb.width, kerb.height]))];
}

function crossingPieces() {
  const { x, z, bar, gap, rim, lift, thick } = EAST_GATE.crossing;
  const count = Math.floor((x[1] - x[0] - rim * 2 + gap) / (bar + gap));
  const depth = z[1] - z[0] - rim * 2;
  const stripes = Array.from({ length: count }, (_, index) => x[0] + rim + index * (bar + gap) + bar / 2).map((cx) => box("eastWhite", [bar, thick, depth], [cx, lift + thick, (z[0] + z[1]) / 2]));
  return [box("eastGreen", [x[1] - x[0], thick, z[1] - z[0]], [(x[0] + x[1]) / 2, lift, (z[0] + z[1]) / 2]), ...stripes];
}

function plazaPieces() {
  const { plaza, centreLine: line } = EAST_GATE;
  return [
    ...plaza.rects.map((area) => piece(plaza.look, metricShape(ringOf(area), plaza.lift, 1))),
    ...plaza.rects.flatMap(bandPieces),
    ...lawnPieces(),
    ...crossingPieces(),
    beam(line.look, [line.from[0], line.y, line.from[1]], [line.to[0], line.y, line.to[1]], [line.width, line.thick]),
  ];
}

function leafPieces([hx, hz], angle, direction) {
  const { width, height, kick, frame } = EAST_GATE.southLeaves;
  const [dx, dz] = [Math.cos(angle) * direction, Math.sin(angle) * direction];
  const end = [hx + dx * width, hz + dz * width];
  const yaw = Math.atan2(-dz, dx);
  const mid = [(hx + end[0]) / 2, (hz + end[1]) / 2];
  const rail = (y) => beam("wallIron", [hx, y, hz], [end[0], y, end[1]], [frame, frame]);
  const stile = ([x, z]) => beam("wallIron", [x, 0, z], [x, height, z], [frame, frame]);
  const barsHeight = height - kick - frame;
  return [
    piece("ironBars", metricPlane(width, barsHeight).rotateY(yaw).translate(mid[0], kick + barsHeight / 2, mid[1])),
    beam("wallIron", [hx, kick / 2, hz], [end[0], kick / 2, end[1]], [frame / 2, kick]),
    rail(kick),
    rail(height - frame / 2),
    stile([hx, hz]),
    stile(end),
  ];
}

function southPieces() {
  const { hinges, swing } = EAST_GATE.southLeaves;
  return hinges.flatMap((hinge, index) => leafPieces(hinge, swing[index], index === 0 ? 1 : -1));
}

function slatPieces() {
  const { look, line: [[x0, z0], [x1, z1]], height, board, gap, depth, post, every } = EAST_GATE.slats;
  const length = Math.hypot(x1 - x0, z1 - z0);
  const along = (share) => [x0 + (x1 - x0) * share, z0 + (z1 - z0) * share];
  const boards = Math.floor(height / (board + gap));
  const posts = Math.ceil(length / every) + 1;
  const rail = (index) => {
    const y = height - board / 2 - index * (board + gap);
    return beam(look, [x0, y, z0], [x1, y, z1], [depth, board]);
  };
  const upright = (index) => {
    const [x, z] = along(index / (posts - 1));
    return box(look, [post, height, post], [x, height / 2, z]);
  };
  return [...Array.from({ length: boards }, (_, index) => rail(index)), ...Array.from({ length: posts }, (_, index) => upright(index))];
}

function slatSolids() {
  const { line: [[x0, z0], [x1, z1]], stop } = EAST_GATE.slats;
  const length = Math.hypot(x1 - x0, z1 - z0);
  const [nx, nz] = [(-(z1 - z0) / length) * stop, ((x1 - x0) / length) * stop];
  return [[[x0 - nx, z0 - nz], [x1 - nx, z1 - nz], [x1 + nx, z1 + nz], [x0 + nx, z0 + nz]]];
}

const PIECES = Object.freeze({ south: southPieces, slats: slatPieces, plaza: plazaPieces });

export function eastGatePieces({ part }) {
  return PIECES[part]();
}

export function eastGateSolids({ part }) {
  if (part === "slats") return slatSolids();
  if (part !== "south") return [];
  const { hinges, swing, width, stop } = EAST_GATE.southLeaves;
  return hinges.map(([hx, hz], index) => {
    const direction = index === 0 ? 1 : -1;
    const [dx, dz] = [Math.cos(swing[index]) * direction, Math.sin(swing[index]) * direction];
    const [nx, nz] = [-dz * stop, dx * stop];
    const [ex, ez] = [hx + dx * width, hz + dz * width];
    return [[hx - nx, hz - nz], [ex - nx, ez - nz], [ex + nx, ez + nz], [hx + nx, hz + nz]];
  });
}

export function eastGatePoints({ part, at }) {
  if (part === "south") return [at];
  if (part === "slats") return EAST_GATE.slats.line;
  return EAST_GATE.plaza.rects.flatMap(ringOf);
}
