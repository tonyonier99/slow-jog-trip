import { beam, piece, posed, post } from "../city/landmarkParts.js";
import { metricShape } from "./courtSurface.js";
import { COURT_FRAMES, COURT_LOOK, courtPoint, SCHOOL_COURTS } from "./schoolCourtConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 143 條（中庭：草地、紅磚路緣、碎石樹穴、亂石鋪面、石頭、紅柱玻璃廊）。
const edgesOf = (ring) => ring.map((point, index) => [point, ring[(index + 1) % ring.length]]);

function lawnPieces(frame, ring) {
  const world = ring.map((point) => courtPoint(frame, point));
  const { width, height, material } = COURT_LOOK.kerb;
  const kerbs = edgesOf(world).map(([a, b]) => beam(material, [a[0], height / 2, a[1]], [b[0], height / 2, b[1]], [width, height]));
  return [piece("courtLawn", metricShape(world, COURT_LOOK.lawnLift, 1)), ...kerbs];
}

function gravelPiece(frame, { at, radius, sides }) {
  const ring = Array.from({ length: sides }, (_, index) => {
    const angle = (index / sides) * Math.PI * 2;
    return courtPoint(frame, [at[0] + Math.cos(angle) * radius, at[1] + Math.sin(angle) * radius]);
  });
  return piece("courtGravel", metricShape(ring, COURT_LOOK.gravelLift, 1));
}

function rockPiece(frame, point, index) {
  const [x, z] = courtPoint(frame, point);
  const { material, radius, top, height, sides, turn } = COURT_LOOK.rock;
  return posed(post(material, radius, height, [0, 0, 0], sides, top), { yaw: index * turn, at: [x, 0, z] });
}

function walkPieces(frame, { from, to, depth }) {
  const { height, roof, column, every, sides, glass, columnPaint, roofPaint, sill, sillPaint, overhang, sillThick, pane } = COURT_LOOK.walk;
  const at = (point, y) => {
    const [x, z] = courtPoint(frame, point);
    return [x, y, z];
  };
  const middle = (point) => [point[0] + depth / 2, point[1]];
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const count = Math.max(1, Math.round(length / every));
  const stations = Array.from({ length: count + 1 }, (_, index) => [from[0], from[1] + ((to[1] - from[1]) * index) / count]);
  return [
    beam(roofPaint, at(middle(from), height + roof / 2), at(middle(to), height + roof / 2), [depth + overhang, roof]),
    beam(sillPaint, at(from, sill / 2), at(to, sill / 2), [sillThick, sill]),
    beam(glass, at(from, (height + sill) / 2), at(to, (height + sill) / 2), [pane, height - sill]),
    ...stations.map((point) => post(columnPaint, column, height, at(point, 0), sides)),
  ];
}

export function courtPieces(venueId) {
  return (SCHOOL_COURTS[venueId] ?? []).flatMap((court) => {
    const frame = COURT_FRAMES[court.frame];
    return [
      ...court.lawns.flatMap((ring) => lawnPieces(frame, ring)),
      ...court.gravel.map((spot) => gravelPiece(frame, spot)),
      ...court.flagstones.map((ring) => piece("flagstone", metricShape(ring.map((point) => courtPoint(frame, point)), COURT_LOOK.stoneLift, 1))),
      ...court.rocks.map((point, index) => rockPiece(frame, point, index)),
      ...court.walks.flatMap((walk) => walkPieces(frame, walk)),
    ];
  });
}
