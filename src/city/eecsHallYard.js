// 規則見 docs/技術規範.md 第 9 節第 186 條「樓前」：北面格柵、斑馬線、石盆花缽、木桌椅（併進大樓網格，不多一次繪製）。
import { EECS_GROUNDS } from "./eecsGroundsConfig.js";
import { EECS, EECS_COLORS } from "./eecsHallConfig.js";
import { block, drumPost, inside, localOf, rangeOf, slope } from "./eecsHallParts.js";

const C = EECS_COLORS;

function fence() {
  const { x: [x0, x1], z, top, bays, post, slats, slat } = EECS.fence;
  const step = (x1 - x0) / bays;
  const posts = rangeOf(bays + 1).map((index) => block([x0 + step * index - post / 2, x0 + step * index + post / 2], [0, top], [z - post / 2, z + post / 2], C.slat));
  const rows = rangeOf(slats).map((index) => {
    const y = 0.35 + ((top - 0.45) * index) / (slats - 1);
    return { points: [inside(x0, y, z), inside(x1, y, z), inside(x1, y + slat, z), inside(x0, y + slat, z)], color: index % 3 === 1 ? C.redTile : C.slat };
  });
  return [...posts, slope(rows)];
}

function crosswalk() {
  const { x: [x0, x1], from, count, every, width, thick } = EECS_GROUNDS.crosswalk;
  const z = localOf([(x0 + x1) / 2, from])[1];
  return rangeOf(count).map((index) => block([x0, x1], [0, thick], [z + every * index, z + every * index + width], C.white));
}

const BOWL = Object.freeze({ sides: 12, foot: 0.62, waist: 0.3, leaf: 0.86, rise: 0.22 });
function bowl({ at, radius, height }) {
  const [x, z] = localOf(at);
  const angle = (index) => (index / BOWL.sides) * Math.PI * 2;
  const rim = (index, r, y) => inside(x + Math.cos(angle(index)) * r, y, z + Math.sin(angle(index)) * r);
  const leaves = rangeOf(BOWL.sides).map((index) => ({ points: [inside(x, height + BOWL.rise, z), rim(index, radius * BOWL.leaf, height - 0.04), rim(index + 1, radius * BOWL.leaf, height - 0.04), rim(index + 1, radius * BOWL.leaf, height - 0.04)], color: C.leaf }));
  return [
    drumPost([x, z], [0, height * BOWL.waist], radius * BOWL.foot, BOWL.sides, C.bowl),
    drumPost([x, z], [height * BOWL.waist, height], radius, BOWL.sides, C.bowl),
    slope(leaves),
  ];
}

function table() {
  const { at, top: [long, deep], height, bench: [seat, lift], gap, thick } = EECS_GROUNDS.table;
  const [x, z] = localOf(at);
  const span = [x - long / 2, x + long / 2];
  const plank = (y, [z0, z1]) => block(span, [y - thick, y], [z0, z1], C.wood);
  const side = deep / 2 + gap - seat;
  const legs = [span[0] + 0.25, span[1] - 0.3].flatMap((s) => [block([s, s + 0.06], [0, height - thick], [z - 0.04, z + 0.04], C.wood), block([s, s + 0.06], [lift - 0.16, lift - thick], [z - side - seat, z + side + seat], C.wood)]);
  return [plank(height, [z - deep / 2, z + deep / 2]), plank(lift, [z + side, z + side + seat]), plank(lift, [z - side - seat, z - side]), ...legs];
}

export const yardModels = () => [...fence(), ...crosswalk(), ...EECS_GROUNDS.bowls.flatMap(bowl), ...table()];
