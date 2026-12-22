// 規則見 docs/技術規範.md 第 9 節第 137 條：忠烈祠屋脊脊飾（兩端捲尾、脊上尖飾、脊線）與牌樓斗栱帶、花板短柱，全部用方塊與柱體組成，不畫圖案。
import { PALACE_GATE as G, PALACE_HALL as P } from "./landmarkPalaceConfig.js";
import { box, post, posed } from "./landmarkParts.js";
import { roofHeightAt, steps } from "./landmarkRoof.js";
import { LANDMARK_SHAPES as SHAPES } from "./landmarkConfig.js";

const BOTH = Object.freeze([-1, 1]);
const RIDGE = SHAPES.timber.ridge;
const centred = (material, [w, h, d]) => box(material, [w, h, d], [0, -h / 2, 0]);

function curl(side, end, base) {
  const C = P.crest;
  const { radius, pieces, from, to, size, back } = C.curl;
  const [, footTall] = C.foot;
  const centre = [side * (end - radius * back), base + footTall + radius];
  return steps(pieces - 1, from, to).map((angle) => {
    const at = [centre[0] + side * radius * Math.cos(angle), centre[1] + radius * Math.sin(angle), 0];
    return posed(centred(C.material, size), { tilt: side * angle, at });
  });
}

function spikes(half, base) {
  const S = P.crest.spikes;
  if (!S) return [];
  const reach = half - S.margin;
  if (reach <= 0) return [];
  const count = Math.max(1, Math.round((reach * 2) / S.every));
  const [bead, beadTall] = S.bead;
  return steps(count, -reach, reach).flatMap((x) => [post(S.material, S.radius, S.height, [x, base, 0], S.sides), post(S.material, bead, beadTall, [x, base + S.height, 0], S.sides)]);
}

export function ridgeCrest(spec) {
  const C = P.crest;
  if (!C) return [];
  const [a, b] = spec.half;
  const half = a - (spec.gableAt ?? 1) * b;
  if (half <= 0) return [];
  const base = roofHeightAt(spec, b) + RIDGE.height * 0.7;
  const [footWide, footTall, footDeep] = C.foot;
  const [lineTall, lineDeep] = C.line;
  return [
    box(C.material, [half * 2, lineTall, RIDGE.width * lineDeep], [0, base + RIDGE.cap, 0]),
    ...BOTH.flatMap((side) => [box(C.material, [footWide, footTall, footDeep], [side * (half - footWide / 2), base, 0]), ...curl(side, half - footWide / 2, base)]),
    ...spikes(half, base + RIDGE.cap + lineTall),
  ];
}

export function bracketBand(from, to, y, z) {
  const B = G.bracketBand;
  const width = to - from;
  const centre = (from + to) / 2;
  const [w, h, d] = B.block;
  const count = Math.max(1, Math.floor(width / B.every));
  const blocks = steps(count, from + w, to - w).flatMap((x) => BOTH.map((sign) => box(B.material, [w, h, d], [x, y + B.height - h, z + sign * (B.depth / 2 + d / 2)])));
  return [box(B.material, [width, B.height, B.depth], [centre, y, z]), ...blocks];
}

export function panelStuds(from, to, low, high, z) {
  const S = G.studs;
  const [size, proud] = S.size;
  const count = Math.max(1, Math.floor((to - from) / S.every));
  const xs = steps(count, from + S.every / 2, to - S.every / 2);
  return xs.flatMap((x) => BOTH.map((sign) => box("granite", [size, high - low, proud], [x, low, z + sign * (G.lintels.panel / 2 + proud / 2)])));
}
