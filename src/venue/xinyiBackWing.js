import { hash } from "../city/planMath.js";
import { beam, disc } from "../city/landmarkParts.js";
import { WING } from "./xinyiBackConfig.js";
import { LOW, block, faceOn, gapsOf, shaded, striped, sunkWindow } from "./xinyiBackKit.js";

// 規則見 docs/技術規範.md 第 9 節第 226 條「信義樓背面」。
const [X0, X1] = WING.x;
const FRONT = WING.z[0];
const marks = Array.from({ length: Math.floor((X1 - WING.first) / WING.bay) + 1 }, (_, index) => WING.first + WING.bay * index);
const EDGES = [X0, ...marks, X1];
const BAYS = EDGES.slice(1).map((end, index) => [EDGES[index], end]);

// 一格兩扇窗，中間細柱。
function holesOf([a, b]) {
  const [from, to] = [a + WING.pier.width / 2 + WING.inset, b - WING.pier.width / 2 - WING.inset];
  const centre = (from + to) / 2;
  if (to - from < 1.6) return [[from, to]];
  return [[from, centre - WING.mid / 2], [centre + WING.mid / 2, to]];
}

const shift = ([a, b]) => [a - X0, b - X0];

function rowPieces(face, bays, { sill, shade, head, foot }) {
  const holes = bays.flatMap(holesOf).map(shift);
  const whole = [0, X1 - X0];
  const panes = shade ? [[sill, shade - WING.shade.thick / 2], [shade + WING.shade.thick / 2, head]] : [[sill, head]];
  const windows = holes.flatMap((hole) => panes.flatMap((y) => sunkWindow(face, hole, y, { deep: WING.reveal, material: "xyBeam", every: 0.75 })));
  if (LOW) return [face.pane("xyStone", whole, [foot, head]), ...windows];
  const wall = [shaded(face.pane("xyStone", whole, [foot, sill]), 0.82, 0.95), ...gapsOf(whole, holes).map((part) => shaded(face.pane("xyStone", part, [sill, head]), 0.95, 0.75))];
  return [...wall, ...windows];
}

function shadeSlabs(bays, { shade }) {
  if (!shade || LOW) return [];
  const { thick, out } = WING.shade;
  return bays.map(([a, b]) => block("xySlab", [a + WING.pier.width / 2, b - WING.pier.width / 2], [shade - thick / 2, shade + thick / 2], [FRONT - out, FRONT]));
}

function fanPieces(x, y, z) {
  const { fan, hub, slats, slat } = WING.units;
  const levels = Array.from({ length: slats }, (_, index) => ((index + 1) / (slats + 1)) * 2 - 1);
  return [
    disc("xyVoid", fan, 0.02, [x, y, z], 14),
    disc("xyUnit", hub, 0.03, [x, y, z], 8),
    ...levels.map((share) => block("xyUnit", [x - fan * Math.sqrt(1 - share * share), x + fan * Math.sqrt(1 - share * share)], [y + share * fan - slat / 2, y + share * fan + slat / 2], [z - 0.025, z - 0.012])),
  ];
}

function unitPieces([a, b], index) {
  const { size: [width, height, depth], low, high, share, salt } = WING.units;
  return [low, high].flatMap((y, row) => holesOf([a, b]).flatMap((hole, slot) => {
    if (hash(index * 7 + slot * 3 + row * 31, salt) > share) return [];
    const x = (hole[0] + hole[1]) / 2;
    const z = FRONT - WING.canopy.out * row - 0.1;
    return [block("xyUnit", [x - width / 2, x + width / 2], [y, y + height], [z - depth, z]), ...fanPieces(x - 0.12, y + height / 2, z - depth)];
  }));
}

function trims() {
  const { canopy, beams, pier, gutter, rail, lintel } = WING;
  const strip = (material, y, out) => block(material, WING.x, y, [FRONT - out, FRONT]);
  const piers = EDGES.slice(1).flatMap((x) => {
    const half = pier.width / 2;
    const face = faceOn([x - half, FRONT - pier.out], [x + half, FRONT - pier.out]);
    return [block("xyBeam", [x - half, Math.min(x + half, X1)], [0, pier.top], [FRONT - pier.out, FRONT]), ...(LOW ? [] : [shaded(face.pane("xyStone", [0.01, pier.width - 0.01], [0, pier.top], 0.004), 0.78, 1)])];
  });
  const bands = beams.map(({ y, out }) => strip("xyBeam", y, out));
  const base = [...piers, ...bands, strip("xySlab", canopy.y, canopy.out), strip("xyBeam", lintel, 0.02)];
  if (LOW) return base;
  const along = (y, z, wide) => beam("xyPipe", [X0, y, z], [X1, y, z], [wide, wide]);
  const last = beams[beams.length - 1];
  const parapet = striped(faceOn([X0, FRONT - last.out], [X1, FRONT - last.out]), [0, X1 - X0], last.y, { t: 0.004 });
  return [...base, ...parapet, along(gutter.y, FRONT - canopy.out, gutter.size), along(rail.y, FRONT - 0.36, rail.size)];
}

export function wingPieces() {
  const face = faceOn([X0, FRONT], [X1, FRONT]);
  const end = faceOn([X1, FRONT], [X1, WING.z[1]]);
  const rows = [WING.ground, ...WING.floors];
  return [
    ...rows.flatMap((row) => [...rowPieces(face, BAYS, row), ...shadeSlabs(BAYS, row)]),
    ...trims(),
    ...striped(end, [0, end.length], [0, WING.top]),
    face.lid("xyGrey", [0, X1 - X0], WING.roof, [FRONT - WING.z[1], 0], 1),
    ...(LOW ? [] : BAYS.flatMap(unitPieces)),
  ];
}
