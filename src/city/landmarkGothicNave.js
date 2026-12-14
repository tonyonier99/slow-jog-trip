import { GOTHIC_SHAPES } from "./landmarkGothicConfig.js";
import { lancet } from "./landmarkGothicOpenings.js";
import { BOTH, gableRoof, parapet, pinnacle, placed, range } from "./landmarkGothicKit.js";
import { beam, box, metricGrid } from "./landmarkParts.js";

const N = GOTHIC_SHAPES.nave;
const QUARTER_TURN = Math.PI / 2;
const bay = () => (N.to - N.from) / N.bays;
const bayMiddles = () => range(N.bays).map((index) => N.to - bay() * (index + 0.5));
const pierLines = () => range(N.bays - 1).map((index) => N.to - bay() * (index + 1));
const sideX = (side, offset) => N.axis + side * offset;

function bodies() {
  const length = N.to - N.from;
  const middle = (N.to + N.from) / 2;
  return [
    box("sandstone", [N.aisle.half * 2, N.aisle.height, length], [N.axis, 0, middle]),
    box("sandstone", [N.half * 2, N.height, length], [N.axis, 0, middle]),
    gableRoof("copper", [(N.half + N.eave) * 2, length], N.rise, [N.axis, N.height, middle]),
  ];
}

function aisleRoof(side) {
  const low = [sideX(side, N.aisle.half), N.aisle.height];
  const high = [sideX(side, N.half), N.aisle.height + N.aisle.rise];
  const row = ([x, y]) => [[x, y, N.from], [x, y, N.to]];
  return [
    metricGrid("copper", [row(low), row(high)], [side, 1, 0]),
    ...placed(parapet("carve", N.to - N.from), QUARTER_TURN, [sideX(side, N.aisle.half), N.aisle.height, (N.to + N.from) / 2]),
    ...placed(parapet("carve", N.to - N.from), QUARTER_TURN, [sideX(side, N.half), N.height, (N.to + N.from) / 2]),
  ];
}

function windows(side) {
  const yaw = side * QUARTER_TURN;
  return bayMiddles().flatMap((z) => [
    ...placed(lancet(N.clerestory), yaw, [sideX(side, N.half), N.clerestory.y, z]),
    ...placed(lancet(N.aisleWindow), yaw, [sideX(side, N.aisle.half), N.aisleWindow.y, z]),
  ]);
}

function pier(side, z) {
  const P = N.pier;
  const innerLength = P.split - N.aisle.half;
  const outerLength = P.out - P.split;
  const top = [sideX(side, (N.aisle.half + P.split) / 2), P.inner, z];
  return [
    box("sandstone", [innerLength, P.inner, P.width], [sideX(side, N.aisle.half + innerLength / 2), 0, z]),
    box("sandstone", [outerLength, P.outer, P.width], [sideX(side, P.split + outerLength / 2), 0, z]),
    box("carve", [outerLength + P.ledge, P.ledge / 2, P.width + P.ledge / 2], [sideX(side, P.split + outerLength / 2), P.outer, z]),
    ...pinnacle("carve", top, P.pinnacle),
    ...pinnacle("carve", [sideX(side, P.split + outerLength / 2), P.outer, z], P.pinnacle * N.topPinnacle),
    ...pinnacle("carve", [sideX(side, N.half), N.height, z], N.topPinnacle),
    ...N.flyers.map(({ from, to, size }) => beam("carve", [sideX(side, from[0]), from[1], z], [sideX(side, to[0]), to[1], z], size)),
  ];
}

export function nave() {
  return [
    ...bodies(),
    ...BOTH.flatMap((side) => [...aisleRoof(side), ...windows(side), ...pierLines().flatMap((z) => pier(side, z))]),
  ];
}
