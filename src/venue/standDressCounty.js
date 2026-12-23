import { box, plate, posed } from "../city/landmarkParts.js";
import { DRESS, DRESS_LOOK } from "./standDressConfig.js";
import { downpipe, openSpans } from "./standDressParts.js";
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
  return [
    box(material, [length, bar, bar], [middle, level + height - bar, depth]),
    ...rails.map((lift) => box(material, [length, bar, bar], [middle, level + lift, depth])),
    ...spread(posts, left + bar / 2, right - bar / 2).map((x) => box(material, [bar, height, bar], [x, level, depth])),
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
  const { side } = DRESSING.endBlock;
  return [
    ...downpipe(side * (total / 2 - DRESS.pipe.size), STYLE.base, STAND_DETAIL.frontFace, paintKey(DRESS_LOOK.pipe)),
  ];
}

export function countyDress(spec) {
  return [...centreFront(spec), ...baseJoints(spec), ...endBlock(spec), ...countyPorch(spec)];
}
