// 祠堂台基與草坡的平面尺寸，不引入 three，碰撞外框與模型共用（見 docs/技術規範.md 第 9 節第 102、106 條）。
import { PALACE_HALL as P } from "./landmarkPalaceConfig.js";

export function palacePlatform(fit) {
  const body = [fit.width / 2 - P.overhang, fit.depth / 2 - P.overhang];
  return [body[0] + P.platform.margin, body[1] + P.platform.margin];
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

// 坡面與地面（y = 0）交線圍成的四邊形，局部座標。
export function moundRing(fit) {
  const platform = palacePlatform(fit);
  const { top, base } = moundBase(platform, P.platform.height);
  const share = P.mound.sink / (top + P.mound.sink);
  const cut = ([bx, bz], [tx, tz]) => [bx + (tx - bx) * share, bz + (tz - bz) * share];
  const [hx, hz] = platform;
  return [cut([-base.left, -base.back], [-hx, -hz]), cut([base.right, -base.back], [hx, -hz]), cut([base.foot, base.front], [hx, hz]), cut([-base.foot, base.front], [-hx, hz])];
}
