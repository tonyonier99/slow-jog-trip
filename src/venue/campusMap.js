// 規則見 docs/技術規範.md 第 9 節第 216 條「校區配置圖」。
import * as THREE from "three";
import { QUALITY } from "../quality.js";
import { CAMPUS_MAP as M } from "./campusMapConfig.js";

const css = (hex) => `#${hex.toString(16).padStart(6, "0")}`;
const [WIDE, HIGH] = M.pixels;
const [WEST, NORTH, EAST, SOUTH] = M.plan.rect;
const [LEFT, TOP, RIGHT, BASE] = M.plan.box;
const SCALE = Math.min(((RIGHT - LEFT) * WIDE) / (EAST - WEST), ((BASE - TOP) * HIGH) / (SOUTH - NORTH));

// 南在上、西在右。
const placed = ([x, z]) => [LEFT * WIDE + (EAST - x) * SCALE, TOP * HIGH + (SOUTH - z) * SCALE];
const middleOf = (ring) => [0, 1].map((axis) => (Math.min(...ring.map((spot) => spot[axis])) + Math.max(...ring.map((spot) => spot[axis]))) / 2);

function fillRing(context, ring, color) {
  context.fillStyle = css(color);
  context.beginPath();
  ring.map(placed).forEach(([x, y], index) => (index === 0 ? context.moveTo(x, y) : context.lineTo(x, y)));
  context.fill();
}

function drawBand(context) {
  const { height, color, title, english, font, smallFont } = M.band;
  const middle = height * HIGH * 0.52;
  context.fillStyle = css(color);
  context.fillRect(0, 0, WIDE, height * HIGH);
  context.fillStyle = "#f4eef4";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = font;
  context.fillText(title, WIDE * 0.5, middle);
  context.font = smallFont;
  context.fillText(english, WIDE * 0.72, middle + 14);
}

function drawTrack(context) {
  const { at, size, line } = M.track;
  const [x, y] = placed(at);
  const [w, h] = size.map((value) => value * SCALE);
  context.strokeStyle = css(M.plan.court);
  context.lineWidth = line;
  context.beginPath();
  context.roundRect(x - w / 2, y - h / 2, w, h, h / 2);
  context.stroke();
}

function drawPlan(context) {
  const { ground, block, line, lawn, font } = M.plan;
  const [x, y] = placed([EAST, SOUTH]);
  const size = [(EAST - WEST) * SCALE, (SOUTH - NORTH) * SCALE];
  context.fillStyle = css(ground);
  context.fillRect(x, y, ...size);
  context.strokeStyle = css(line);
  context.lineWidth = 3;
  context.strokeRect(x, y, ...size);
  M.lawns.forEach(({ ring }) => fillRing(context, ring, lawn));
  drawTrack(context);
  M.blocks.forEach(({ ring }) => fillRing(context, ring, block));
  context.fillStyle = "#f1ecf6";
  context.font = font;
  context.textAlign = "center";
  M.blocks.forEach(({ number, ring }) => context.fillText(String(number), ...placed(middleOf(ring))));
  context.fillStyle = css(M.here.color);
  context.beginPath();
  context.arc(...placed(M.here.at), M.here.radius, 0, Math.PI * 2);
  context.fill();
}

function drawNames(context) {
  const { from, column, line, rows, codeFont, nameFont, smallFont, indent, drop, ink, tint } = M.list;
  context.textAlign = "left";
  M.names.forEach(({ code, name, english }, index) => {
    const x = (from[0] + Math.floor(index / rows) * column) * WIDE;
    const y = (from[1] + (index % rows) * line) * HIGH;
    const label = `${index + 1}. ${code}`;
    context.fillStyle = css(ink);
    context.font = codeFont;
    context.fillText(label, x, y);
    const start = x + Math.max(indent, context.measureText(label).width + 12);
    context.fillStyle = css(tint);
    context.font = nameFont;
    context.fillText(name, start, y);
    context.font = smallFont;
    context.fillText(english, start, y + drop);
  });
}

export function campusMapMaterial() {
  const share = QUALITY.id === "low" ? M.lowShare : 1;
  const canvas = Object.assign(document.createElement("canvas"), { width: Math.round(WIDE * share), height: Math.round(HIGH * share) });
  const context = canvas.getContext("2d");
  context.scale(share, share);
  context.fillStyle = css(M.paper);
  context.fillRect(0, 0, WIDE, HIGH);
  drawBand(context);
  drawPlan(context);
  drawNames(context);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = M.anisotropy;
  return new THREE.MeshStandardMaterial({ map, roughness: M.roughness });
}
