// 規則見 docs/技術規範.md 第 9 節第 164 條「第三輪」：北段二樓以上的波浪鋁板鰭片（相鄰兩片反向彎，交錯成菱形開口）、後面的深色窗帶與橫桿。
import { QUALITY } from "../quality.js";

const pair = (a, b) => Object.freeze([a, b]);
const FACE = 2.3;
const FINS = Object.freeze({ span: pair(-25.0, 24.6), y: pair(4.7, 15.1), every: 0.95, sway: 0.3, waves: 1.5, deep: 0.42, out: 0.3, bulge: 0.3, parts: QUALITY.id === "low" ? 6 : 10, light: 0xd3d5d5, shade: 0xaeb1b2 });
const WALL = Object.freeze({ span: pair(-25.1, 27.7), dark: 0x595d60, glass: 0x35424b, frame: 0x8c9194, slab: 0xb1b1ad, tube: 0xa9adaf });

function finStrip(index, count) {
  const { span: [s0, s1], y: [y0, y1], sway, waves, deep, out, bulge, parts, light, shade } = FINS;
  const middle = s0 + ((s1 - s0) * index) / count;
  const turn = index % 2 === 0 ? 1 : -1;
  const at = (share) => {
    const wave = Math.sin(share * waves * Math.PI * 2) * turn;
    return { s: middle + sway * wave, y: y0 + (y1 - y0) * share, t: FACE + out + bulge * Math.sin(share * Math.PI), lean: 0.16 * wave };
  };
  return Array.from({ length: parts }, (_, part) => [at(part / parts), at((part + 1) / parts)]).map(([a, b]) => ({
    points: [[a.s - a.lean, a.y, a.t], [b.s - b.lean, b.y, b.t], [b.s + b.lean, b.y, b.t + deep], [a.s + a.lean, a.y, a.t + deep]],
    color: turn > 0 ? light : shade,
  }));
}

export function wenhwaUpper(near) {
  const count = Math.round((FINS.span[1] - FINS.span[0]) / FINS.every);
  const fixed = (spec) => ({ near, span: WALL.span, fixed: true, ...spec });
  const band = (low, high) => fixed({ kind: "grid", y: pair(low, high), out: pair(FACE, FACE + 0.04), glass: WALL.glass, barColor: WALL.frame, bar: 0.07, cols: 26, rows: 1 });
  const tube = (y) => fixed({ kind: "panel", y: pair(y, y + 0.07), out: pair(FACE + 0.42, FACE + 0.49), color: WALL.tube });
  return [
    fixed({ kind: "panel", y: pair(5.0, 15.0), out: pair(0, FACE), color: WALL.dark }),
    band(5.8, 7.9), band(9.2, 11.3), band(12.5, 14.4),
    fixed({ kind: "panel", y: pair(4.75, 5.05), out: pair(0, FACE + 0.55), color: WALL.slab }),
    fixed({ kind: "panel", y: pair(15.0, 15.25), out: pair(-0.2, FACE + 0.5), color: WALL.slab }),
    tube(8.4), tube(11.8),
    fixed({ kind: "quads", span: pair(0, 0), quads: Array.from({ length: count + 1 }, (_, index) => finStrip(index, count)).flat() }),
  ];
}
