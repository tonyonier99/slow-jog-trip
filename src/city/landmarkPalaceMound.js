// 規則見 docs/技術規範.md 第 9 節第 102 條：台基做成草坡（四面斜坡、頂上一圈白色壓邊），正面一道白色石階、兩側實心白色扶牆。
import { PALACE_HALL as P } from "./landmarkPalaceConfig.js";
import { box, metricGrid, posed } from "./landmarkParts.js";
import { stairs } from "./landmarkTimber.js";

const corner = ([x, z], y) => [x, y, z];

function slopes(material, [hx, hz], { left, right, back, front, foot }, [low, high], gap) {
  const face = (bottom, top, facing) => metricGrid(material, [bottom.map((point) => corner(point, low)), top.map((point) => corner(point, high))], facing);
  return [
    face([[right, -back], [-left, -back]], [[hx, -hz], [-hx, -hz]], [0, 0.5, -1]),
    face([[-left, -back], [-foot, front]], [[-hx, -hz], [-hx, hz]], [-1, 0.5, 0]),
    face([[foot, front], [right, -back]], [[hx, hz], [hx, -hz]], [1, 0.5, 0]),
    face([[-foot, front], [-gap, front]], [[-hx, hz], [-gap, hz]], [0, 0.5, 1]),
    face([[gap, front], [foot, front]], [[gap, hz], [hx, hz]], [0, 0.5, 1]),
  ];
}

function cheeks(M, floor, front, reach) {
  const length = Math.hypot(reach, floor);
  const thick = M.cheek.height + M.cheek.slack;
  const side = M.stairs.width / 2 + M.cheek.width / 2;
  const wall = box(P.paint.base, [M.cheek.width, thick, length], [0, M.cheek.height - thick, 0]);
  return [-1, 1].map((sign) => posed(wall, { tip: Math.atan2(floor, reach), at: [sign * side, floor / 2, front + reach / 2] }));
}

export function moundOpening(M) {
  return M.stairs.width + 2 * M.cheek.width;
}

export function mound(platform, floor) {
  const M = P.mound;
  const reach = M.stairs.steps * M.stairs.run;
  const top = floor - M.curb;
  const out = (run) => (run * (top + M.sink)) / top;
  const base = { left: platform[0] + out(M.runs.left), right: platform[0] + out(M.runs.right), back: platform[1] + out(M.runs.back), front: platform[1] + out(reach), foot: M.foot };
  return [
    box(P.paint.base, [platform[0] * 2, M.curb, platform[1] * 2], [0, top, 0]),
    ...slopes(P.paint.mound, platform, base, [-M.sink, top], moundOpening(M) / 2),
    ...stairs(P.paint.base, M.stairs, floor, platform[1]),
    ...cheeks(M, floor, platform[1], reach),
  ];
}
