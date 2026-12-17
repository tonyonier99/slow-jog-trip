// 規則見 docs/技術規範.md 第 9 節第 69 條（招牌文字圖集：執行時用系統字型排版，一張圖、跟房子零件同一個材質）。
import * as THREE from "three";
import { SIGN_ATLAS as A, SIGN_LOOK as L, SIGN_NAMES as N } from "./signConfig.js";
import { hash } from "./planMath.js";

const VERTICAL_TURN = new Set(["ー", "－", "—", "‧"]);

function cellsOf(group, count, size) {
  const scale = size / A.base;
  return Array.from({ length: count }, (_, index) => {
    const [column, row] = [index % group.columns, Math.floor(index / group.columns)];
    const box = [column * group.cell[0] * scale, (group.top + row * group.cell[1]) * scale, group.cell[0] * scale, group.cell[1] * scale];
    const trim = L.inset * scale * 0.5;
    return Object.freeze({ box, u0: (box[0] + trim) / size, u1: (box[0] + box[2] - trim) / size, v0: 1 - (box[1] + box[3] - trim) / size, v1: 1 - (box[1] + trim) / size });
  });
}

export function signCells(size) {
  return Object.freeze({
    boards: Object.freeze(cellsOf(A.boards, N.boards.length, size)),
    banners: Object.freeze(cellsOf(A.banners, N.banners.length, size)),
    blades: Object.freeze(cellsOf(A.blades, N.blades.length, size)),
  });
}

const paletteOf = (index) => L.palettes[(index * 5 + 2) % L.palettes.length];
const fontOf = (index) => (hash(index, 17) < L.serifShare ? L.serif : L.font);

function fitText(context, text, width, height, font, weight) {
  context.font = `${weight} ${height}px ${font}`;
  const scale = Math.min(1, width / Math.max(1, context.measureText(text).width));
  context.font = `${weight} ${height * scale}px ${font}`;
}

function paintPlate(context, [x, y, width, height], palette, inset) {
  context.fillStyle = palette.back;
  context.fillRect(x + inset, y + inset, width - inset * 2, height - inset * 2);
  const rim = Math.min(width, height) * L.rim;
  context.strokeStyle = palette.line;
  context.lineWidth = rim * 0.5;
  context.strokeRect(x + inset + rim, y + inset + rim, width - inset * 2 - rim * 2, height - inset * 2 - rim * 2);
}

function drawBoard(context, entry, cell, palette, font, inset) {
  const [x, y, width, height] = cell.box;
  paintPlate(context, cell.box, palette, inset);
  context.fillStyle = palette.text;
  fitText(context, entry.title, width * 0.8, height * 0.5, font, 900);
  context.fillText(entry.title, x + width / 2, y + height * 0.4);
  context.fillStyle = palette.line;
  fitText(context, entry.line, width * 0.78, height * 0.17, L.font, 600);
  context.fillText(entry.line, x + width / 2, y + height * 0.78);
}

function drawBlade(context, text, cell, palette, font, inset) {
  const [x, y, width, height] = cell.box;
  paintPlate(context, cell.box, palette, inset);
  context.fillStyle = palette.text;
  const chars = [...text];
  const step = (height * 0.86) / Math.max(chars.length, 3);
  const top = y + (height - step * chars.length) / 2;
  context.font = `900 ${Math.min(width * 0.66, step * 0.86)}px ${font}`;
  chars.forEach((char, index) => {
    context.save();
    context.translate(x + width / 2, top + step * (index + 0.5));
    if (VERTICAL_TURN.has(char)) context.rotate(Math.PI / 2);
    context.fillText(char, 0, 0);
    context.restore();
  });
}

export function createSignAtlas(size) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  context.textAlign = "center";
  context.textBaseline = "middle";
  const cells = signCells(size);
  const inset = (L.inset * size) / A.base;
  N.boards.forEach((entry, index) => drawBoard(context, entry, cells.boards[index], paletteOf(index), fontOf(index), inset));
  N.banners.forEach((entry, index) => drawBoard(context, entry, cells.banners[index], L.banner[index % L.banner.length], L.font, inset));
  N.blades.forEach((text, index) => drawBlade(context, text, cells.blades[index], paletteOf(index + 3), fontOf(index + 7), inset));
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return Object.freeze({ texture, cells });
}
