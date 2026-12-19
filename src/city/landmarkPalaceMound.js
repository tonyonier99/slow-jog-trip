// 規則見 docs/技術規範.md 第 9 節第 102、106 條：台基做成草坡（四面斜坡、頂上一圈白色壓邊、坡面有起伏），正面一道白色石階、兩側白色立柱欄杆。
import { PALACE_HALL as P } from "./landmarkPalaceConfig.js";
import { moundBase, moundReach } from "./landmarkPalaceFootprint.js";
import { box, metricGrid, posed } from "./landmarkParts.js";
import { stairs } from "./landmarkTimber.js";

const corner = ([x, z], y) => [x, y, z];
const mix = (a, b, t) => a.map((value, index) => value + (b[index] - value) * t);
const span = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);

function swell([x, z], R) {
  return R.waves.reduce((sum, [kx, kz, phase]) => sum * Math.sin(x * kx + z * kz + phase), R.height);
}

function rolling(material, bottom, top, facing) {
  const R = P.mound.relief;
  const cols = Math.max(1, Math.round(Math.max(span(...bottom), span(...top)) / R.cell));
  const rows = Math.max(1, Math.round(span(bottom[0], top[0]) / R.cell));
  const points = Array.from({ length: rows + 1 }, (_, row) =>
    Array.from({ length: cols + 1 }, (_, col) => {
      const point = mix(mix(bottom[0], bottom[1], col / cols), mix(top[0], top[1], col / cols), row / rows);
      const inner = row > 0 && row < rows && col > 0 && col < cols;
      return inner ? [point[0], point[1] + swell([point[0], point[2]], R), point[2]] : point;
    }),
  );
  return metricGrid(material, points, facing);
}

function slopes(material, [hx, hz], { left, right, back, front, foot }, [low, high], gap) {
  const face = (bottom, top, facing) => rolling(material, bottom.map((point) => corner(point, low)), top.map((point) => corner(point, high)), facing);
  return [
    face([[right, -back], [-left, -back]], [[hx, -hz], [-hx, -hz]], [0, 0.5, -1]),
    face([[-left, -back], [-foot, front]], [[-hx, -hz], [-hx, hz]], [-1, 0.5, 0]),
    face([[foot, front], [right, -back]], [[hx, hz], [hx, -hz]], [1, 0.5, 0]),
    face([[-foot, front], [-gap, front]], [[-hx, hz], [-gap, hz]], [0, 0.5, 1]),
    face([[gap, front], [foot, front]], [[gap, hz], [hx, hz]], [0, 0.5, 1]),
  ];
}

function balustrade(M, floor, front, reach) {
  const B = M.balustrade;
  const count = Math.max(1, Math.round(reach / B.spacing));
  const posts = Array.from({ length: count + 1 }, (_, index) => index / count).map((t) => box(P.paint.base, [B.post, B.height + B.slack, B.post], [0, floor * (1 - t) - B.slack, front + reach * t]));
  const rail = (height) => posed(box(P.paint.base, [B.rail[0], B.rail[1], Math.hypot(reach, floor)], [0, height - B.rail[1] / 2, 0]), { tip: Math.atan2(floor, reach), at: [0, floor / 2, front + reach / 2] });
  const side = M.stairs.width / 2 + B.post / 2;
  return [-1, 1].flatMap((sign) => [...posts, ...B.rails.map(rail)].map((item) => posed(item, { at: [sign * side, 0, 0] })));
}

export function moundOpening(M) {
  return M.stairs.width + 2 * M.balustrade.post;
}

export function mound(platform, floor) {
  const M = P.mound;
  const { top, base } = moundBase(platform, floor);
  return [
    box(P.paint.base, [platform[0] * 2, M.curb, platform[1] * 2], [0, top, 0]),
    ...slopes(P.paint.mound, platform, base, [-M.sink, top], moundOpening(M) / 2),
    ...stairs(P.paint.base, M.stairs, floor, platform[1]),
    ...balustrade(M, floor, platform[1], moundReach(M)),
  ];
}
