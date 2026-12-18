// 規則見 docs/技術規範.md 第 9 節第 93 條（每棟自己的樓高：照全城樓高畫，畫完把高度換算成這棟的一樓與標準層）。
const SAME = (y) => y;

export const groundKnots = ({ drawn, ground }) => [[0, 0], ...ground.map(([share, real]) => [share * drawn, real])];

function between(knots, y) {
  const upper = knots.findIndex(([at]) => y <= at);
  const [[x0, y0], [x1, y1]] = [knots[upper - 1], knots[upper]];
  return y0 + ((y - x0) * (y1 - y0)) / (x1 - x0);
}

export function liftOf(storeys) {
  if (!storeys) return SAME;
  const knots = groundKnots(storeys);
  const [top, real] = knots[knots.length - 1];
  return (y) => (y <= 0 ? y : y <= top ? between(knots, y) : real + ((y - top) * storeys.upper) / storeys.drawn);
}

export const storeyLift = (building) => liftOf(building?.storeys);

export function liftFrom(position, from, lift) {
  for (let at = from + 1; at < position.length; at += 3) position[at] = lift(position[at]);
}

export const markOf = (lists) => new Map(lists.map((list) => [list, list.length]));

export function liftMarked(lists, marks, lift) {
  lists.forEach((list) => liftFrom(list, marks.get(list) ?? 0, lift));
}
