// 規則見 docs/技術規範.md 第 9 節第 75 條：牌面只寫字（直書由右到左、橫書由上到下），底色與框線照街景；不畫徽章與商標。
import * as THREE from "three";

const css = (hex) => `#${hex.toString(16).padStart(6, "0")}`;

function fitFont(context, value, box, look) {
  const letters = [...value];
  const cjk = /[㐀-鿿]/.test(value);
  const guess = cjk ? Math.min(box.height, box.width / letters.length) : box.height;
  context.font = `${look.weight} ${Math.round(guess)}px ${look.font}`;
  const wide = context.measureText(value).width;
  const size = wide > box.width ? (guess * box.width) / wide : guess;
  context.font = `${look.weight} ${Math.round(size * look.fill)}px ${look.font}`;
}

function drawRows(context, rows, rect, look) {
  const total = rows.reduce((sum, row) => sum + row.share, 0);
  let top = rect.y;
  rows.forEach((row) => {
    const height = (rect.h * row.share) / total;
    context.fillStyle = css(row.ink);
    fitFont(context, row.value, { width: rect.w, height }, look);
    context.fillText(row.value, rect.x + rect.w / 2, top + height / 2);
    top += height;
  });
}

function drawColumns(context, columns, rect, look) {
  const width = rect.w / columns.length;
  columns.forEach((column, index) => {
    const letters = [...column.value];
    const step = rect.h / letters.length;
    const size = Math.min(width, step) * look.fill;
    const centre = rect.x + rect.w - width * (index + 0.5);
    context.fillStyle = css(column.ink);
    context.font = `${look.weight} ${Math.round(size)}px ${look.font}`;
    letters.forEach((letter, k) => context.fillText(letter, centre, rect.y + step * (k + 0.5)));
  });
}

// 三角牌：牌面幾何是外接圓內的正三角形（尖朝上），這裡照同一個外接圓畫，見 docs/技術規範.md 第 9 節第 137 條。
function triangle(context, cell, radius) {
  const [cx, cy] = [cell.x + cell.w / 2, cell.y + cell.h / 2];
  [0, 1, 2].forEach((k) => context.lineTo(cx + radius * Math.cos(-Math.PI / 2 + (k * Math.PI * 2) / 3), cy + radius * Math.sin(-Math.PI / 2 + (k * Math.PI * 2) / 3)));
  context.closePath();
}

function fillShape(context, sign, cell, inset) {
  if (!sign.round && !sign.triangle) return context.fillRect(cell.x + inset, cell.y + inset, cell.w - inset * 2, cell.h - inset * 2);
  context.beginPath();
  if (sign.round) context.arc(cell.x + cell.w / 2, cell.y + cell.h / 2, cell.w / 2 - inset * 2, 0, Math.PI * 2);
  else triangle(context, cell, cell.w / 2 - inset * 4);
  context.fill();
}

function drawFace(context, sign, cell, look) {
  const edge = Math.round(Math.min(cell.w, cell.h) * look.frame);
  context.fillStyle = css(sign.frame);
  fillShape(context, sign, cell, 0);
  context.fillStyle = css(sign.ground);
  fillShape(context, sign, cell, edge);
  const inner = { x: cell.x + edge * (sign.round ? 2 : 1), y: cell.y + edge * (sign.round ? 2 : 1), w: cell.w - edge * (sign.round ? 4 : 2), h: cell.h - edge * (sign.round ? 4 : 2) };
  if (sign.panel) {
    context.fillStyle = css(sign.panel.color);
    context.fillRect(inner.x + edge, inner.y + inner.h * sign.panel.from, inner.w - edge * 2, inner.h * (1 - sign.panel.from) - edge);
  }
  const text = { x: inner.x + edge, y: inner.y + edge, w: inner.w - edge * 2, h: inner.h - edge * 2 };
  if (sign.rows) drawRows(context, sign.rows, text, look);
  if (sign.columns) drawColumns(context, sign.columns, text, look);
}

function packCells(signs, look) {
  let [x, y] = [0, 0];
  return signs.map((sign) => {
    const w = Math.round((look.rowPixels * sign.size[0]) / sign.size[1]);
    if (x + w > look.width) [x, y] = [0, y + look.rowPixels + look.pad];
    const cell = { x, y, w, h: look.rowPixels };
    x += w + look.pad;
    return cell;
  });
}

function textured(canvas) {
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}

export function signAtlas(signs, look) {
  const cells = packCells(signs, look);
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [look.width, Math.max(...cells.map((cell) => cell.y + cell.h))];
  const context = canvas.getContext("2d");
  [context.textAlign, context.textBaseline] = ["center", "middle"];
  signs.forEach((sign, index) => drawFace(context, sign, cells[index], look));
  const uv = (cell) => [cell.x / canvas.width, 1 - (cell.y + cell.h) / canvas.height, (cell.x + cell.w) / canvas.width, 1 - cell.y / canvas.height];
  return { map: textured(canvas), rects: cells.map(uv) };
}

export function singleFace(sign, look) {
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = sign.pixels;
  const context = canvas.getContext("2d");
  [context.textAlign, context.textBaseline] = ["center", "middle"];
  drawFace(context, sign, { x: 0, y: 0, w: canvas.width, h: canvas.height }, look);
  return textured(canvas);
}
