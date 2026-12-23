import { hash } from "../city/planMath.js";
import { LEAF_CARD_ATLAS } from "./leafCardConfig.js";

const pick = ([low, high], share) => low + (high - low) * share;

export function washed(image, wash) {
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [image.width, image.height];
  const context = canvas.getContext("2d");
  context.drawImage(image, 0, 0);
  context.globalCompositeOperation = "multiply";
  context.fillStyle = wash;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.globalCompositeOperation = "destination-in";
  context.drawImage(image, 0, 0);
  return canvas;
}

function stampAt(context, sheet, { x, y, reach, seed, salt }) {
  const wide = context.canvas.width;
  const [cols, rows] = LEAF_CARD_ATLAS.grid;
  const cells = LEAF_CARD_ATLAS.vineCells;
  const cell = cells[Math.floor(hash(seed, salt + 5) * cells.length)];
  const [cw, ch] = [sheet.width / cols, sheet.height / rows];
  const turn = hash(seed, salt + 6) * Math.PI * 2;
  [-wide, 0, wide].filter((shift) => x + shift > -reach && x + shift < wide + reach).forEach((shift) => {
    context.setTransform(Math.cos(turn), Math.sin(turn), -Math.sin(turn), Math.cos(turn), x + shift, y);
    context.drawImage(sheet, (cell % cols) * cw, Math.floor(cell / cols) * ch, cw, ch, -reach / 2, -reach / 2, reach, reach);
  });
}

function strandStamps(sheet, perMeter) {
  const { count, from, reach, every, size } = sheet.strands;
  return Array.from({ length: count }, (_, index) => index).flatMap((index) => {
    const along = hash(index, sheet.salt + 11) * sheet.tile;
    const low = from - pick(reach, hash(index, sheet.salt + 12) ** 1.6);
    const steps = Math.ceil((from - low) / every);
    return Array.from({ length: steps }, (_, step) => {
      const seed = index * 100 + step;
      const taper = 1 - 0.45 * (step / steps);
      return { x: (along + (hash(seed, sheet.salt + 13) - 0.5) * 0.12) * perMeter, up: from - step * every, reach: pick(size, hash(seed, sheet.salt + 14)) * taper * perMeter, seed };
    });
  });
}

function bodyStamps(sheet, layer, order, perMeter) {
  const { tile, tall, salt } = sheet;
  return Array.from({ length: layer.count }, (_, index) => {
    const seed = (order + 1) * 1e4 + index;
    return { x: hash(seed, salt) * tile * perMeter, up: pick([layer.from, tall], hash(seed, salt + 1)), reach: pick(layer.size, hash(seed, salt + 2)) * perMeter, seed };
  });
}

function fillBody(context, sheet, perMeter) {
  const { height } = context.canvas;
  context.fillStyle = sheet.ground;
  context.fillRect(0, 0, context.canvas.width, height - sheet.solid * perMeter);
}

export function paintDrape(image, sheet) {
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = sheet.pixels;
  const context = canvas.getContext("2d");
  const perMeter = canvas.width / sheet.tile;
  fillBody(context, sheet, perMeter);
  sheet.layers.forEach((layer, order) => {
    const leaves = washed(image, layer.wash);
    const stamps = [...bodyStamps(sheet, layer, order, perMeter), ...(layer.strands ? strandStamps(sheet, perMeter) : [])];
    stamps.forEach((stamp) => stampAt(context, leaves, { ...stamp, y: canvas.height - stamp.up * perMeter, salt: sheet.salt + order * 20 }));
  });
  return canvas;
}
