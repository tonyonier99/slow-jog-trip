import { coastRoadPoint } from "./coastLine.js";
import { CORNER_FANS } from "./coastWoodsConfig.js";

const rowOf = ([d, scale, along]) => Object.freeze({ spots: Object.freeze(along.map((s) => Object.freeze([...coastRoadPoint(s, d), scale]))) });
const rows = (...list) => Object.freeze(list.map(rowOf));

const CAMPUS = 7.4;
const PARK = -7.3;
export const COAST_COCONUT_ROWS = rows(
  [-7.5, 1.1, [-232, -238, -249, -258, -270, -281, -290.8, -302, -312.6, -320, -328, -334, -342]],
  [CAMPUS, 1.1, [4.2]],
  [CAMPUS, 1, [-43.3]],
  [CAMPUS, 1.1, [9.8, 47.4, 182.3]],
  [-7.4, 1.1, [-186, -210, -216.4]],
  [-30.4, 0.9, [-190.7, -200, -218.6, -239, -246.5]],
);

const FAN_ROWS = rows(
  [CAMPUS, 0.74, [16.3, 24, 30.4, 40, 52.5, 60, 64.5, 70.2, 79, 93.3, 98.4, 106]],
  [CAMPUS, 0.4, [-11.5, -19.1, -26.2]],
  [CAMPUS, 0.42, [-33.7]],
  [CAMPUS, 0.72, [-56.8, -64.7, -72, -78.2, -88, -95.6, -107.9, -114.4]],
  [PARK, 0.76, [7.9, 15.5, 23.2, 30.5, 38, 45.6, 53, 60.5, 68, 75.5, 83, 90.5, 98, 105.5, 112.5]],
  [CAMPUS, 0.7, [-121.6, -129.5, -135.5, -143.5, -150.5, -158, -165.7, -172.1, -178.8, -185.4]],
  [PARK, 0.76, [-13.6, -27, -34.3, -64.1, -71.1, -78.3]],
  [PARK, 0.7, [-87, -96.8, -102, -111, -120.6, -128, -136, -144, -152, -165, -171, -175.8, -196, -203, -368.5]],
  [-8.4, 0.3, [-226.9]],
);
export const COAST_FAN_ROWS = Object.freeze([...FAN_ROWS, CORNER_FANS]);
