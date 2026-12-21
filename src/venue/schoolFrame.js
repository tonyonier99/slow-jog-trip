// 立面座標框（不碰 three，碰撞規劃也能用）：規則見 docs/技術規範.md 第 9 節第 103、143 條。
export function frameOf({ from, to, toward }) {
  const along = [to[0] - from[0], to[1] - from[1]];
  const length = Math.hypot(...along);
  const dir = [along[0] / length, along[1] / length];
  const left = [-dir[1], dir[0]];
  const mid = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
  const sign = (toward[0] - mid[0]) * left[0] + (toward[1] - mid[1]) * left[1] >= 0 ? 1 : -1;
  return { from, length, dir, out: [left[0] * sign, left[1] * sign] };
}

export const spot = ({ from, dir, out }, s, o, y) => [from[0] + dir[0] * s + out[0] * o, y, from[1] + dir[1] * s + out[1] * o];
