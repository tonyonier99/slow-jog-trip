// 規則見 docs/技術規範.md 第 9 節第 71、81 條：中國宮殿式祠堂與石牌樓，零件沿用 landmarkTimber／landmarkRoof，只換材質。
import { PALACE_GATE as G, PALACE_HALL as P } from "./landmarkPalaceConfig.js";
import { box, frustum, piece, posed } from "./landmarkParts.js";
import { mound, moundOpening } from "./landmarkPalaceMound.js";
import { palacePlatform } from "./landmarkPalaceFootprint.js";
import { platformRail, plazaRail } from "./landmarkPalaceRail.js";
import { bracketBand, panelStuds, ridgeCrest } from "./landmarkPalaceCrest.js";
import { bracketSets, columnLines, entryWalls, paintedLintel, risingWall, sideBays } from "./shrineEntry.js";
import { steps, tiledRoof } from "./landmarkRoof.js";
import { brackets, ceiling, columns, frieze, friezeDepth, railing, stairs } from "./landmarkTimber.js";
import { LANDMARK_SHAPES as SHAPES } from "./landmarkConfig.js";

const T = SHAPES.timber;
const repaint = (pieces, paint) => pieces.map((item) => (paint[item.material] ? piece(paint[item.material], item.geometry) : item));

// porch：正面牆退進去成前廊、門扇凸出牆面 doorProud（見 docs/技術規範.md 第 9 節第 137 條）；沒設定照舊。
function walls([hx, hz], bays, floor, top) {
  const high = top - friezeDepth();
  const back = hz - P.column / 2;
  const face = P.porch ? hz - P.porch : back;
  const doorZ = P.porch ? face + P.doorProud / 2 : hz - P.column;
  const doorDepth = P.porch ? P.doorProud : T.lattice.back;
  const front = bays.flatMap((bay, index) => {
    const width = bay.to - bay.from - P.column * 2;
    const centre = (bay.from + bay.to) / 2;
    return P.doorBays.includes(index) ? [box("doorRed", [width, (high - floor) * P.door, doorDepth], [centre, floor, doorZ])] : [];
  });
  return [box("plaster", [hx * 2 - P.column, top - floor, face + back], [0, floor, (face - back) / 2]), ...front];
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
  const studs = G.studs ? panelStuds(from + G.post / 2, to - G.post / 2, low + L.height, top, z) : [];
  return [box("granite", [width, L.height, L.depth], [centre, low, z]), box("granite", [width, top - low - L.height, L.panel], [centre, low + L.height, z]), ...studs];
}

const gateRoof = (half, soffit, spec = G.roof) => tiledRoof({ ...spec, half, base: soffit - T.eave.drop, body: [half[0] - G.roofOver, half[1] - G.roofOver], soffit, steps: G.roofSteps });

// bracketBand：屋頂下深色斗栱帶；skirt：指定開間重簷，上層屋頂抬高 gap、原位置放一圈短簷（見 docs/技術規範.md 第 9 節第 137 條）；沒設定照舊。
function bayTop({ from, to, top }, index, z) {
  const soffit = top + G.beam.height + (G.bracketBand?.height ?? 0);
  const centre = (from + to) / 2;
  const half = [(to - from) / 2 + G.roofOver, G.roofHalfDepth];
  const skirt = G.skirt?.bay === index ? G.skirt : null;
  const bands = G.bracketBand ? [top + G.beam.height, ...(skirt ? [soffit + skirt.gap - G.bracketBand.height] : [])].flatMap((y) => bracketBand(from, to, y, z)) : [];
  const roofs = skirt ? [...gateRoof(half, soffit + skirt.gap), ...gateRoof([(to - from) / 2 + skirt.over, skirt.halfDepth], soffit, { ...G.roof, rise: skirt.rise })] : gateRoof(half, soffit);
  return [box("lacquer", [to - from, G.beam.height, G.beam.depth], [centre, top, z]), ...bands, ...roofs.map((item) => posed(item, { at: [centre, 0, z] }))];
}

function gate(front) {
  const z = front + G.ahead;
  const posts = G.posts.flatMap((x, index) => gatePost(x, Math.max(G.heights[Math.max(0, index - 1)], G.heights[Math.min(G.heights.length - 1, index)]), z));
  const bays = G.posts.slice(1).map((to, index) => ({ from: G.posts[index], to, top: G.heights[index] }));
  const tops = bays.flatMap((bay, index) => [...lintel(bay, index, z), ...bayTop(bay, index, z)]);
  const parts = repaint([...posts, ...tops, ...plazaRail()], P.paint.gateRoof);
  return G.turn ? parts.map((item) => posed(item, { yaw: G.turn })) : parts;
}

// 見 docs/技術規範.md 第 9 節第 170 條。
function hallRoof(fit, body, wallTop) {
  const turn = Boolean(P.roof.turn);
  const half = turn ? [fit.depth / 2, fit.width / 2] : [fit.width / 2, fit.depth / 2];
  const spec = { ...P.roof, half, base: wallTop - T.eave.drop, body: turn ? [body[1], body[0]] : body, soffit: wallTop, steps: P.roofSteps };
  const parts = [...tiledRoof(spec), ...ridgeCrest(spec)];
  return turn ? parts.map((item) => posed(item, { yaw: Math.PI / 2 })) : parts;
}

function carving(body, top) {
  const lintels = P.lintelPaint ? paintedLintel(body, top) : repaint(frieze(body, top), P.paint.carving);
  const sets = P.bracketSets ? bracketSets(body, top, P.bracket) : repaint(brackets(body, top, P.bracket), P.paint.carving);
  return [...lintels, ...sets, ...repaint([ceiling(body, top)], P.paint.carving)];
}

export function palace(fit) {
  const body = [fit.width / 2 - P.overhang, fit.depth / 2 - P.overhang];
  const platform = palacePlatform(fit);
  const floor = P.platform.height;
  const top = floor + P.columnHeight;
  const wallTop = top + P.bracket;
  // columnShares、entry、bracketSets、lintelPaint：見 docs/技術規範.md 第 9 節第 174 條「第四輪」。沒設照舊。
  const xs = P.columnShares ? columnLines(body[0]) : steps(P.bays, -body[0], body[0]);
  const bays = xs.slice(1).map((to, index) => ({ from: xs[index], to }));
  const roof = hallRoof(fit, body, wallTop);
  const base = P.mound ? mound(platform, floor) : [box(P.paint.platform ?? P.paint.base, [platform[0] * 2, floor, platform[1] * 2], [0, 0, 0]), ...approach(platform, floor)];
  const opening = P.mound ? moundOpening(P.mound) : P.ramp.width + 2 * (P.sideStairs.width + P.sideStairs.gap);
  return [
    ...base,
    ...repaint(P.stoneRail ? platformRail(platform.map((value) => value - P.stoneRail.inset), floor, opening, P.mound?.side, P.mound?.stairs.at) : railing(platform.map((value) => value - T.railing.post), floor, opening), P.paint.stone),
    ...columns(xs, [-body[1], body[1]], floor, P.columnHeight, P.column, P.columnSides),
    ...(P.entry ? entryWalls(body, bays, floor, top) : walls(body, bays, floor, top)),
    ...carving(body, top),
    ...risingWall(platform, floor),
    ...sideBays(body, floor),
    ...repaint(roof, P.paint.roof),
    ...gate(platform[1] + floor / P.ramp.slope),
  ];
}
