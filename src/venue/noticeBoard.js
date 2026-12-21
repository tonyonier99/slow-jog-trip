import * as THREE from "three";
import { NOTICE_BOARD } from "./noticeBoardConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 141 條（花蓮高中布告欄：排版出來的校內公告，只有文字，不放校徽商標）。
const css = (hex) => `#${hex.toString(16).padStart(6, "0")}`;

function sheetBox(index) {
  const [width, height] = NOTICE_BOARD.pixels;
  const { columns, rows, pad, gap } = NOTICE_BOARD.layout;
  const cell = [(width - pad * 2 - gap * (columns - 1)) / columns, (height - pad * 2 - gap * (rows - 1)) / rows];
  const [column, row] = [index % columns, Math.floor(index / columns)];
  return [pad + column * (cell[0] + gap), pad + row * (cell[1] + gap), cell[0], cell[1]];
}

function writeSheet(context, { title, lines, paper, ink }, index) {
  const [x, y, width, height] = sheetBox(index);
  const { tilt, titleFont, lineFont, inset, lineGap, rule } = NOTICE_BOARD.sheet;
  context.save();
  context.translate(x + width / 2, y + height / 2);
  context.rotate(tilt[index % tilt.length]);
  context.fillStyle = css(paper);
  context.fillRect(-width / 2, -height / 2, width, height);
  context.fillStyle = css(ink);
  context.textAlign = "center";
  context.textBaseline = "top";
  context.font = titleFont;
  context.fillText(title, 0, -height / 2 + inset);
  context.fillRect(-width / 2 + inset, -height / 2 + inset + lineGap, width - inset * 2, rule);
  context.font = lineFont;
  lines.forEach((text, line) => context.fillText(text, 0, -height / 2 + inset + lineGap * (line + 1.4)));
  context.restore();
}

export function noticeMaterial() {
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = NOTICE_BOARD.pixels;
  const context = canvas.getContext("2d");
  context.fillStyle = css(NOTICE_BOARD.felt);
  context.fillRect(0, 0, canvas.width, canvas.height);
  NOTICE_BOARD.sheets.forEach((sheet, index) => writeSheet(context, sheet, index));
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = NOTICE_BOARD.anisotropy;
  return new THREE.MeshStandardMaterial({ map, roughness: NOTICE_BOARD.roughness });
}
