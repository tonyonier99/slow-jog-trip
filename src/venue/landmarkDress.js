import { box } from "../city/landmarkParts.js";
import { LANDMARK_DRESS } from "./standDressConfig.js";
import { paintKey } from "./venueMaterials.js";

export function towerDress(fit, height) {
  const { tanks, tank, plinth, penthouse, penthouseAt, color } = LANDMARK_DRESS.tower;
  const material = paintKey(color);
  return [
    ...tanks.flatMap(([across, deep]) => [
      box("concrete", [tank[0] + plinth, plinth, tank[2] + plinth], [across * fit.width, height, deep * fit.depth]),
      box(material, tank, [across * fit.width, height + plinth, deep * fit.depth]),
    ]),
    box(material, [penthouse[0], penthouse[1], fit.depth * penthouse[2]], [penthouseAt[0] * fit.width, height, penthouseAt[1] * fit.depth]),
  ];
}
