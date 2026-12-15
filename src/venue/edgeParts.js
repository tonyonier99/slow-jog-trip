import { beam, box, posed } from "../city/landmarkParts.js";
import { segmentsOf } from "../city/planMath.js";
import { PALISADE, RAILING, WALK } from "./edgeConfig.js";
import { standBackPieces } from "./standBackCounty.js";

const yawOf = ([ax, az], [bx, bz]) => Math.atan2(-(bz - az), bx - ax);

function headingAt(points, index) {
  const [a, b] = index === 0 ? [points[0], points[1]] : [points[index - 1], points[index]];
  return yawOf(a, b);
}

function railRun({ points, lift }) {
  const { post, rails, pipe } = RAILING;
  const posts = points.map(([x, z], index) => posed(box("white", post, [0, 0, 0]), { yaw: headingAt(points, index), at: [x, lift, z] }));
  const pipes = segmentsOf(points).flatMap(([a, b]) => rails.map((height) => beam("steel", [a[0], lift + height, a[1]], [b[0], lift + height, b[1]], [pipe, pipe])));
  return [...posts, ...pipes];
}

function palisadeFrame({ from, to, posts }) {
  const { curb, post, rail, railLifts, height } = PALISADE;
  const yaw = yawOf(from, to);
  return [
    beam("concrete", [from[0], curb[1] / 2, from[1]], [to[0], curb[1] / 2, to[1]], [curb[0], curb[1]]),
    ...posts.map(([x, z]) => posed(box("steel", [post, height, post], [0, 0, 0]), { yaw, at: [x, curb[1], z] })),
    ...railLifts.map((lift) => beam("steel", [from[0], curb[1] + lift, from[1]], [to[0], curb[1] + lift, to[1]], [rail, rail])),
  ];
}

function kerbPieces(line) {
  const { width, height } = WALK.kerb;
  return segmentsOf(line).map(([a, b]) => beam("concrete", [a[0], height / 2, a[1]], [b[0], height / 2, b[1]], [width, height]));
}

export function edgePieces(edge) {
  if (!edge) return [];
  return [
    ...edge.rails.flatMap(railRun),
    ...(edge.palisade ? palisadeFrame(edge.palisade) : []),
    ...(edge.walk ? kerbPieces(edge.walk.kerb) : []),
    ...(edge.stand ? standBackPieces(edge.stand).map((item) => posed(item, { yaw: edge.stand.yaw, at: [edge.stand.x, 0, edge.stand.z] })) : []),
  ];
}
