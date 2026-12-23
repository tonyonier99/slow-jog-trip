import { beam, box, disc, post, posed } from "../city/landmarkParts.js";
import { EAST_CORNER } from "./eastRingConfig.js";

const segmentsOf = (points) => points.slice(1).map((point, index) => [points[index], point]);
const QUARTER = Math.PI / 2;

function wallAlong([a, b], { look, cap, height, thick }) {
  const top = height + cap / 2;
  return [
    beam(look, [a[0], height / 2, a[1]], [b[0], height / 2, b[1]], [thick, height]),
    beam("eastOldWall", [a[0], top, a[1]], [b[0], top, b[1]], [thick + cap, cap]),
  ];
}

function solidAlong([a, b], thick) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [nx, nz] = [(-(b[1] - a[1]) / length) * (thick / 2), ((b[0] - a[0]) / length) * (thick / 2)];
  return [[a[0] - nx, a[1] - nz], [b[0] - nx, b[1] - nz], [b[0] + nx, b[1] + nz], [a[0] + nx, a[1] + nz]];
}

const squareAt = ([x, z], half) => [[x - half, z - half], [x + half, z - half], [x + half, z + half], [x - half, z + half]];

function polePieces({ at: [x, z], radius, height, bands }) {
  const { from, each, count } = bands;
  const stripes = Array.from({ length: count }, (_, index) => post(index % 2 ? "eastStripe" : "eastPanel", radius * 1.08, each, [x, from + index * each, z], 12));
  return [post("eastSteel", radius, height, [x, 0, z], 12, radius * 0.7), ...stripes];
}

const lidPiece = ({ at: [x, z], radius }) => [["eastKerb", 1, 0.03], ["eastLidIron", 0.86, 0.06]].map(([look, share, thick]) => posed(disc(look, radius * share, thick, [0, 0, 0], 28), { tip: QUARTER, at: [x, EAST_CORNER.lidLift, z] }));

export function cornerPieces() {
  const { wall, pillar, poles, lids } = EAST_CORNER;
  const { at: [x, z], size, look } = pillar;
  return [
    ...segmentsOf(wall.line).flatMap((segment) => wallAlong(segment, wall)),
    box(look, size, [x, 0, z]),
    box("eastOldWall", [size[0] + wall.cap, wall.cap, size[2] + wall.cap], [x, size[1], z]),
    ...poles.flatMap(polePieces),
    ...lids.flatMap(lidPiece),
  ];
}

export function cornerSolids() {
  const { wall, pillar, poles } = EAST_CORNER;
  return [...segmentsOf(wall.line).map((segment) => solidAlong(segment, wall.thick)), squareAt(pillar.at, pillar.size[0] / 2), ...poles.map(({ at, radius }) => squareAt(at, radius))];
}
