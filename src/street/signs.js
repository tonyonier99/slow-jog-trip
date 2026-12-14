import * as THREE from "three";

const PIXELS_PER_METER = 256;
const TEXT_FILL = 0.72;
const EMISSIVE_INTENSITY = 0.3;
const BORDER_SHARE = 0.04;
const TAGLINE = Object.freeze({ share: 0.34, fill: 0.6, weight: 500 });
const ROAD = Object.freeze({ color: "#ecece6", fill: 0.9 });
const TURNED_WHEN_VERTICAL = new Set(["ー", "〜", "－", "・"]);

function canvasFor(widthMeters, heightMeters, colors) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(widthMeters * PIXELS_PER_METER);
  canvas.height = Math.round(heightMeters * PIXELS_PER_METER);
  const context = canvas.getContext("2d");
  context.textAlign = "center";
  context.textBaseline = "middle";
  if (colors) {
    const border = Math.min(canvas.width, canvas.height) * BORDER_SHARE;
    context.fillStyle = colors.background;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.strokeStyle = colors.text;
    context.lineWidth = border / 2;
    context.strokeRect(border, border, canvas.width - border * 2, canvas.height - border * 2);
    context.fillStyle = colors.text;
  }
  return { canvas, context };
}

function fitText(context, text, [maxWidth, maxHeight], font, weight = 700) {
  context.font = `${weight} ${maxHeight}px ${font}`;
  const scale = Math.min(1, maxWidth / context.measureText(text).width);
  context.font = `${weight} ${maxHeight * scale}px ${font}`;
}

function toMaterial(canvas, emissive) {
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return new THREE.MeshStandardMaterial({
    map,
    roughness: 0.6,
    emissive: emissive ? 0xffffff : 0x000000,
    emissiveMap: emissive ? map : null,
    emissiveIntensity: EMISSIVE_INTENSITY,
  });
}

function drawStacked(context, text, [width, height], font, fill) {
  const chars = [...text];
  const cell = height / chars.length;
  context.font = `700 ${Math.min(width, cell) * fill}px ${font}`;
  chars.forEach((char, index) => {
    context.save();
    context.translate(width / 2, cell * (index + 0.5));
    if (TURNED_WHEN_VERTICAL.has(char)) context.rotate(Math.PI / 2);
    context.fillText(char, 0, 0);
    context.restore();
  });
}

export function verticalSign(text, widthMeters, heightMeters, colors, font) {
  const { canvas, context } = canvasFor(widthMeters, heightMeters, colors);
  drawStacked(context, text, [canvas.width, canvas.height], font, TEXT_FILL);
  return toMaterial(canvas, true);
}

export function shopSign(shop, widthMeters, heightMeters, colors, font) {
  const { canvas, context } = canvasFor(widthMeters, heightMeters, colors);
  const usable = canvas.width * 0.9;
  const titleHeight = canvas.height * (1 - TAGLINE.share);
  fitText(context, shop.title, [usable, titleHeight * TEXT_FILL], font);
  context.fillText(shop.title, canvas.width / 2, titleHeight * 0.56);
  fitText(context, shop.tagline, [usable, canvas.height * TAGLINE.share * TAGLINE.fill], font, TAGLINE.weight);
  context.fillText(shop.tagline, canvas.width / 2, titleHeight + (canvas.height * TAGLINE.share) / 2.6);
  return toMaterial(canvas, true);
}

export function textPanel(lines, widthMeters, heightMeters, colors, font, emissive = false) {
  const { canvas, context } = canvasFor(widthMeters, heightMeters, colors);
  const row = canvas.height / lines.length;
  lines.forEach((line, index) => {
    fitText(context, line, [canvas.width * 0.84, row * TEXT_FILL], font);
    context.fillText(line, canvas.width / 2, row * (index + 0.5));
  });
  return toMaterial(canvas, emissive);
}

export function roadText(text, widthMeters, lengthMeters, font) {
  const { canvas, context } = canvasFor(widthMeters, lengthMeters, null);
  const chars = [...text];
  const cell = canvas.height / chars.length;
  context.fillStyle = ROAD.color;
  context.font = `800 ${canvas.width * ROAD.fill}px ${font}`;
  chars.forEach((char, index) => {
    context.save();
    context.translate(canvas.width / 2, cell * (index + 0.5));
    context.scale(1, (cell / canvas.width) * ROAD.fill);
    context.fillText(char, 0, 0);
    context.restore();
  });
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2 });
}
