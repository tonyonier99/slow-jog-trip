import { beam, box, posed, post } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { L, M, PLAZA_TOP, STREET_SPAN, canopyUnder, canopyY, rod } from "./mosGateKit.js";

// 規則見 docs/技術規範.md 第 9 節第 164 條「摩斯門專屬建模」：二樓空橋（清水模上下樑夾藍色反光玻璃）、三層樓高的鋼構玻璃雨遮與斜百葉、白色細圓柱與斜撐、北側轉角方柱與直式招牌、北段二樓退縮花台。
const ROOF_LOOK = QUALITY.id === "low" ? L.glass : L.roof;

function bridgeMullions(width, glassLow) {
  const { glass, inset, mullion, bar } = M.bridge;
  const count = Math.round(width / mullion);
  const xs = Array.from({ length: count + 1 }, (_, index) => -width / 2 + (width * index) / count);
  return [-inset, -M.depth + inset].flatMap((z) => [
    ...xs.map((x) => box(L.dark, [bar, glass, bar], [x, glassLow, z])),
    box(L.dark, [width, M.bridge.transom, bar], [0, glassLow + glass * M.bridge.transomAt, z]),
  ]);
}

function bridge() {
  const { low, beam: lower, glass, cap, over, inset } = M.bridge;
  const width = M.gap + over * 2;
  const glassLow = low + lower;
  return [
    box(L.concrete, [width, lower, M.depth], [0, low, -M.depth / 2]),
    box(L.glass, [width, glass, M.depth - inset * 2], [0, glassLow, -M.depth / 2]),
    box(L.concrete, [width, cap, M.depth], [0, glassLow + glass, -M.depth / 2]),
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

function supports() {
  const { radius, sides } = M.column;
  const base = (x) => (x >= STREET_SPAN[0] && x <= STREET_SPAN[1] ? PLAZA_TOP : 0);
  const columns = M.columns.map(({ at: [x, z] }) => post(L.white, radius, canopyUnder(z) - base(x), [x, base(x), z], sides));
  const struts = M.struts.map(({ from, to }) => rod(L.white, [from[0], PLAZA_TOP, from[1]], [to[0], canopyUnder(to[1]), to[1]], M.strut.radius, M.strut.sides));
  return [...columns, ...struts];
}

function pier() {
  const { at: [x, z], size: [sx, sz], sign } = M.pier;
  const face = z + sz / 2;
  const [wide, tall] = sign.size;
  return [
    box(L.concrete, [sx, canopyUnder(z) - PLAZA_TOP, sz], [x, PLAZA_TOP, z]),
    box(L.sign, [wide, tall, sign.frame * 2], [x, sign.lift, face + sign.frame]),
    box(L.line, [wide - sign.frame * 4, tall - sign.frame * 4, sign.frame], [x, sign.lift + sign.frame * 2, face + sign.frame * 2.2]),
    box(L.sign, [wide - sign.frame * 8, tall - sign.frame * 8, sign.frame], [x, sign.lift + sign.frame * 4, face + sign.frame * 2.6]),
  ];
}

function terrace() {
  const { x: [x0, x1], z: [z0, z1], y: [y0, y1] } = M.terrace;
  return [box(L.concrete, [Math.abs(x1 - x0), y1 - y0, z1 - z0], [(x0 + x1) / 2, y0, (z0 + z1) / 2])];
}

const slab = (look, [x0, x1], [z0, z1], [y0, y1]) => box(look, [Math.abs(x1 - x0), y1 - y0, Math.abs(z1 - z0)], [(x0 + x1) / 2, y0, (z0 + z1) / 2]);

function facades() {
  const frame = M.pier.sign.frame;
  const walls = M.cladding.map(({ x, z, y }) => slab(L.concrete, x, z, y));
  const glass = M.windows.flatMap(({ x, z, y }) => [slab(L.dark, x, [z - frame, z], y), slab(L.glass, [x[0] + Math.sign(x[1] - x[0]) * frame, x[1] - Math.sign(x[1] - x[0]) * frame], [z, z + frame / 2], [y[0] + frame, y[1] - frame])]);
  return [...walls, ...glass];
}

export function framePieces() {
  return [...bridge(), ...canopy(), ...supports(), ...pier(), ...terrace(), ...facades()];
}
