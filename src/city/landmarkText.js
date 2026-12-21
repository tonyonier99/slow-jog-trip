import * as THREE from "three";
import { LANDMARK_TEXT as TEXT } from "./landmarkConfig.js";

const css = (hex) => `#${hex.toString(16).padStart(6, "0")}`;

function surface([width, height], ground) {
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [width, height];
  const context = canvas.getContext("2d");
  if (ground !== null) {
    context.fillStyle = css(ground);
    context.fillRect(0, 0, width, height);
  }
  context.textAlign = "center";
  context.textBaseline = "middle";
  return { canvas, context };
}

// 見 docs/技術規範.md 第 9 節第 104 條「棟名加深」：stroke 是字描邊的粗細（占字高的比例），0 就不描，與原本一樣。
function inked(context, letter, x, y, size, stroke) {
  context.fillText(letter, x, y);
  if (stroke <= 0) return;
  context.lineWidth = size * stroke;
  context.strokeText(letter, x, y);
}

// 見 docs/技術規範.md 第 9 節第 169 條「校名柱」：letterFill 沒設照舊用 TEXT.fill。
function drawColumn(context, text, [centre, top, bottom], width, { ink, font, stroke = 0, letterFill = TEXT.fill }) {
  const letters = [...text];
  const size = Math.min(width, ((bottom - top) / letters.length) * letterFill);
  const step = (bottom - top) / letters.length;
  context.fillStyle = css(ink);
  context.font = `${TEXT.weight} ${Math.round(size)}px ${font}`;
  context.strokeStyle = css(ink);
  letters.forEach((letter, index) => inked(context, letter, centre, top + step * (index + 0.5), size, stroke));
}

function drawRow(context, text, [left, right, middle], height, { ink, font, stroke = 0 }) {
  const letters = [...text];
  const step = (right - left) / letters.length;
  const size = Math.min(height, step * TEXT.fill);
  context.fillStyle = css(ink);
  context.font = `${TEXT.weight} ${Math.round(size)}px ${font}`;
  context.strokeStyle = css(ink);
  letters.forEach((letter, index) => inked(context, letter, left + step * (index + 0.5), middle, size, stroke));
}

function drawPanels(context, text, [left, right, middle], height, { ink, font }) {
  const panels = text.split(TEXT.panelBreak);
  const step = (right - left) / panels.length;
  context.fillStyle = css(ink);
  panels.forEach((words, index) => {
    context.font = `${TEXT.weight} ${Math.round(height * TEXT.fill)}px ${font}`;
    const room = (step * TEXT.fill) / Math.max(1, context.measureText(words).width);
    context.font = `${TEXT.weight} ${Math.round(height * TEXT.fill * Math.min(1, room))}px ${font}`;
    context.fillText(words, left + step * (index + 0.5), middle);
  });
}

function finished(canvas) {
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = TEXT.anisotropy;
  return map;
}

export function lanternMap({ front, back, ground, ink, aspect }) {
  const height = TEXT.lanternHeight;
  const width = Math.round(height * aspect);
  const { canvas, context } = surface([width, height], ground);
  const column = [height * TEXT.lanternTop, height * (1 - TEXT.lanternTop)];
  const wide = height * TEXT.lanternWide;
  const pen = { ink, font: TEXT.font };
  drawColumn(context, front, [width * 0.25, ...column], wide, pen);
  drawColumn(context, back ?? front, [width * 0.75, ...column], wide, pen);
  return finished(canvas);
}

export function plaqueMap({ text, ground, ink, upright, aspect, frame = true, font = TEXT.font, panels = false, stroke = 0, letterFill = TEXT.fill }) {
  const short = TEXT.plaqueShort;
  const long = Math.round(short * aspect);
  const [width, height] = upright ? [short, long] : [long, short];
  const { canvas, context } = surface([width, height], ground);
  const edge = short * TEXT.plaqueEdge;
  context.strokeStyle = css(ink);
  context.lineWidth = edge / 2;
  if (frame) context.strokeRect(edge / 2, edge / 2, width - edge, height - edge);
  const pen = { ink, font, stroke, letterFill };
  if (upright) drawColumn(context, text, [width / 2, edge * 1.5, height - edge * 1.5], width - edge * 3, pen);
  else if (panels) drawPanels(context, text, [edge * 1.5, width - edge * 1.5, height / 2], height - edge * 3, pen);
  else drawRow(context, text, [edge * 1.5, width - edge * 1.5, height / 2], height - edge * 3, pen);
  return finished(canvas);
}
