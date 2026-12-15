import * as THREE from "three";
import { LANDMARK_TEXT as TEXT } from "./landmarkConfig.js";

const css = (hex) => `#${hex.toString(16).padStart(6, "0")}`;

function surface([width, height], ground) {
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [width, height];
  const context = canvas.getContext("2d");
  context.fillStyle = css(ground);
  context.fillRect(0, 0, width, height);
  context.textAlign = "center";
  context.textBaseline = "middle";
  return { canvas, context };
}

function drawColumn(context, text, [centre, top, bottom], width, ink) {
  const letters = [...text];
  const size = Math.min(width, ((bottom - top) / letters.length) * TEXT.fill);
  const step = (bottom - top) / letters.length;
  context.fillStyle = css(ink);
  context.font = `${TEXT.weight} ${Math.round(size)}px ${TEXT.font}`;
  letters.forEach((letter, index) => context.fillText(letter, centre, top + step * (index + 0.5)));
}

function drawRow(context, text, [left, right, middle], height, ink) {
  const letters = [...text];
  const step = (right - left) / letters.length;
  const size = Math.min(height, step * TEXT.fill);
  context.fillStyle = css(ink);
  context.font = `${TEXT.weight} ${Math.round(size)}px ${TEXT.font}`;
  letters.forEach((letter, index) => context.fillText(letter, left + step * (index + 0.5), middle));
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
  drawColumn(context, front, [width * 0.25, ...column], wide, ink);
  drawColumn(context, back ?? front, [width * 0.75, ...column], wide, ink);
  return finished(canvas);
}

export function plaqueMap({ text, ground, ink, upright, aspect, frame = true }) {
  const short = TEXT.plaqueShort;
  const long = Math.round(short * aspect);
  const [width, height] = upright ? [short, long] : [long, short];
  const { canvas, context } = surface([width, height], ground);
  const edge = short * TEXT.plaqueEdge;
  context.strokeStyle = css(ink);
  context.lineWidth = edge / 2;
  if (frame) context.strokeRect(edge / 2, edge / 2, width - edge, height - edge);
  if (upright) drawColumn(context, text, [width / 2, edge * 1.5, height - edge * 1.5], width - edge * 3, ink);
  else drawRow(context, text, [edge * 1.5, width - edge * 1.5, height / 2], height - edge * 3, ink);
  return finished(canvas);
}
