// 規則見 docs/技術規範.md 第 9 節第 120 條：殿前廣場外緣（牌樓後方）白色石欄杆，方柱、下段實心欄板、上緣扶手，牌樓正中留一段開口。座標是祠堂局部座標；沒設定 PALACE_RAIL 就不畫。
import { PALACE_RAIL as R } from "./landmarkPalaceConfig.js";
import { box, posed } from "./landmarkParts.js";

function run(length) {
  const count = Math.max(1, Math.round(length / R.spacing));
  const posts = Array.from({ length: count + 1 }, (_, index) => box("granite", [R.post, R.height, R.post], [(length * index) / count, 0, 0]));
  const panel = box("granite", [length, R.panel[1], R.panel[0]], [length / 2, R.panel[2], 0]);
  const rail = box("granite", [length, R.rail[1], R.rail[0]], [length / 2, R.height - R.rail[1] - R.rail[2], 0]);
  return [...posts, panel, rail];
}

function piece([ax, az], [bx, bz]) {
  const length = Math.hypot(bx - ax, bz - az);
  return run(length).map((item) => posed(item, { yaw: -Math.atan2(bz - az, bx - ax), at: [ax, 0, az] }));
}

export function plazaRail() {
  if (!R) return [];
  const [[ax, az], [bx, bz]] = R.edge;
  const at = (x) => [x, az + ((bz - az) * (x - ax)) / (bx - ax)];
  return [piece(at(ax), at(-R.gap)), piece(at(R.gap), at(bx))].flat();
}
