// 規則見 docs/技術規範.md 第 9 節第 178 條「第二輪」：土木水利館各面（壁柱、窗下牆、窗帶、頂樓外挑量體、平屋簷）；數字在 civilHallFaceConfig.js。
import { CIVIL_ANNEX, CIVIL_ANNEX_WINDOW, CIVIL_COLORS, CIVIL_FACES, CIVIL_SUN_STEP } from "./civilHallFaceConfig.js";
import { box, colsFor, faceOf, merge, onFace, pair, pane, pickFrom } from "./xuesiHallParts.js";

const F = CIVIL_FACES;
const T = F.top;
const D = F.depth;

export const toneFor = (sign, axis) => (name) => (axis === "z" && sign < 0 ? CIVIL_COLORS[name] : CIVIL_COLORS[name] - CIVIL_SUN_STEP);
const faceFor = ({ axis, at, sign }) => faceOf(axis, at, sign);
const paintOf = ({ axis, sign }) => toneFor(sign, axis);

function baysOf({ span, columns }) {
  const half = F.column / 2;
  const inner = [...columns].sort((a, b) => a - b).filter((s) => s > span[0] && s < span[1]);
  const edges = [span[0], ...inner.flatMap((s) => [s - half, s + half]), span[1]];
  return Array.from({ length: edges.length / 2 }, (_, index) => pair(edges[index * 2], edges[index * 2 + 1])).filter(([a, b]) => b - a > 0.3);
}

const tonesAt = (storey) => (storey === F.storeys.length - 1 ? CIVIL_COLORS.shade : CIVIL_COLORS.glass);

// 一格窗：每片玻璃一塊、中間直框、一道橫框；四周由窗下牆、過梁、壁柱收邊，不另外畫。
function sash(face, [a, b], [y0, y1], { pitch, tones, frame, salt, plain }) {
  const { bar, transom } = F.window;
  const cols = colsFor([a, b], pitch);
  const at = (index) => a + ((b - a) * index) / cols;
  const mid = y0 + (y1 - y0) * transom;
  return [
    ...Array.from({ length: cols }, (_, index) => pane(face, [at(index), at(index + 1)], [y0, y1], D.glass + 0.02, pickFrom(tones, index + salt, y0))),
    ...Array.from({ length: cols - 1 }, (_, index) => pane(face, [at(index + 1) - bar / 2, at(index + 1) + bar / 2], [y0, y1], D.glass + 0.05, frame)),
    ...(plain ? [] : [pane(face, [a, b], [mid - bar / 2, mid + bar / 2], D.glass + 0.05, frame)]),
  ];
}

function windows(spec, face) {
  const frame = paintOf(spec)("frame");
  const pitch = spec.pitch ?? F.window.pitch;
  return baysOf(spec).flatMap((bay, index) => F.storeys.flatMap(({ glass }, storey) => sash(face, bay, glass, { pitch, tones: tonesAt(storey), frame, plain: Boolean(spec.plain), salt: index * 7 + storey * 3 })));
}

const pointOn = (face) => (s, y, depth) => (face.axis === "x" ? [face.at + face.sign * depth, y, s] : [s, y, face.at + face.sign * depth]);

// 橫帶只畫從地面看得到的面：正面，加上底面（lip −1）或頂面（lip 1）。
function strip(face, [a, b], [y0, y1], [d0, d1], color, lip) {
  const at = pointOn(face);
  const y = lip > 0 ? y1 : y0;
  const edge = { points: [at(a, y, d0), at(b, y, d0), at(b, y, d1), at(a, y, d1)], normal: [0, lip, 0], color };
  return [pane(face, [a, b], [y0, y1], d1, color), edge];
}

function bands(spec, face) {
  const paint = paintOf(spec);
  const { span } = spec;
  const row = (y, out, name, lip = -1) => strip(face, span, y, [D.glass, out], paint(name), lip);
  return [
    pane(face, span, F.foot, D.band, paint("stone")),
    ...row(F.sill, D.band, "band", 1),
    ...F.storeys.filter(({ band }) => band).flatMap(({ lintel, band }) => [...row(lintel, D.lintel, "lintel"), ...row(band, D.band, "band")]),
  ];
}

// 壁柱只畫正面與兩個側面。
function columnsOf(spec, face) {
  const half = F.column / 2;
  const at = pointOn(face);
  const color = paintOf(spec)("column");
  const [y0, y1] = [0, T.spandrel[0]];
  const side = (s, sign) => ({ points: [at(s, y0, D.glass), at(s, y0, D.column), at(s, y1, D.column), at(s, y1, D.glass)], normal: face.axis === "x" ? [0, 0, sign] : [sign, 0, 0], color });
  return spec.columns.flatMap((s) => [pane(face, [s - half, s + half], [y0, y1], D.column, color), side(s - half, -1), side(s + half, 1)]);
}

