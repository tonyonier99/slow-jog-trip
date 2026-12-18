import { box } from "../city/landmarkParts.js";
import { letterPlate } from "./campusGroundsParts.js";
import { PARKING_GATE } from "./campusGroundsConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 76 條（體育館地下停車場入口）。
function sideWalls() {
  const { width, length, wall, opening } = PARKING_GATE;
  return [-1, 1].map((side) => box("concrete", [wall.thick, wall.height, length], [side * (width / 2 + wall.thick / 2), 0, opening.proud + length / 2]));
}

function mouth() {
  const { width, length, opening, lintel, floor } = PARKING_GATE;
  const front = opening.proud;
  return [
    box("darkStone", [width, opening.height, opening.deep], [0, 0, front - opening.deep / 2]),
    box("concrete", [width + lintel.over * 2, lintel.height, lintel.deep], [0, opening.height, front + lintel.out - lintel.deep / 2]),
    box(floor.material, [width, floor.thick, length], [0, 0, front + length / 2]),
    letterPlate("parkGate", front + lintel.out),
  ];
}

function pylon() {
  const { size, at } = PARKING_GATE.pylon;
  return [box("white", size, [at[0], 0, at[1]]), letterPlate("parkName", at[1] + size[2] / 2)];
}

export function parkingPieces() {
  return [...sideWalls(), ...mouth(), ...pylon()];
}
