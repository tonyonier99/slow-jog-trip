import { beam, box, metricGrid } from "../city/landmarkParts.js";
import { STAND_DETAIL } from "./standDetailConfig.js";
import { paintKey } from "./venueMaterials.js";

const UP = Object.freeze([0, 1, 0]);

export const spread = (count, from, to) => Array.from({ length: count }, (_, index) => from + ((to - from) * index) / Math.max(1, count - 1));

export function blocksOf(centre, length, blocks) {
  const left = centre - length / 2;
  return {
    edges: Array.from({ length: blocks - 1 }, (_, index) => left + (length * (index + 1)) / blocks),
    middles: Array.from({ length: blocks }, (_, index) => left + (length * (index + 0.5)) / blocks),
  };
}

export function straightRail(length, centre, level, depth, { height, bar, postEvery }) {
  const posts = Math.max(2, Math.round(length / postEvery) + 1);
  return [
    box("white", [length, bar, bar], [centre, level + height, depth]),
    ...spread(posts, centre - length / 2, centre + length / 2).map((x) => box("white", [bar, height, bar], [x, level, depth])),
  ];
}

export function slopeRail(from, to, { height, bar }, posts) {
  const at = (share) => from.map((value, index) => value + (to[index] - value) * share);
  return [
    beam("white", [from[0], from[1] + height, from[2]], [to[0], to[1] + height, to[2]], [bar, bar]),
    ...spread(posts, 0, 1).map((share) => {
      const [x, y, z] = at(share);
      return box("white", [bar, height, bar], [x, y, z]);
    }),
  ];
}

const slopeAt = ({ riser, base, tread }, z) => base + (z / tread) * riser;

export function aisle(x, shape) {
  const { width, lift, stepsPerRow, treadShare, color, shade } = STAND_DETAIL.aisle;
  const [left, right] = [x - width / 2, x + width / 2];
  const corner = (side, rowShare) => [side, slopeAt(shape, rowShare * shape.tread) + lift, rowShare * shape.tread];
  const band = (material, from, to) => metricGrid(material, [[corner(left, from), corner(right, from)], [corner(left, to), corner(right, to)]], UP);
  const unit = 1 / stepsPerRow;
  const bands = Array.from({ length: shape.rows * stepsPerRow }, (_, index) => {
    const from = index * unit;
    return [band(paintKey(color), from, from + unit * treadShare), band(paintKey(shade), from + unit * treadShare, from + unit)];
  }).flat();
  const run = shape.rows * shape.tread;
  const rail = STAND_DETAIL.handrail;
  const posts = Math.max(2, Math.round(run / rail.postEvery) + 1);
  return [...bands, ...slopeRail([x, slopeAt(shape, 0), 0], [x, slopeAt(shape, run), run], rail, posts)];
}
