import { beam, box, posed, post } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { CAMPUS_LINES } from "../city/campusScanConfig.js";
import { asColumn } from "./mosFairFace.js";
import { L, M, PLAZA_TOP, STREET_SPAN, canopyUnder, canopyY, rod } from "./mosGateKit.js";

const ROOF_LOOK = QUALITY.id === "low" ? L.glass : L.roof;

function bridgeMullions(width, glassLow) {
  const { glass, inset, mullion, bar } = M.bridge;
  const count = Math.round(width / mullion);
  const xs = Array.from({ length: count + 1 }, (_, index) => -width / 2 + (width * index) / count);
  return [-inset, -M.bridge.depth + inset].flatMap((z) => [
    ...xs.map((x) => box(L.dark, [bar, glass, bar], [x, glassLow, z])),
    box(L.dark, [width, M.bridge.transom, bar], [0, glassLow + glass * M.bridge.transomAt, z]),
  ]);
}

function bridge() {
  const { low, beam: lower, glass, cap, over, inset } = M.bridge;
  const width = M.gap + over * 2;
  const glassLow = low + lower;
  return [
    box(L.bridge, [width, lower, M.bridge.depth], [0, low, -M.bridge.depth / 2]),
    box(L.glass, [width, glass, M.bridge.depth - inset * 2], [0, glassLow, -M.bridge.depth / 2]),
    box(L.bridge, [width, cap, M.bridge.depth], [0, glassLow + glass, -M.bridge.depth / 2]),
    box("mosLit", [width, 0.05, 0.03], [0, low + 0.03, 0.015]),
    ...bridgeMullions(width, glassLow),
  ];
}

function louvers() {
  const { x: [x0, x1], z: [z0, z1], louver } = M.canopy;
  const count = Math.floor((z1 - z0) / louver.every);
  return Array.from({ length: count }, (_, index) => z0 + louver.every * (index + 0.5)).map((z) =>
    posed(box(L.white, [x1 - x0, louver.thick, louver.width], [0, -louver.thick / 2, 0]), { tip: louver.tilt, at: [(x0 + x1) / 2, canopyY(z) - louver.drop, z] }),
  );
}

function canopy() {
  const { x: [x0, x1], z: [z0, z1], edge, girders, girder } = M.canopy;
  const rim = (fx, fz, tx, tz) => beam(L.white, [fx, canopyY(fz) - edge[1] / 2, fz], [tx, canopyY(tz) - edge[1] / 2, tz], edge);
  const xs = Array.from({ length: girders }, (_, index) => x0 + ((x1 - x0) * (index + 1)) / (girders + 1));
  return [
    beam(ROOF_LOOK, [(x0 + x1) / 2, canopyY(z1) + 0.02, z1], [(x0 + x1) / 2, canopyY(z0) + 0.02, z0], [x1 - x0, 0.02]),
    rim(x0, z1, x0, z0),
    rim(x1, z1, x1, z0),
    rim(x0, z1, x1, z1),
    rim(x0, z0, x1, z0),
    ...xs.map((x) => beam(L.white, [x, canopyY(z1) - girder[1] / 2, z1], [x, canopyY(z0) - girder[1] / 2, z0], girder)),
    ...louvers(),
  ];
}

function braces({ at: [x, z] }) {
  const { drop, reach, radius, sides } = M.braces;
  const foot = [x, canopyUnder(z) - drop, z];
  return [-1, 1].map((side) => rod(L.white, foot, [x + side * reach, canopyUnder(z - 1), z - 1], radius, sides));
}

function supports() {
  const { radius, sides } = M.column;
  const base = (x) => (x >= STREET_SPAN[0] && x <= STREET_SPAN[1] ? PLAZA_TOP : 0);
  const columns = M.columns.map(({ at: [x, z] }) => asColumn(post(L.concrete, radius, canopyUnder(z) - base(x), [x, base(x), z], sides)));
  return [...columns, ...M.columns.flatMap(braces)];
}

function pier() {
  const { at: [x, z], size: [sx, sz], joints, joint } = M.pier;
  const height = canopyUnder(z) - PLAZA_TOP;
  const seams = Array.from({ length: Math.floor(height / joints) }, (_, index) => PLAZA_TOP + joints * (index + 1));
  return [
    box(L.concrete, [sx, height, sz], [x, PLAZA_TOP, z]),
    ...(CAMPUS_LINES ? [] : seams).map((y) => box(L.joint, [sx + joint / 2, joint, sz + joint / 2], [x, y, z])),
  ];
}

function terrace() {
  const { x: [x0, x1], z: [z0, z1], y: [y0, y1] } = M.terrace;
  return [box(L.concrete, [Math.abs(x1 - x0), y1 - y0, z1 - z0], [(x0 + x1) / 2, y0, (z0 + z1) / 2])];
}

const slab = (look, [x0, x1], [z0, z1], [y0, y1]) => box(look, [Math.abs(x1 - x0), y1 - y0, Math.abs(z1 - z0)], [(x0 + x1) / 2, y0, (z0 + z1) / 2]);

function facades() {
  const { frame } = M.pier;
  const walls = M.cladding.map(({ x, z, y }) => slab(L.concrete, x, z, y));
  const glass = M.windows.flatMap(({ x, z, y }) => [slab(L.dark, x, [z - frame, z], y), slab(L.glass, [x[0] + Math.sign(x[1] - x[0]) * frame, x[1] - Math.sign(x[1] - x[0]) * frame], [z, z + frame / 2], [y[0] + frame, y[1] - frame])]);
  return [...walls, ...glass];
}

export function framePieces() {
  return [...bridge(), ...canopy(), ...supports(), ...pier(), ...terrace(), ...facades()];
}
