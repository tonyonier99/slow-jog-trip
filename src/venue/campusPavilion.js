import { beam, box, frustum, metricGrid, post } from "../city/landmarkParts.js";
import { PAVILION } from "./campusGroundsConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 74、77 條。
const SIDES = Object.freeze([-1, 1]);

function columns() {
  const { size: [width, depth], deck, column } = PAVILION;
  const xs = Array.from({ length: column.across }, (_, index) => -width / 2 + column.inset + ((width - 2 * column.inset) * index) / (column.across - 1));
  return xs.flatMap((x) => SIDES.map((side) => post("timber", column.radius, column.height, [x, deck.height, side * (depth / 2 - column.inset)], column.sides)));
}

function frame() {
  const { size: [width, depth], deck, column, beam, seat } = PAVILION;
  const top = deck.height + column.height - beam;
  const [w, d] = [width - 2 * column.inset, depth - 2 * column.inset];
  return [
    ...SIDES.map((side) => box("timber", [w + beam, beam, beam], [0, top, (side * d) / 2])),
    ...SIDES.map((side) => box("timber", [beam, beam, d + beam], [(side * w) / 2, top, 0])),
    ...SIDES.map((side) => box("timber", [w, seat.height, seat.depth], [0, deck.height, side * (d / 2 - seat.depth / 2)])),
  ];
}

const rowsAcross = (half, gap) => Array.from({ length: Math.floor((half * 2) / gap) }, (_, index) => -half + gap * (index + 0.5));

function slopeRows(spread, run, topSpread, topRun, low, { rise }, { gap, width, height, lift }, turn) {
  const reach = (along) => (Math.abs(along) <= topSpread ? 1 : (spread - Math.abs(along)) / (spread - topSpread));
  return rowsAcross(spread, gap).flatMap((along) => {
    const share = Math.min(1, Math.max(0, reach(along)));
    const from = [along, low + lift, run];
    const to = [along, low + rise * share + lift, run + (topRun - run) * share];
    return SIDES.map((side) => beam("roofTile", turn(from, side), turn(to, side), [width, height]));
  });
}

function tileRows(w, d, low) {
  const { roof: r } = PAVILION;
  const front = (point, side) => [point[0], point[1], side * point[2]];
  const end = (point, side) => [side * point[2], point[1], point[0]];
  return [
    ...slopeRows(w / 2, d / 2, (w * r.ridgeShare) / 2, r.ridgeDepth / 2, low, r, r.tiles, front),
    ...slopeRows(d / 2, w / 2, r.ridgeDepth / 2, (w * r.ridgeShare) / 2, low, r, r.tiles, end),
  ];
}

// 見 docs/技術規範.md 第 9 節第 95 條「涼亭歇山」：有 gable 才在屋脊兩端加白色山牆三角與短坡，沒設照舊。
const gableEnd = (w, r) => (w * r.ridgeShare) / 2 + r.gable.share * (w / 2 - (w * r.ridgeShare) / 2);

function gablePieces(w, d, low, r) {
  if (!r.gable) return [];
  const [rx, rd, top] = [(w * r.ridgeShare) / 2, r.ridgeDepth / 2, low + r.rise];
  const [xg, yb] = [gableEnd(w, r), top - r.gable.share * r.rise];
  const zb = d / 2 + (rd - d / 2) * (1 - r.gable.share);
  return SIDES.flatMap((end) => [
    metricGrid(r.gable.material, [[[end * xg, yb, -zb], [end * xg, yb, zb]], [[end * xg, top, 0], [end * xg, top, 0]]], [end, 0, 0]),
    ...SIDES.map((side) => metricGrid("roofTile", [[[end * rx, yb, side * zb], [end * xg, yb, side * zb]], [[end * rx, top, side * rd], [end * xg, top, side * rd]]], [0, 1, side])),
  ]);
}

function roof() {
  const { size: [width, depth], deck, column, roof: r } = PAVILION;
  const base = deck.height + column.height;
  const [w, d] = [width + 2 * r.eave, depth + 2 * r.eave];
  const ridge = r.gable ? 2 * gableEnd(w, r) : w * r.ridgeShare;
  return [
    box("timber", [w - r.fascia, r.fascia, d - r.fascia], [0, base, 0]),
    frustum("roofTile", [w, d], [w * r.ridgeShare, r.ridgeDepth], r.rise, [0, base + r.fascia, 0]),
    box("roofTile", [ridge + r.ridgeCap, r.ridgeCap, r.ridgeCap], [0, base + r.fascia + r.rise, 0]),
    ...gablePieces(w, d, base + r.fascia, r),
    ...tileRows(w, d, base + r.fascia),
  ];
}

export function pavilionPieces() {
  const { size: [width, depth], deck } = PAVILION;
  return [box("granite", [width + deck.out * 2, deck.height, depth + deck.out * 2], [0, 0, 0]), ...columns(), ...frame(), ...roof()];
}
