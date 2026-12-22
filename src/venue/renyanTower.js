import { posed } from "../city/landmarkParts.js";
import { RENYAN } from "./renyanTowerConfig.js";
import { SIDES, faced, punchedWall } from "./renyanKit.js";
import { coping, northHouse, roofTanks, southHouse } from "./renyanCrown.js";
import { endFront, endNorth, endSouth } from "./renyanEnds.js";
import { renyanNorth } from "./renyanNorth.js";
import { coreOf, renyanSouth } from "./renyanSouth.js";

// 規則見 docs/技術規範.md 第 9 節第 175 條「第三輪」。
const HALF_TURN = Math.PI;

function endTower(fit, reach, side) {
  const [south, north] = RENYAN.ends.inset;
  const wide = fit.depth - south - north;
  const thick = fit.width / 2 - reach;
  const shift = (side * (south - north)) / -2;
  const front = endFront(wide, thick).map((item) => posed(item, { at: [shift, 0, 0] }));
  const centre = side * (reach + thick / 2);
  const slide = (pieces, dx) => pieces.map((item) => posed(item, { at: [dx, 0, 0] }));
  return [
    ...faced(front, (side * Math.PI) / 2, fit.width / 2),
    ...faced(slide(endNorth(), centre), 0, fit.depth / 2 - north),
    ...faced(slide(endSouth(thick, -side), -centre), HALF_TURN, fit.depth / 2 - south),
  ];
}

function brickWings(width, reach, roof) {
  const { base, floors, bays, glassHalf, shaftHalf, southHalf } = RENYAN;
  const pair = ([from, to]) => [[from, to], [-to, -from]];
  const north = [
    ...pair([glassHalf * width, reach]).flatMap((span) => punchedWall(span, [base, bays.storeys[1]], bays.storeys[1] * RENYAN.floor)),
    ...pair([shaftHalf * width, reach]).flatMap((span) => punchedWall(span, [bays.storeys[1], floors], roof)),
  ];
  const south = pair([southHalf * width, reach]).flatMap((span) => punchedWall(span, [base, floors], roof));
  return { north, south };
}

export function renyanTower(fit) {
  const { floor, floors, endShare, southHalf } = RENYAN;
  const roof = floor * floors;
  const reach = fit.width * (0.5 - endShare);
  const half = fit.depth / 2;
  const wings = brickWings(fit.width, reach, roof);
  return [
    coreOf(reach, fit.depth, roof),
    ...faced([...wings.south, ...renyanSouth(southHalf * fit.width, reach), ...southHouse()], HALF_TURN, half),
    ...faced([...wings.north, ...renyanNorth(fit.width, reach), ...northHouse()], 0, half),
    ...SIDES.flatMap((side) => endTower(fit, reach, side)),
    ...coping(reach, fit.depth, roof),
    ...roofTanks(fit.width, fit.depth, roof),
  ];
}
