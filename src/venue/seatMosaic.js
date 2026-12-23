import * as THREE from "three";
import { SEAT_MOSAIC } from "./roadWallConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 9 條例外與第 141 條（使用者特准用程式畫的碎石馬賽克）。
const TURN = Math.PI * 2;
const css = (hex) => `#${hex.toString(16).padStart(6, "0")}`;

function randomFrom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = (random, list) => list[Math.floor(random() * list.length)];

function chip(context, random, [x, y], size, color) {
  const corners = 4 + Math.floor(random() * 3);
  const spread = size * SEAT_MOSAIC.fill;
  context.beginPath();
  Array.from({ length: corners }, (_, index) => {
    const angle = (index / corners) * TURN + random() * 0.6;
    const reach = spread * (0.75 + random() * 0.5);
    return [x + Math.cos(angle) * reach, y + Math.sin(angle) * reach];
  }).forEach(([px, py], index) => (index === 0 ? context.moveTo(px, py) : context.lineTo(px, py)));
  context.closePath();
  context.fillStyle = css(color);
  context.fill();
}

function chipField(context, random, [left, top, width, height], size, colors) {
  const jitter = size * SEAT_MOSAIC.jitter;
  for (let y = top + size / 2; y < top + height + size; y += size) {
    for (let x = left + size / 2; x < left + width + size; x += size) {
      chip(context, random, [x + (random() - 0.5) * jitter, y + (random() - 0.5) * jitter], size, pick(random, colors));
    }
  }
}

function ellipsePath(context, [cx, cy], [rx, ry], angle = 0) {
  context.beginPath();
  context.ellipse(cx, cy, rx, ry, angle, 0, TURN);
}

function petal(context, random, centre, radius, angle, colors) {
  const { petalLength, petalWidth } = SEAT_MOSAIC.flower;
  const reach = radius * petalLength;
  const middle = [centre[0] + Math.cos(angle) * reach * 0.62, centre[1] + Math.sin(angle) * reach * 0.62];
  context.save();
  ellipsePath(context, middle, [reach * 0.62, radius * petalWidth], angle);
  context.fillStyle = css(SEAT_MOSAIC.grout);
  context.fill();
  context.clip();
  chipField(context, random, [middle[0] - reach, middle[1] - reach, reach * 2, reach * 2], SEAT_MOSAIC.petalChip, colors);
  context.restore();
}

function flower(context, random, centre, radius, colors) {
  const { petals, core, wobble } = SEAT_MOSAIC.flower;
  const turn = random() * TURN;
  Array.from({ length: petals }, (_, index) => turn + (index / petals) * TURN + (random() - 0.5) * wobble).forEach((angle) => petal(context, random, centre, radius, angle, colors));
  ellipsePath(context, centre, [radius * core, radius * core]);
  context.fillStyle = css(pick(random, SEAT_MOSAIC.cores));
  context.fill();
}

function flowerRow(context, random, look, [left, top, width, height], names) {
  const [low, high] = look.flower.radius;
  names.forEach((name, index) => {
    const share = (index + 0.5) / names.length;
    const bulge = Math.sqrt(Math.max(0, 1 - (2 * share - 1) ** 2));
    const radius = height * (low + random() * (high - low)) * (0.7 + 0.3 * bulge);
    const centre = [left + width * (0.08 + 0.84 * share) + (random() - 0.5) * radius * 0.5, top + height / 2 + (random() - 0.5) * height * 0.22 * bulge];
    flower(context, random, centre, radius, SEAT_MOSAIC.palette[name]);
  });
}

function outline(context, [cx, cy], [rx, ry], corner) {
  if (!corner) return ellipsePath(context, [cx, cy], [rx, ry]);
  context.beginPath();
  context.roundRect(cx - rx, cy - ry, rx * 2, ry * 2, ry * 2 * corner);
  return undefined;
}

function paintVariant(context, look, { seed, flowers }, row) {
  const [width, height] = look.pixels;
  const { margin, rim, corner } = look;
  const random = randomFrom(seed);
  const box = [margin, row * height + margin, width - margin * 2, height - margin * 2];
  const centre = [width / 2, row * height + height / 2];
  const radii = [box[2] / 2, box[3] / 2];
  context.save();
  outline(context, centre, radii, corner);
  context.fillStyle = css(SEAT_MOSAIC.grout);
  context.fill();
  context.clip();
  chipField(context, random, box, look.chip, SEAT_MOSAIC.whites);
  flowerRow(context, random, look, box, flowers);
  context.restore();
  outline(context, centre, [radii[0] - rim.width / 2, radii[1] - rim.width / 2], corner);
  context.strokeStyle = css(rim.color);
  context.lineWidth = rim.width;
  context.stroke();
}

export const SEAT_MOSAIC_ROWS = SEAT_MOSAIC.variants.length;

export function seatMosaicMaterial(look = SEAT_MOSAIC) {
  const [width, height] = look.pixels;
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [width, height * SEAT_MOSAIC_ROWS];
  const context = canvas.getContext("2d");
  look.variants.forEach((variant, row) => paintVariant(context, look, variant, row));
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = SEAT_MOSAIC.anisotropy;
  return new THREE.MeshStandardMaterial({ map, roughness: SEAT_MOSAIC.roughness, alphaTest: SEAT_MOSAIC.alphaTest, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
}
