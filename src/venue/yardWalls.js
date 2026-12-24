import { beam, box, posed } from "../city/landmarkParts.js";
import { pointsAlong, segmentsOf } from "../city/planMath.js";
import { YARD_WALLS } from "./meilunStreetside.js";

const yawOf = ([ax, az], [bx, bz]) => Math.atan2(-(bz - az), bx - ax);

function wallPieces(line, spec) {
  const { size: [thick, height], cap, body, top } = spec;
  return segmentsOf(line).flatMap(([a, b]) => [
    beam(body, [a[0], height / 2, a[1]], [b[0], height / 2, b[1]], [thick, height]),
    beam(top, [a[0], height + cap[1] / 2, a[1]], [b[0], height + cap[1] / 2, b[1]], cap),
  ]);
}

function tierPieces(line, { tiers }) {
  const foots = tiers.map((_, index) => tiers.slice(0, index).reduce((sum, { height }) => sum + height, 0));
  return segmentsOf(line).flatMap(([a, b]) => tiers.map(({ material, thick, height }, index) => beam(material, [a[0], foots[index] + height / 2, a[1]], [b[0], foots[index] + height / 2, b[1]], [thick, height])));
}

function postPieces(line, spec) {
  const { post, every, rails, pipe, body, rail } = spec;
  const yaw = yawOf(line[0], line[line.length - 1]);
  const posts = pointsAlong(line, every).map(([x, z]) => posed(box(body, post, [0, 0, 0]), { yaw, at: [x, 0, z] }));
  const bars = segmentsOf(line).flatMap(([a, b]) => rails.map((lift) => beam(rail, [a[0], lift, a[1]], [b[0], lift, b[1]], [pipe, pipe])));
  return [...posts, ...bars];
}

const doorEdges = (width, doors) => Array.from({ length: doors + 1 }, (_, index) => -width / 2 + (width * index) / doors);

function cabinetFace(spec, side) {
  const { box: [width, height, depth], doors, body, dark, plinth, seam, inset, vents, handle, proud } = spec;
  const z = side * (depth / 2 + proud / 2);
  const edges = doorEdges(width - inset * 2, doors);
  const [low, high] = [plinth + inset, height - inset];
  const seams = edges.map((x) => box(dark, [seam, high - low, proud], [x, low, z]));
  const rims = [low, high].map((y) => box(dark, [width - inset * 2, seam, proud], [0, y, z]));
  const leaf = (width - inset * 2) / doors;
  const slats = edges.slice(1).flatMap((x) => Array.from({ length: vents.count }, (_, index) => box(dark, [leaf * vents.share, vents.slat, proud], [x - leaf / 2, low + vents.from + index * vents.pitch, z])));
  const handles = edges.slice(1).map((x) => box(dark, handle, [x - inset, (low + high) / 2, side * (depth / 2 + handle[2] / 2)]));
  return [...seams, ...rims, ...slats, ...handles, box(body, [width + 0.02, seam, depth + 0.02], [0, high + seam, 0])];
}

function cabinetPieces([a, b], spec) {
  const { box: [width, height, depth], body, base, plinth, lid } = spec;
  const local = [
    box(base, [width + 0.1, plinth, depth + 0.1], [0, 0, 0]),
    box(body, [width, height - plinth, depth], [0, plinth, 0]),
    box(body, [width + lid[1] * 2, lid[0], depth + lid[1] * 2], [0, height, 0]),
    ...[-1, 1].flatMap((side) => cabinetFace(spec, side)),
  ];
  return local.map((item) => posed(item, { yaw: yawOf(a, b), at: [(a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2] }));
}

export function yardWallPieces({ line, kind }) {
  const spec = YARD_WALLS[kind];
  if (spec.tiers) return tierPieces(line, spec);
  if (spec.box) return cabinetPieces(line, spec);
  return spec.post ? postPieces(line, spec) : wallPieces(line, spec);
}
