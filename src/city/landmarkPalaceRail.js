// 規則見 docs/技術規範.md 第 9 節第 120 條：殿前廣場外緣（牌樓後方）白色石欄杆，方柱、下段實心欄板、上緣扶手，牌樓正中留一段開口。座標是祠堂局部座標；沒設定 PALACE_RAIL 就不畫。
// 第 135 條：台基頂上一圈也改用同款石欄杆（PALACE_HALL.stoneRail，間距可另給）；沒設定照舊用木構欄杆。
import { PALACE_HALL as P, PALACE_RAIL as R } from "./landmarkPalaceConfig.js";
import { box, posed } from "./landmarkParts.js";

function run(length, spec) {
  const count = Math.max(1, Math.round(length / spec.spacing));
  const posts = Array.from({ length: count + 1 }, (_, index) => box("granite", [spec.post, spec.height, spec.post], [(length * index) / count, 0, 0]));
  const panel = box("granite", [length, spec.panel[1], spec.panel[0]], [length / 2, spec.panel[2], 0]);
  const rail = box("granite", [length, spec.rail[1], spec.rail[0]], [length / 2, spec.height - spec.rail[1] - spec.rail[2], 0]);
  return [...posts, panel, rail];
}

function piece([ax, az], [bx, bz], spec = R, y = 0) {
  const length = Math.hypot(bx - ax, bz - az);
  return run(length, spec).map((item) => posed(item, { yaw: -Math.atan2(bz - az, bx - ax), at: [ax, y, az] }));
}

export function plazaRail() {
  if (!R) return [];
  const [[ax, az], [bx, bz]] = R.edge;
  const at = (x) => [x, az + ((bz - az) * (x - ax)) / (bx - ax)];
  return [piece(at(ax), at(-R.gap)), piece(at(R.gap), at(bx))].flat();
}

// side：側面石階開口（見 docs/技術規範.md 第 9 節第 174 條）；沒設定照舊三面整圈。
function sideRuns([hx, hz], side) {
  const plain = (x) => [[[x, -hz], [x, hz]]];
  const split = (x) => [[[x, -hz], [x, side.at - side.width / 2]], [[x, side.at + side.width / 2], [x, hz]]];
  return [[[hx, -hz], [-hx, -hz]], ...[-hx, hx].flatMap((x) => (side && Math.sign(x) === side.sign ? split(x) : plain(x)))];
}

// at：正面開口中心（見 docs/技術規範.md 第 9 節第 174 條「第四輪」）；沒設照舊在正中。
export function platformRail([hx, hz], y, opening, side, at = 0) {
  const spec = { ...R, ...P.stoneRail };
  const front = opening > 0 ? [[[-hx, hz], [at - opening / 2, hz]], [[at + opening / 2, hz], [hx, hz]]] : [[[-hx, hz], [hx, hz]]];
  return [...front, ...sideRuns([hx, hz], side)].flatMap(([a, b]) => piece(a, b, spec, y));
}
