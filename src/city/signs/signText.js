// 規則見 docs/技術規範.md 第 9 節第 201 條（招牌上的字：壓扁拉長、描邊、陰影、立體側面、直書、點矩陣）。
import { BUILD } from "./signArtConfig.js";
import { fontOf } from "./signFonts.js";

const TURNED = new Set(["ー", "－", "—", "-", "・", "～"]);
const HANGUL_FREE = /^[\x20-\x7e]+$/;
const DEFAULT = Object.freeze({ align: "center", stretch: Object.freeze([0.7, 1.16]), fill: 0.9 });

export const partOf = ([x, y, w, h], [x0, y0, x1, y1]) => [x + w * x0, y + h * y0, w * (x1 - x0), h * (y1 - y0)];

function setFont(ctx, key, size) {
  const { weight, family } = fontOf(key);
  ctx.font = `${weight} ${size}px ${family}`;
}

function stamp(ctx, text, pen, size) {
  const { ink, rim, shade, solid, mono } = pen;
  if (mono) {
    ctx.fillStyle = "#fff";
    ctx.fillText(text, 0, 0);
    return;
  }
  ctx.lineJoin = "round";
  if (shade) {
    ctx.fillStyle = shade;
    ctx.strokeStyle = shade;
    ctx.lineWidth = size * 0.16;
    ctx.strokeText(text, size * 0.055, size * 0.06);
  }
  if (rim) {
    ctx.strokeStyle = rim;
    ctx.lineWidth = size * 0.15;
    ctx.strokeText(text, 0, 0);
  }
  if (solid) extrude(ctx, text, solid, size);
  ctx.fillStyle = ink;
  ctx.fillText(text, 0, 0);
}

function extrude(ctx, text, side, size) {
  const depth = Math.max(2, (size / 100) * BUILD.extrude);
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.55)";
  ctx.shadowBlur = BUILD.shadowBlur * side.scale;
  ctx.shadowOffsetX = depth * 1.3 * side.scale;
  ctx.shadowOffsetY = depth * 1.6 * side.scale;
  ctx.fillStyle = side.color;
  ctx.fillText(text, depth, depth);
  ctx.restore();
  ctx.fillStyle = side.color;
  for (let step = depth; step > 0; step -= 1) ctx.fillText(text, step, step);
}

export function writeLine(ctx, text, key, box, pen, options = {}) {
  if (!text) return;
  const { align, stretch, fill, slant = 0 } = { ...DEFAULT, ...options };
  const [x, y, w, h] = box;
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  let size = h * fill * (HANGUL_FREE.test(text) ? 1.12 : 1);
  setFont(ctx, key, size);
  const wide = ctx.measureText(text).width;
  if (wide * stretch[0] > w) size *= w / (wide * stretch[0]);
  setFont(ctx, key, size);
  const metric = ctx.measureText(text);
  const squeeze = Math.min(stretch[1], Math.max(stretch[0], w / metric.width));
  const rise = (metric.actualBoundingBoxAscent - metric.actualBoundingBoxDescent) / 2;
  const left = align === "center" ? x + w / 2 : x;
  ctx.save();
  ctx.translate(left, y + h / 2 + rise);
  ctx.transform(squeeze, 0, -slant, 1, slant * -rise, 0);
  stamp(ctx, text, pen, size);
  ctx.restore();
}

export function writeColumn(ctx, text, key, [x, y, w, h], pen, fill = 0.9) {
  const chars = [...text];
  const step = h / chars.length;
  const size = Math.min(w, step * 1.12) * fill;
  const tall = Math.min(1.25, (step * 0.94) / size);
  const wide = Math.min(1.12, (w * 0.94) / size);
  setFont(ctx, key, size);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  chars.forEach((char, index) => {
    ctx.save();
    ctx.translate(x + w / 2, y + step * (index + 0.5));
    if (TURNED.has(char)) ctx.rotate(Math.PI / 2);
    ctx.scale(wide, tall);
    stamp(ctx, char, pen, size);
    ctx.restore();
  });
}

export function writeDots(ctx, text, [x, y, w, h], ink) {
  const rows = BUILD.ledRows;
  const columns = Math.round((w / h) * rows);
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [columns, rows];
  const small = canvas.getContext("2d", { willReadFrequently: true });
  small.fillStyle = "#fff";
  writeLine(small, text, "pixel", [1, 1, columns - 2, rows - 2], { mono: true }, { stretch: [0.6, 1], fill: 0.88 });
  const { data } = small.getImageData(0, 0, columns, rows);
  const pitch = h / rows;
  ctx.fillStyle = ink;
  for (let index = 0; index < columns * rows; index += 1) {
    if (data[index * 4 + 3] > 110) ctx.fillRect(x + (index % columns) * pitch, y + Math.floor(index / columns) * pitch, pitch * 0.72, pitch * 0.72);
  }
}
