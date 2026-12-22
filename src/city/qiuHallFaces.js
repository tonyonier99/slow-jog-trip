// 規則見 docs/技術規範.md 第 9 節第 193 條：丘逢甲紀念館南、北兩面的窗列（兩面共用同一種組成，尺寸在 qiuHallConfig.js）。
import { QIU_COLORS as C, QIU_HALL as Q } from "./qiuHallConfig.js";
import { coolerQuads, faceOf, fine, pair, pickFrom, placeOf, quad, range } from "./adminHallParts.js";

export const QIU_PLACE = placeOf(Q.place);
const [LONG, DEEP] = Q.size;
export const QIU_FACES = Object.freeze({
  north: faceOf(QIU_PLACE, "north", [0, 0]),
  south: faceOf(QIU_PLACE, "south", [0, DEEP]),
  east: faceOf(QIU_PLACE, "east", [LONG, 0]),
  west: faceOf(QIU_PLACE, "west", [0, 0]),
});
export const finAt = (index) => Q.first + index * Q.bay;
const bayOf = (index) => pair(finAt(index), finAt(index + 1));
const spanOf = ([from, to]) => pair(finAt(from), finAt(to + 1));

function glazing(face, span, [y0, y1], tints, salt) {
  const { panes, bar, back } = Q.window;
  const wide = (span[1] - span[0]) / panes;
  const lights = range(panes).map((index) => face.pane([span[0] + index * wide, span[0] + (index + 1) * wide], [y0, y1], back + 0.02, pickFrom(tints, salt + index * 1.3, y0)));
  const uprights = range(panes + 1).map((index) => span[0] + index * wide).map((s) => face.pane([s - bar / 2, s + bar / 2], [y0, y1], back + 0.05, C.north.frame));
  return fine([...lights, ...uprights]);
}

// 一層裡連續幾個開間：玻璃、氣窗、窗下牆各一整條，直柱另外壓在上面。
export function windowRow(face, run, sill, { tone, slab, tints }) {
  const span = spanOf(run);
  const { window: high, shade, transom, head, sill: lip } = Q.row;
  const { back } = Q.window;
  const at = ([a, b]) => pair(sill + a, sill + b);
  const cells = range(run[1] - run[0] + 1).map((index) => run[0] + index);
  return [
    face.pane(span, [sill, sill + high], back, tints[2]),
    face.pane(span, at([shade[1], transom]), back, tone.room),
    face.pane(span, at([head[1], Q.floor - lip]), 0, tone.panel),
    ...face.ledge(span, at(shade), [back, slab.shade], tone.slab),
    ...face.ledge(span, at(head), [back, slab.head], tone.slab),
    ...face.ledge(span, [sill - lip, sill], [back, slab.sill], tone.slab),
    ...cells.flatMap((index) => glazing(face, bayOf(index), [sill, sill + high], tints, index * 3.7 + sill)),
    ...fine(cells.flatMap((index) => [0.33, 0.67].map((share) => finAt(index) + Q.bay * share).map((s) => face.pane([s - 0.03, s + 0.03], at([shade[1], transom]), back + 0.03, tone.frame)))),
  ];
}

export const finQuads = (face, { width, out }, y, color, skip = []) => range(Q.bays + 1).filter((index) => !skip.includes(index)).flatMap((index) => face.fin([finAt(index) - width / 2, finAt(index) + width / 2], y, [0, out], color));

export function coolerSet(face, normal, spots) {
  const { size, gap, fan } = Q.cooler;
  return fine(spots.flatMap(([bay, share, row]) => {
    const unit = coolerQuads(face, finAt(bay) + Q.bay * share, Q.sills[row] + 0.02, { size, gap, fan, color: C.cooler, dark: C.fan });
    return [...unit.body, ...unit.fan.spots.map((points) => quad(QIU_PLACE, points, normal, C.fan))];
  }));
}

export const pipeQuads = (face, spots, y, t) => fine(spots.flatMap((s) => face.fin([s - 0.06, s + 0.06], y, t, C.pipe)));
