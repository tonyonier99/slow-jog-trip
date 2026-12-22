// 祠堂台基與草坡的平面尺寸，不引入 three，碰撞外框與模型共用（見 docs/技術規範.md 第 9 節第 102、106 條）。
import { PALACE_HALL as P } from "./landmarkPalaceConfig.js";

// 見 docs/技術規範.md 第 9 節第 174 條。
export function palacePlatform(fit) {
  const body = [fit.width / 2 - P.overhang, fit.depth / 2 - P.overhang];
  return [body[0] + P.platform.margin + (P.platform.wide ?? 0), body[1] + P.platform.margin];
}

export function moundReach(M) {
  return M.stairs.steps * M.stairs.run + (M.landing?.depth ?? 0);
}

export function moundBase(platform, floor) {
  const M = P.mound;
  const top = floor - M.curb;
  const out = (run) => (run * (top + M.sink)) / top;
  return { top, base: { left: platform[0] + out(M.runs.left), right: platform[0] + out(M.runs.right), back: platform[1] + out(M.runs.back), front: platform[1] + out(moundReach(M)), foot: M.foot } };
}

// plinth.onSlope：見 docs/技術規範.md 第 9 節第 153 條。
export function moundToe(platform, floor) {
  const { top, base } = moundBase(platform, floor);
  const W = P.mound.plinth;
  if (!W?.onSlope) return { top, base };
  const keep = (top - W.height) / (top + P.mound.sink);
  const pull = (edge, value) => platform[edge] + (value - platform[edge]) * keep;
  return { top, base: { left: pull(0, base.left), right: pull(0, base.right), back: pull(1, base.back), front: pull(1, base.front), foot: base.foot } };
}

// P.walk：見 docs/技術規範.md 第 9 節第 174 條「第四輪」；留出正面與側面石階、台基頂可走，回傳幾塊擋人的外框。
export function walkRings(fit) {
  const [hx, hz] = palacePlatform(fit);
  const { stairs, side } = P.mound;
  const { toe, flank, ground, edge } = P.walk;
  const body = [fit.width / 2 - P.overhang, fit.depth / 2 - P.overhang];
  const front = hz + moundReach(P.mound) * (1 - ground / P.platform.height);
  const [left, right] = [stairs.at - stairs.width / 2 - edge, stairs.at + stairs.width / 2 + edge];
  const [low, high] = [side.at - side.width / 2 - edge, side.at + side.width / 2 + edge];
  const [ix, iz, wide] = [hx - edge, hz - edge, hx + flank];
  return [
    [[-ix, iz], [left, iz], [left, front], [-toe, front], [-wide, -hz], [-ix, -hz]],
    [[right, iz], [ix, iz], [ix, high], [wide, high], [toe, front], [right, front]],
    [[ix, low], [wide, low], [wide, -hz - flank], [-wide, -hz - flank], [-wide, -iz], [ix, -iz]],
    [[-body[0], -body[1]], [body[0], -body[1]], [body[0], body[1]], [-body[0], body[1]]],
  ];
}

// 坡面與地面（y = 0）交線圍成的四邊形，局部座標。
export function moundRing(fit) {
  const platform = palacePlatform(fit);
  const { top, base } = moundBase(platform, P.platform.height);
  const share = P.mound.sink / (top + P.mound.sink);
  const cut = ([bx, bz], [tx, tz]) => [bx + (tx - bx) * share, bz + (tz - bz) * share];
  const [hx, hz] = platform;
  return [cut([-base.left, -base.back], [-hx, -hz]), cut([base.right, -base.back], [hx, -hz]), cut([base.foot, base.front], [hx, hz]), cut([-base.foot, base.front], [-hx, hz])];
}
