import { MINNAN_SHAPES as SHAPES } from "./landmarkMinnanConfig.js";
import { lanternRow, minnanRoof, minnanRoofHeight, roundLantern } from "./landmarkMinnan.js";
import { box, metricGrid, posed, post } from "./landmarkParts.js";
import { steps } from "./landmarkRoof.js";
import { plaque } from "./landmarkTimber.js";

const F = SHAPES.fazhu;
const G = F.ground;
const THIN = F.panel;
const BOTH = Object.freeze([-1, 1]);
const HALF_TURN = Math.PI;
const bothFaces = (parts) => [...parts, ...parts.map((part) => posed(part, { yaw: HALF_TURN }))];
const pairs = (line) => line.slice(1).map((to, index) => [line[index], to]);
const middles = (line) => pairs(line).map(([from, to]) => (from + to) / 2);

function coreFace(side, [hw, hd]) {
  const { passage, height, pier: [pierWide, pierProud], door: { size: [wide, tall], frame, gap } } = G;
  const x = side * (passage + (hw - passage) / 2);
  const leaf = wide / 2 - gap / 2;
  return [
    box("granite", [pierWide, height, pierProud], [side * (passage + pierWide / 2), 0, hd + pierProud / 2]),
    box("gold", [wide + frame * 2, tall + frame, THIN], [x, 0, hd + THIN / 2]),
    ...BOTH.map((half) => box("doorRed", [leaf, tall, THIN], [x + half * (leaf / 2 + gap / 2), 0, hd + THIN * 1.5])),
  ];
}

function passageMouth(hd) {
  const { passage, height, lintel, lanterns, lanternInset } = G;
  const { radius, height: tall } = F.lanterns;
  const span = passage - lanternInset;
  return [
    box("lacquer", [passage * 2, lintel, THIN * 4], [0, height - lintel, hd - THIN * 2]),
    ...lanternRow(lanterns, [-span, span], [height - lintel, hd - lanternInset], radius, tall),
  ];
}

function passageInside(side, hd) {
  const { passage, height, lintel, sideDoor: [wide, tall], door: { frame } } = G;
  return [
    box("gold", [THIN, tall + frame, wide + frame * 2], [side * (passage - THIN / 2), 0, 0]),
    box("doorRed", [THIN, tall, wide], [side * (passage - THIN), 0, 0]),
    box("granite", [THIN, height - lintel, hd * 2], [side * (passage - THIN / 4), 0, 0]),
  ];
}

function ground(half) {
  const [hw, hd] = half;
  const { passage, height, lintel, beams, beam: [beamTall, beamWide], plaque: sign } = G;
  const top = height - lintel;
  return [
    ...BOTH.flatMap((side) => [
      box("granite", [hw - passage, height, hd * 2], [side * (passage + (hw - passage) / 2), 0, 0]),
      ...bothFaces(coreFace(side, half)),
      ...passageInside(side, hd),
    ]),
    ...bothFaces(passageMouth(hd)),
    box("cream", [passage * 2, THIN, hd * 2], [0, top, 0]),
    ...steps(beams + 1, -hd, hd).slice(1, -1).map((z) => box("lacquer", [passage * 2, beamTall, beamWide], [0, top - beamTall, z])),
    ...plaque(sign, [0, height - sign.drop, hd + F.plaque.proud]),
  ];
}

function skirt(hw, hd, y) {
  const { reach, drop, edge } = F.floors.skirt;
  const row = (level, z) => [[-hw, level, z], [hw, level, z]];
  return [
    metricGrid("clayTile", [row(y, hd), row(y - drop, hd + reach)], [0, 1, 1]),
    metricGrid("glaze", [row(y - drop, hd + reach), row(y - drop - edge, hd + reach)], [0, 0, 1]),
    metricGrid("lacquer", [row(y - drop - edge, hd + reach), row(y - F.floors.slab, hd)], [0, -1, 0]),
  ];
}

function railing(hw, z, y) {
  const { height, top: [topDeep, topTall], baluster: [wide, deep], spacing } = F.floors.rail;
  const count = Math.round((hw * 2) / spacing);
  return [
    box("granite", [hw * 2, topTall, topDeep], [0, y + height - topTall, z]),
    ...steps(count, -hw, hw).map((x) => box("granite", [wide, height - topTall, deep], [x, y, z])),
  ];
}

