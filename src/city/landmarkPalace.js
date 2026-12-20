// 規則見 docs/技術規範.md 第 9 節第 71、81 條：中國宮殿式祠堂與石牌樓，零件沿用 landmarkTimber／landmarkRoof，只換材質。
import { PALACE_GATE as G, PALACE_HALL as P } from "./landmarkPalaceConfig.js";
import { box, frustum, piece, posed } from "./landmarkParts.js";
import { mound, moundOpening } from "./landmarkPalaceMound.js";
import { platformRail, plazaRail } from "./landmarkPalaceRail.js";
import { steps, tiledRoof } from "./landmarkRoof.js";
import { brackets, ceiling, columns, frieze, friezeDepth, railing, stairs } from "./landmarkTimber.js";
import { LANDMARK_SHAPES as SHAPES } from "./landmarkConfig.js";

const T = SHAPES.timber;
const repaint = (pieces, paint) => pieces.map((item) => (paint[item.material] ? piece(paint[item.material], item.geometry) : item));

function walls([hx, hz], bays, floor, top) {
  const high = top - friezeDepth();
  const front = bays.flatMap((bay, index) => {
    const width = bay.to - bay.from - P.column * 2;
    const centre = (bay.from + bay.to) / 2;
    return P.doorBays.includes(index) ? [box("doorRed", [width, (high - floor) * P.door, T.lattice.back], [centre, floor, hz - P.column])] : [];
  });
  return [box("plaster", [hx * 2 - P.column, top - floor, hz * 2 - P.column], [0, floor, 0]), ...front];
}

function approach(platform, floor) {
  const run = floor / P.ramp.slope;
  const ramp = box("stone", [P.ramp.width, P.ramp.thick, Math.hypot(run, floor)], [0, -P.ramp.thick / 2, 0]);
  const tilted = posed(ramp, { tip: Math.atan2(floor, run), at: [0, floor / 2, platform[1] + run / 2] });
  const side = P.ramp.width / 2 + P.sideStairs.gap + P.sideStairs.width / 2;
  const flight = stairs(P.paint.base, P.sideStairs, floor, platform[1]);
  return [tilted, ...[-1, 1].flatMap((sign) => flight.map((item) => posed(item, { at: [sign * side, 0, 0] })))];
}

// base.tiers：柱腳夾杆石分三階往上收；lintels：每開間梁下一道白石額枋＋額枋上的白石板（見 docs/技術規範.md 第 9 節第 120 條）；沒設定照舊一塊方座。
// base.slope：柱腳夾杆石改成一塊前後平滑斜面（見 docs/技術規範.md 第 9 節第 126 條）。
function slopedFoot(x, height, z) {
  const B = G.base;
  const [grow, plinth] = B.plinth;
  const { bottom, top, tall } = B.slope;
  return [box("granite", [G.post, height, G.post], [x, 0, z]), box("granite", [bottom[0] + grow, plinth, bottom[1] + grow], [x, 0, z]), frustum("granite", bottom, top, tall, [x, plinth, z])];
}

function gatePost(x, height, z) {
  const B = G.base;
  if (B.slope) return slopedFoot(x, height, z);
  if (!B.tiers) return [box("granite", [G.post, height, G.post], [x, 0, z]), box("granite", [B.size, B.height, B.size], [x, 0, z])];
  const [grow, plinth] = B.plinth;
  const tiers = B.tiers.reduce((list, [depth, tall]) => [...list, { depth, tall, from: list.length ? list[list.length - 1].from + list[list.length - 1].tall : plinth }], []);
  return [
    box("granite", [G.post, height, G.post], [x, 0, z]),
    box("granite", [B.width + grow, plinth, B.tiers[0][0] + grow], [x, 0, z]),
    ...tiers.map(({ depth, tall, from }) => box("granite", [B.width, tall, depth], [x, from, z])),
  ];
}

function lintel({ from, to, top }, index, z) {
  const L = G.lintels;
  if (!L) return [];
  const [width, centre, low] = [to - from - G.post, (from + to) / 2, top - L.drop[index]];
  return [box("granite", [width, L.height, L.depth], [centre, low, z]), box("granite", [width, top - low - L.height, L.panel], [centre, low + L.height, z])];
}

function gate(front) {
  const [beamHeight, beamDepth] = [G.beam.height, G.beam.depth];
  const z = front + G.ahead;
  const posts = G.posts.flatMap((x, index) => gatePost(x, Math.max(G.heights[Math.max(0, index - 1)], G.heights[Math.min(G.heights.length - 1, index)]), z));
  const bays = G.posts.slice(1).map((to, index) => ({ from: G.posts[index], to, top: G.heights[index] }));
  const tops = bays.flatMap((bay, index) => {
    const { from, to, top } = bay;
    const half = [(to - from) / 2 + G.roofOver, G.roofHalfDepth];
    const centre = (from + to) / 2;
    const roof = tiledRoof({ ...G.roof, half, base: top + beamHeight - T.eave.drop, body: [half[0] - G.roofOver, half[1] - G.roofOver], soffit: top + beamHeight, steps: G.roofSteps });
    return [box("lacquer", [to - from, beamHeight, beamDepth], [centre, top, z]), ...lintel(bay, index, z), ...roof.map((item) => posed(item, { at: [centre, 0, z] }))];
  });
  return repaint([...posts, ...tops, ...plazaRail()], P.paint.gateRoof);
}

export function palace(fit) {
  const body = [fit.width / 2 - P.overhang, fit.depth / 2 - P.overhang];
  const platform = [body[0] + P.platform.margin, body[1] + P.platform.margin];
  const floor = P.platform.height;
  const top = floor + P.columnHeight;
  const wallTop = top + P.bracket;
  const xs = steps(P.bays, -body[0], body[0]);
  const bays = xs.slice(1).map((to, index) => ({ from: xs[index], to }));
  const roof = tiledRoof({ ...P.roof, half: [fit.width / 2, fit.depth / 2], base: wallTop - T.eave.drop, body, soffit: wallTop, steps: P.roofSteps });
  const base = P.mound ? mound(platform, floor) : [box(P.paint.platform ?? P.paint.base, [platform[0] * 2, floor, platform[1] * 2], [0, 0, 0]), ...approach(platform, floor)];
  const opening = P.mound ? moundOpening(P.mound) : P.ramp.width + 2 * (P.sideStairs.width + P.sideStairs.gap);
  return [
    ...base,
    ...repaint(P.stoneRail ? platformRail(platform.map((value) => value - P.stoneRail.inset), floor, opening) : railing(platform.map((value) => value - T.railing.post), floor, opening), P.paint.stone),
    ...columns(xs, [-body[1], body[1]], floor, P.columnHeight, P.column, P.columnSides),
    ...walls(body, bays, floor, top),
    ...repaint([...frieze(body, top), ...brackets(body, top, P.bracket), ceiling(body, top)], P.paint.carving),
    ...repaint(roof, P.paint.roof),
    ...gate(platform[1] + floor / P.ramp.slope),
  ];
}
