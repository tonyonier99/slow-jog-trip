import { box, metricGrid } from "../city/landmarkParts.js";
import { openSpans } from "./standDressParts.js";
import { FCU_STAND, rowDepth, rowTop } from "./fcuStandConfig.js";
import { SIDES, flank, flat, front, lookOf, slab, slopingRail } from "./fcuStandParts.js";
import { spread } from "./standDetailParts.js";

// 見 docs/技術規範.md 第 9 節第 198 條「看台座位」。
const { seats, deck, half, depth, parapet, centre, vomitories, rail } = FCU_STAND;
const TOP = rowTop(seats.rows - 1);
const landing = rowTop(seats.low - 1);
const hatch = (x) => [x - vomitories.width / 2, x + vomitories.width / 2];

const inHatch = (row) => row >= vomitories.rows[0] && row < vomitories.rows[1];
const wingOf = (side, row) => {
  const inner = row < seats.low ? seats.inner : seats.outer;
  return side < 0 ? [-half, -inner] : [inner, half];
};

function wingRow(side, row) {
  const [left, right] = wingOf(side, row);
  const spans = inHatch(row) ? openSpans(left, right, vomitories.at.filter((x) => x * side > 0).map(hatch)) : [[left, right]];
  const near = rowDepth(row);
  const far = row === seats.rows - 1 ? depth : near + seats.tread;
  return spans.flatMap((span) => [front("rise", span, [rowTop(row) - seats.riser, rowTop(row)], near), flat("step", span, rowTop(row), [near, far])]);
}

function stepped(look, x, [first, last], floor, facing) {
  return Array.from({ length: last - first }, (_, index) => first + index).map((row) => flank(look, x, [rowDepth(row), rowDepth(row) + seats.tread], [floor, rowTop(row)], facing));
}

function wing(side) {
  const outer = side * half;
  const inner = side * seats.outer;
  const [from, to] = side < 0 ? [-half, -seats.outer] : [seats.outer, half];
  const wallTop = TOP + parapet.height;
  return [
    ...Array.from({ length: seats.rows }, (_, row) => wingRow(side, row)).flat(),
    ...stepped("rise", outer, [0, seats.rows], deck, side),
    ...stepped("rise", inner, [seats.low, seats.rows], landing, -side),
    slab("rise", [from, to], [deck, wallTop], [depth, depth + parapet.thick]),
    metricGrid(lookOf("wall"), [[[from, 0, depth + parapet.thick], [to, 0, depth + parapet.thick]], [[from, deck, depth + parapet.thick], [to, deck, depth + parapet.thick]]], [0, 0, 1]),
    metricGrid(lookOf("wall"), [[[inner, landing, rowDepth(seats.low)], [inner, landing, centre.wall]], [[inner, landing + 1, rowDepth(seats.low)], [inner, TOP + 1, centre.wall]]], [-side, 0, 0]),
    ...slopingRail([outer, rowTop(0), rowDepth(0)], [outer, TOP, rowDepth(seats.rows - 1)], vomitories.rail, centre.posts),
  ];
}

function vomitory(x) {
  const [first, last] = vomitories.rows;
  const [near, far] = [rowDepth(first), rowDepth(last)];
  const [doorWide, doorHigh] = vomitories.door;
  const sides = hatch(x);
  return [
    flat("step", sides, landing, [near, far]),
    ...sides.flatMap((at, index) => stepped("rise", at, [first, last], landing, index === 0 ? 1 : -1)),
    front("rise", sides, [landing, rowTop(last)], far),
    front("dark", [x - doorWide / 2, x + doorWide / 2], [landing, landing + doorHigh], far - 0.02),
    ...sides.flatMap((at) => slopingRail([at, rowTop(first), near], [at, rowTop(last), far], vomitories.rail, vomitories.posts)),
    slab("rail", sides, [rowTop(last) + vomitories.rail - rail.bar, rowTop(last) + vomitories.rail], [far - rail.bar / 2, far + rail.bar / 2]),
    ...spread(5, ...sides).map((at) => box(lookOf("rail"), [0.05, vomitories.rail, 0.05], [at, rowTop(last), far])),
  ];
}

function centreSeats() {
  const run = (centre.wall - seats.front) / centre.rows;
  const rise = (FCU_STAND.house.banner.lift - 0.1 - deck) / centre.rows;
  const whole = [-centre.half, centre.half];
  const level = (row) => deck + rise * (row + 1);
  return [
    ...Array.from({ length: centre.rows }, (_, row) => [front("rise", whole, [level(row) - rise, level(row)], seats.front + run * row), flat("step", whole, level(row), [seats.front + run * row, seats.front + run * (row + 1)])]).flat(),
    ...SIDES.flatMap((side) => [
      ...Array.from({ length: centre.rows }, (_, row) => flank("rise", side * centre.half, [seats.front + run * row, seats.front + run * (row + 1)], [deck, level(row)], side)),
      ...slopingRail([side * centre.half, level(0), seats.front], [side * centre.half, level(centre.rows - 1), centre.wall], centre.rail, centre.posts),
      flat("step", side < 0 ? [-seats.outer, -centre.half] : [centre.half, seats.outer], landing, [rowDepth(seats.low), centre.wall]),
    ]),
  ];
}

export const standSeats = () => [flat("step", [-half, half], deck, [-FCU_STAND.base.beam.out, seats.front]), ...SIDES.flatMap(wing), ...vomitories.at.flatMap(vomitory), ...centreSeats()];