function arcade(hw, z, y, tall) {
  const { column, columns, beam: [beamTall, beamDeep] } = F.floors;
  const { perBay, radius, height } = F.lanterns;
  const xs = steps(columns - 1, -hw + column * 2, hw - column * 2);
  const hung = pairs(xs).flatMap(([from, to]) => steps(perBay + 1, from, to).slice(1, -1));
  return {
    xs,
    parts: [
      ...xs.map((x) => post("lacquer", column, tall - beamTall, [x, y, z], 12)),
      box("lacquer", [hw * 2, beamTall, beamDeep], [0, y + tall - beamTall, z]),
      ...hung.flatMap((x) => roundLantern([x, y + tall - beamTall, z], radius, height)),
    ],
  };
}

function storeyFace([hw, hd], y, tall) {
  const { setback, slab, rail, opening: [openWide, openTall] } = F.floors;
  const face = hd - setback;
  const railZ = hd - rail.inset;
  const front = arcade(hw, railZ - rail.top[0] * 2, y, tall);
  return [
    box("granite", [hw * 2, slab, setback], [0, y - slab, hd - setback / 2]),
    ...skirt(hw, hd, y),
    ...railing(hw, railZ, y),
    ...front.parts,
    ...middles(front.xs).flatMap((x) => [
      box("doorRed", [openWide + THIN * 4, openTall + THIN * 2, THIN / 2], [x, y, face + THIN / 4]),
      box("dark", [openWide, openTall, THIN], [x, y, face + THIN / 2]),
    ]),
  ];
}

function sideWindows(side, [hw, hd], y) {
  const { setback, side: inset, sideWindow: { size: [wide, tall], sill, count } } = F.floors;
  const x = side * (hw - inset);
  const reach = hd - setback;
  return steps(count + 1, -reach, reach).slice(1, -1).flatMap((z) => [
    box("doorRed", [THIN / 2, tall + THIN * 2, wide + THIN * 2], [x + (side * THIN) / 4, y + sill - THIN, z]),
    box("dark", [THIN, tall, wide], [x + (side * THIN) / 2, y + sill, z]),
  ]);
}

function storey(half, y, tall) {
  const [hw, hd] = half;
  const { setback, side } = F.floors;
  return [
    box("cream", [(hw - side) * 2, tall, (hd - setback) * 2], [0, y, 0]),
    ...bothFaces(storeyFace(half, y, tall)),
    ...BOTH.flatMap((flank) => sideWindows(flank, half, y)),
  ];
}

function crown([a, b], [hw, hd], y) {
  const { base, rise, upper } = F.top;
  const main = { half: [a, b], base: y + base, rise, at: 0 };
  const raisedHalf = [a * upper.share, b * upper.depthShare];
  const raised = { half: raisedHalf, base: main.base + upper.lift, rise: upper.rise, at: 0 };
  const drumHalf = raisedHalf.map((value) => value - F.floors.setback / 2);
  const drumFoot = minnanRoofHeight(main, 0, b - drumHalf[1]) - upper.wall;
  const drumTop = minnanRoofHeight(raised, 0, raisedHalf[1] - drumHalf[1]);
  return [
    ...minnanRoof({ ...main, body: [hw, hd - F.floors.setback], soffit: y, dragons: false }),
    box("doorRed", [drumHalf[0] * 2, drumTop - drumFoot, drumHalf[1] * 2], [0, drumFoot, 0]),
    ...minnanRoof({ ...raised, body: drumHalf, soffit: drumTop, dragons: true }),
  ];
}

export function fazhu({ width: w, depth: d }) {
  const half = [w / 2 - G.inset, d / 2 - G.inset];
  const { count, height } = F.floors;
  const levels = steps(count, G.height, G.height + count * height);
  const hallBase = levels[count];
  return [
    ...ground(half),
    ...levels.slice(0, count).flatMap((y) => storey(half, y, height)),
    ...storey(half, hallBase, F.top.height),
    ...crown([w / 2, d / 2], half, hallBase + F.top.height),
    ...plaque(F.plaque, [0, levels[F.plaque.floor] + height / 2, half[1] + F.plaque.proud], true),
  ];
}
