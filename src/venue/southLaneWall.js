import { beam, box, disc, piece, posed } from "../city/landmarkParts.js";
import { metricPlane } from "./chainLink.js";
import { LANE_DISC, LANE_STOP, LANE_TIPS, LANE_WALLS } from "./southLaneConfig.js";
import { barParts, baseParts, batterParts, outwardOf, postParts, postSpots } from "./outerWallParts.js";

export const segmentsOf = (points) => points.slice(1).map((point, index) => [points[index], point]);
export const lengthOf = ([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]);
export const yawOf = ([a, b]) => Math.atan2(-(b[1] - a[1]), b[0] - a[0]);

function styleOf({ style }) {
  if (!Object.hasOwn(LANE_WALLS, style)) throw new Error(`南側圍牆沒有「${style}」這種樣式`);
  return LANE_WALLS[style];
}

function ledgeParts(spots, yaw, normal, { ledge, batter, post }) {
  if (!ledge) return [];
  const depth = batter.top / 2 + ledge.out + post.size / 2;
  const shift = depth / 2 - post.size / 2;
  return spots.map(([x, z]) => posed(box(post.look, [post.size + 0.02, ledge.height, depth], [0, 0, 0]), { yaw, at: [x + normal[0] * shift, 0, z + normal[1] * shift] }));
}

function discParts(spots, yaw, normal, { post }) {
  const { every, radius, thick, drop, sides } = LANE_DISC;
  const out = post.size / 2 + thick / 2;
  return spots.filter((_, index) => index % every === 1).map(([x, z]) => posed(disc("laneDisc", radius, thick, [0, 0, 0], sides), { yaw, at: [x + normal[0] * out, post.height - drop, z + normal[1] * out] }));
}

function tipParts(segment, normal, { bars }) {
  const [a, b] = segment;
  const { reach, tilt, beam: rail } = LANE_TIPS;
  const yaw = yawOf(segment);
  const facing = normal[0] * Math.sin(yaw) + normal[1] * Math.cos(yaw) >= 0 ? 1 : -1;
  const panel = metricPlane(lengthOf(segment), reach).translate(0, reach / 2, 0).rotateX(facing * tilt).rotateY(yaw).translate((a[0] + b[0]) / 2, bars.to, (a[1] + b[1]) / 2);
  const [out, up] = [Math.sin(tilt) * reach, bars.to + Math.cos(tilt) * reach];
  const edge = beam("laneIron", [a[0] + normal[0] * out, up, a[1] + normal[1] * out], [b[0] + normal[0] * out, up, b[1] + normal[1] * out], [rail, rail]);
  return [piece("laneBars", panel), edge];
}

export function laneWallPieces(wall) {
  const style = styleOf(wall);
  return segmentsOf(wall.line).flatMap((segment) => {
    const normal = outwardOf(segment, wall.out);
    const spots = postSpots(segment, style.post.every);
    const yaw = yawOf(segment);
    return [
      ...baseParts(segment, style), ...batterParts(segment, style, normal), ...barParts(segment, style), ...postParts(segment, style, normal),
      ...ledgeParts(spots, yaw, normal, style), ...discParts(spots, yaw, normal, style), ...tipParts(segment, normal, style),
    ];
  });
}

export function laneWallStops(wall) {
  const { batter } = styleOf(wall);
  const shift = batter ? (batter.foot - batter.top) / 2 : 0;
  return segmentsOf(wall.line).flatMap((segment) => {
    const normal = outwardOf(segment, wall.out);
    return postSpots(segment, LANE_STOP.every).map(([x, z]) => ({ x: x + normal[0] * shift, z: z + normal[1] * shift, radius: LANE_STOP.radius }));
  });
}
