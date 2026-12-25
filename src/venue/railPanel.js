import { beam, piece } from "../city/landmarkParts.js";
import { metricPlane } from "./chainLink.js";

export function railPanel(p, q, { height, bar, material, bars }) {
  const run = Math.hypot(q[0] - p[0], q[2] - p[2]);
  const yaw = Math.atan2(-(q[2] - p[2]), q[0] - p[0]);
  const plane = metricPlane(run, height);
  const position = plane.getAttribute("position");
  const slope = (q[1] - p[1]) / run;
  for (let index = 0; index < position.count; index += 1) position.setY(index, position.getY(index) + position.getX(index) * slope);
  plane.rotateY(yaw).translate((p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + height / 2, (p[2] + q[2]) / 2);
  return [piece(bars, plane), beam(material, [p[0], p[1] + height, p[2]], [q[0], q[1] + height, q[2]], [bar, bar])];
}