const overSpan = ({ span, over }) => (over ? pair(over.from, span[1]) : span);
const overOut = ({ over }) => over?.out ?? T.out;

function topBox(spec, face) {
  const paint = paintOf(spec);
  const [span, out] = [overSpan(spec), overOut(spec)];
  const reach = out - T.out + T.inner;
  return { boxes: [onFace(face, span, T.spandrel, pair(D.glass, out), paint("box"))], quads: [pane(face, span, T.glass, reach, CIVIL_COLORS.shade[0])] };
}

function topPanes(spec, face) {
  const paint = paintOf(spec);
  const span = overSpan(spec);
  const reach = overOut(spec) - T.out + T.inner;
  const cols = colsFor(span, spec.topPitch ?? T.pitch);
  const at = (index) => span[0] + ((span[1] - span[0]) * index) / cols;
  const glass = Array.from({ length: cols }, (_, index) => pane(face, [at(index), at(index + 1)], T.glass, reach + 0.02, pickFrom(CIVIL_COLORS.top, index, span[0])));
  const wide = (index) => (index % 6 === 0 ? T.pier : T.mullion) / 2;
  const uprights = Array.from({ length: cols + 1 }, (_, index) => pane(face, [at(index) - wide(index), at(index) + wide(index)], T.glass, reach + 0.1, paint("mullion")));
  return { quads: [...glass, ...uprights] };
}

function eave(spec, face) {
  const paint = paintOf(spec);
  const span = pair(spec.span[0] - spec.side[0], spec.span[1] + spec.side[1]);
  const lines = T.lines.map((y) => pane(face, span, [y, y + T.line], spec.eave + 0.01, paint("fasciaLine")));
  return { boxes: [onFace(face, span, T.fascia, pair(-0.6, spec.eave), paint("fascia"))], quads: lines };
}

function facade(spec) {
  const face = faceFor(spec);
  return merge(topBox(spec, face), { quads: [...columnsOf(spec, face), ...bands(spec, face), ...windows(spec, face)] }, eave(spec, face));
}

const lid = ({ x, z }) => ({ points: [[x[0], F.roof.y - 0.02, z[0]], [x[1], F.roof.y - 0.02, z[0]], [x[1], F.roof.y - 0.02, z[1]], [x[0], F.roof.y - 0.02, z[1]]], normal: [0, 1, 0], color: CIVIL_COLORS.roof });

function annex({ x, y, out, rows, windows: count }, index) {
  const face = faceOf("z", F.faces.main.at, -1);
  const step = (x[1] - x[0]) / count;
  const half = (step * CIVIL_ANNEX_WINDOW.share) / 2;
  const at = (n) => x[0] + step * (n + 0.5);
  const cells = rows.flatMap((row, level) => Array.from({ length: count }, (_, n) => ({ row, span: pair(at(n) - half, at(n) + half), n: n + level * 5 })));
  const mid = ([a, b]) => a + (b - a) * CIVIL_ANNEX_WINDOW.transom;
  return {
    boxes: [onFace(face, x, y, pair(D.glass, out), CIVIL_COLORS.annex)],
    quads: cells.flatMap(({ row, span, n }) => [
      pane(face, [span[0] - 0.13, span[1] + 0.13], [row[0] - 0.08, row[1]], out + 0.01, CIVIL_COLORS.mullion),
      pane(face, span, row, out + 0.02, pickFrom(CIVIL_COLORS.glass, n, index)),
      pane(face, span, [mid(row) - 0.03, mid(row) + 0.03], out + 0.04, CIVIL_COLORS.frame),
    ]),
  };
}

export function facesMass() {
  return merge(
    { boxes: F.cores.map(({ x, z }) => box(x, pair(3.2, F.roof.y - 0.05), z, CIVIL_COLORS.shade[0])), quads: F.cores.map(lid) },
    ...Object.values(F.faces).map(facade),
    ...CIVIL_ANNEX.map(annex),
  );
}

function coolersOn(name) {
  const spec = F.faces[name];
  const face = faceFor(spec);
  const paint = paintOf(spec);
  const [wide, high, deep] = F.coolers.size;
  return F.coolers[name].flatMap(([s, y]) => [
    { box: onFace(face, pair(s - wide / 2, s + wide / 2), pair(y, y + high), pair(0, deep), paint("cooler")) },
    { quad: pane(face, [s - wide * 0.36, s + wide * 0.12], [y + 0.08, y + high - 0.08], deep + 0.01, CIVIL_COLORS.grille) },
  ]);
}

export function facesExtras() {
  const coolers = ["wing", "main"].flatMap(coolersOn);
  return merge(
    ...Object.values(F.faces).map((spec) => topPanes(spec, faceFor(spec))),
    { boxes: coolers.flatMap((item) => item.box ?? []), quads: coolers.flatMap((item) => item.quad ?? []) },
  );
}
