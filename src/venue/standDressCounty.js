import { box, metricGrid, plate, posed } from "../city/landmarkParts.js";
import { DRESS, DRESS_LOOK } from "./standDressConfig.js";
import { doorway, downpipe, onWall, openSpans } from "./standDressParts.js";
import { blocksOf, spread } from "./standDetailParts.js";
import { STAND_DETAIL } from "./standDetailConfig.js";
import { FLAG, STANDS } from "./venueKitConfig.js";
import { paintKey } from "./venueMaterials.js";
import { countyPorch } from "./standPorch.js";

const DEG = Math.PI / 180;
const HALF_TURN = Math.PI;
const SIDES = Object.freeze([-1, 1]);
const STYLE = STANDS.county;
const DRESSING = DRESS.county;

export function rustRail([left, right], level, depth) {
  const { height, bar, postEvery, rails, color } = DRESSING.rail;
  const material = paintKey(color);
  const length = right - left;
  const middle = (left + right) / 2;
  const posts = Math.max(2, Math.round(length / postEvery) + 1);
  const [low, high] = [level + rails[0], level + height - bar];
  return [
    box(material, [length, bar, bar], [middle, level + height - bar, depth]),
    ...rails.map((lift) => box(material, [length, bar, bar], [middle, level + lift, depth])),
    ...spread(posts, left + bar / 2, right - bar / 2).map((x) => box(material, [bar, height, bar], [x, level, depth])),
    metricGrid("railBars", [[[left, low, depth], [right, low, depth]], [[left, high, depth], [right, high, depth]]], [0, 0, -1]),
  ];
}

function centreFront(spec) {
  const front = spec.rows * STANDS.tread - STYLE.centre.depth;
  const half = spec.centre / 2;
  const { level, depth, slab, skin, proud } = DRESSING.walkway;
  const { size, lift } = DRESSING.openings;
  const stair = STYLE.stairs.width / 2;
  const span = half - stair;
  const openings = SIDES.flatMap((side) => blocksOf(side * (stair + span / 2), span, DRESSING.openings.count / 2).middles);
  const rails = openSpans(-half, half, [[-stair, stair]]);
  return [
    box("wallWhite", [spec.centre, level - slab, skin], [0, 0, front - skin / 2]),
    ...openings.map((x) => box(paintKey(DRESS_LOOK.recess), [size[0], size[1], proud], [x, lift, front - skin - proud / 2])),
    box("wallGrey", [spec.centre, slab, depth], [0, level - slab, front - depth / 2]),
    ...rails.flatMap((span) => rustRail(span, level, front - depth + DRESSING.rail.bar)),
    ...upperFace(spec.rows * STANDS.tread - STYLE.centre.depth * STYLE.centre.upperShare),
  ];
}

function upperFace(face) {
  const { flag, windows } = DRESSING.upper;
  return [
    plate("flag", FLAG.size, [flag.x, flag.lift + FLAG.size[1] / 2, face - flag.proud], HALF_TURN),
    ...windows.xs.map((x) => box("glassDoor", [windows.size[0], windows.size[1], windows.proud], [x, windows.lift, face - windows.proud / 2])),
  ];
}

function roofTop(spec) {
  const { height, thick, span, depth, overhang } = STYLE.roof;
  const centre = spec.rows * STANDS.tread - depth / 2 + STAND_DETAIL.county.roofLip - overhang / 2;
  const top = height + thick;
  const { height: rise, thick: wall } = DRESSING.parapet;
  const steel = paintKey(STAND_DETAIL.county.truss.color);
  const [front, back] = [centre - depth / 2, centre + depth / 2];
  return [
    ...[front + wall / 2, back - wall / 2].map((z) => box(steel, [span, rise, wall], [0, top, z])),
    ...SIDES.map((side) => box(steel, [wall, rise, depth], [side * (span / 2 - wall / 2), top, centre])),
    ...roofLamps(span, top + rise, front + wall / 2),
  ];
}

function roofLamps(span, level, z) {
  const { count, inset, post, head, tipDeg, glass } = DRESSING.roofLamps;
  const housing = paintKey(DRESS_LOOK.lampHousing);
  const lamp = [box(housing, head, [0, -head[1] / 2, 0]), box("lamp", [head[0] * 0.86, head[1] * 0.8, glass], [0, -head[1] * 0.4, -head[2] / 2 - glass / 2])];
  return spread(count, -span / 2 + inset, span / 2 - inset).flatMap((x) => [
    box(housing, [post[0], post[1], post[0]], [x, level, z]),
    ...lamp.map((item) => posed(item, { tip: -tipDeg * DEG, at: [x, level + post[1], z] })),
  ]);
}

function baseJoints(spec) {
  const total = spec.centre + 2 * spec.wing;
  const { every, width, proud } = DRESSING.joints;
  const count = Math.floor(total / every);
  return spread(count + 1, -total / 2 + every / 2, total / 2 - every / 2)
    .filter((x) => Math.abs(x) > STYLE.stairs.width / 2 + width)
    .map((x) => box(paintKey(DRESS_LOOK.recess), [width, STYLE.base, proud], [x, 0, STAND_DETAIL.frontFace - proud / 2]));
}

function endBlock(spec) {
  const total = spec.centre + 2 * spec.wing;
  const { side, door, inset } = DRESSING.endBlock;
  const x = side * (total / 2 - inset);
  return [
    ...doorway(x, onWall(STAND_DETAIL.frontFace), { leaf: paintKey(DRESS_LOOK.doorBrown), frame: "wallGrey", width: door[0], height: door[1] }),
    ...downpipe(side * (total / 2 - DRESS.pipe.size), STYLE.base, STAND_DETAIL.frontFace, paintKey(DRESS_LOOK.pipe)),
  ];
}

export function countyDress(spec) {
  return [...centreFront(spec), ...roofTop(spec), ...baseJoints(spec), ...endBlock(spec), ...countyPorch(spec)];
}
