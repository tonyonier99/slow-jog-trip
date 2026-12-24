import { posed } from "../city/landmarkParts.js";
import { GREY_HALL as HALL } from "./greyHallConfig.js";
import { block, glazing, skirtPieces } from "./greyHall.js";

const { depth, lane: LANE, wall } = HALL;
const flip = ([a, b]) => [depth - b, depth - a];

const pane = ({ s, y }, glass, z = 0) => glazing(flip(s), y, z, glass);

function windowPieces({ s: [a, b], y: [low, high] }) {
  const rim = 0.09;
  const bars = [[[a, b], [low - rim, low]], [[a, b], [high, high + rim]], [[a - rim, a], [low, high]], [[b, b + rim], [low, high]]];
  return [block(HALL.lit, flip([a, b]), [low, high], [-0.05, 0.02]), ...bars.map(([s, y]) => block(LANE.sash, flip(s), y, [-0.09, 0]))];
}

function framePieces({ s: [a, b], y: [low, high], thick, out }) {
  const bars = [[[a, b], [high - thick, high]], [[a, a + thick], [low, high]], [[b - thick, b], [low, high]]];
  return bars.map(([s, y]) => block(HALL.batten.material, flip(s), y, [-out, 0]));
}

const pierPieces = () => LANE.piers.map((s) => block(wall, flip([s, s + LANE.pier.width]), LANE.pier.y, [-LANE.pier.out, 0]));

export function greyLanePieces() {
  const { glass, walls, windows, frame, skirts } = LANE;
  const terrace = pane({ ...LANE.terrace }, HALL.glass, HALL.upper.wing.x[0]);
  const local = [
    ...pane(glass, HALL.glass),
    ...walls.map((s) => block(wall, flip(s), [0, glass.y[1]], [-0.12, 0])),
    ...windows.flatMap(windowPieces),
    ...framePieces(frame),
    ...pierPieces(),
    ...terrace,
    ...skirts.flatMap(({ s, ...rest }) => skirtPieces({ ...rest, x: flip(s) })),
  ];
  return local.map((item) => posed(item, { yaw: Math.PI / 2, at: [0, 0, depth] }));
}
