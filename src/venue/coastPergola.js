import { post } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { PLAZA_LAMP } from "./coastPergolaConfig.js";

const LOW = QUALITY.id === "low";

export function plazaLampPieces([x, z]) {
  const { height, radius, foot, head, material } = PLAZA_LAMP;
  return [
    post(material, foot[0], foot[1], [x, 0, z], LOW ? 5 : 8, radius * 1.4),
    post(material, radius, height, [x, 0, z], LOW ? 4 : 6, radius * 0.8),
    post("lampGlass", head[0] * 0.45, head[1], [x, height, z], LOW ? 4 : 6, head[0] * 0.62),
    post(material, head[0] * 0.75, 0.12, [x, height + head[1], z], LOW ? 4 : 6, 0.03),
  ];
}
