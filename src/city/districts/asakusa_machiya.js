import { CITY } from "../cityConfig.js";
import { frameOf, pushBox } from "../detailBuffers.js";
import { hash } from "../planMath.js";
import { MACHIYA_SHOPS } from "./asakusa_names.js";
import { PALETTE, lotsOf, pushBackWall, pushTiledEave } from "./asakusa_parts.js";

const MACHIYA = Object.freeze({
  lot: 4.8,
  most: 6,
  minLength: 3.2,
  opening: Object.freeze({ low: 0.05, high: 2.4, inset: 0.3, proud: 0.03 }),
  curtain: Object.freeze({ low: 1.55, high: 2.4, inset: 0.45, out: 0.05, thick: 0.03, rim: 0.07, aspect: 4, proud: 0.012 }),
  curtainLabels: Object.freeze(["indigo", "red", "green", "wood", "paper"]),
  hisashi: Object.freeze({ top: 3.05, drop: 0.5, reach: 1.05, fascia: 0.13, ridge: 0.18 }),
  kanban: Object.freeze({ low: 3.15, high: 4.05, inset: 0.35, out: 0.14, depth: 0.1, rim: 0.12, aspect: 4.2, proud: 0.015, gilt: 0.6 }),
  lattice: Object.freeze({ low: 0.33, high: 0.15, width: 0.66, slat: 0.05, gap: 0.3, out: 0.08, rail: 0.07, most: 8 }),
  sode: Object.freeze({ low: 3.4, high: 5.2, width: 0.07, from: 0.25, to: 1.0, share: 0.5, margin: Object.freeze([0.1, 0.06]), dark: 0.5 }),
  cornice: Object.freeze({ height: 0.22, out: 0.35 }),
});

function pushLattice(buffers, frame, [from, to], storey) {
  const { low, high, width, slat, gap, out, rail, most } = MACHIYA.lattice;
  const middle = (from + to) / 2;
  const half = ((to - from) * width) / 2;
  const [bottom, top] = [(storey + low) * CITY.levelHeight, (storey + 1 - high) * CITY.levelHeight];
  pushBox(buffers, frame, [middle - half, middle + half], [bottom - rail, bottom], [0, out + rail], PALETTE.darkWood);
  pushBox(buffers, frame, [middle - half, middle + half], [top, top + rail], [0, out + rail], PALETTE.darkWood);
  const step = Math.max(gap, (half * 2) / most);
  for (let at = middle - half; at <= middle + half - slat; at += step) pushBox(buffers, frame, [at, at + slat], [bottom, top], [0, out], PALETTE.wood);
}

function pushKanban(buffers, frame, [from, to], roll, name) {
  const { low, high, inset, out, depth, rim, aspect, proud, gilt } = MACHIYA.kanban;
  const middle = (from + to) / 2;
  const half = Math.min((to - from) / 2 - inset - rim, ((high - low - rim * 2) * aspect) / 2);
  pushBox(buffers, frame, [from + inset, to - inset], [low, high], [out, out + depth], roll < gilt ? PALETTE.darkWood : PALETTE.lacquer);
  buffers.label?.({ frame, s: [middle - half, middle + half], y: [low + rim, high - rim], t: out + depth + proud, text: name.title, palette: roll < gilt ? "plaque" : "black", serif: true });
}

function pushSode(buffers, frame, from, roll, name) {
  const { low, high, width, to, margin, dark } = MACHIYA.sode;
  const at = from + MACHIYA.sode.from;
  const [edge, end] = margin;
  pushBox(buffers, frame, [at, at + width], [low, high], [MACHIYA.sode.from, to], roll < dark ? PALETTE.darkWood : PALETTE.signWhite);
  buffers.label?.({ frame, s: at + width / 2, y: [low + edge, high - edge], t: [MACHIYA.sode.from + end, to - end], text: name.short, palette: roll < dark ? "plaque" : "paper", upright: true, serif: true, thick: width });
}

function pushCurtain(buffers, frame, [from, to], index) {
  const { low, high, inset, out, thick, rim, aspect, proud } = MACHIYA.curtain;
  const color = PALETTE.curtains[index % PALETTE.curtains.length];
  pushBox(buffers, frame, [from + inset, to - inset], [low, high], [out, out + thick], color);
  const middle = (from + to) / 2;
  const half = Math.min((to - from) / 2 - inset - rim, ((high - low - rim * 2) * aspect) / 2);
  const palette = MACHIYA.curtainLabels[index % MACHIYA.curtainLabels.length];
  buffers.label?.({ frame, s: [middle - half, middle + half], y: [low + rim, high - rim], t: out + thick + proud, text: MACHIYA_SHOPS[index].short, palette, serif: true });
}

function pushLot(buffers, frame, span, building, seed) {
  const [from, to] = span;
  const { opening, sode } = MACHIYA;
  const index = Math.floor(hash(seed, 5) * MACHIYA_SHOPS.length);
  const name = MACHIYA_SHOPS[index];
  pushBox(buffers, frame, [from + opening.inset, to - opening.inset], [opening.low, opening.high], [0, opening.proud], PALETTE.interior);
  pushCurtain(buffers, frame, span, index);
  pushKanban(buffers, frame, span, hash(seed, 2), name);
  if (building.levels >= 2) pushLattice(buffers, frame, span, 1);
  if (hash(seed, 3) < sode.share) pushSode(buffers, frame, from, hash(seed, 4), name);
}

function pushFront(buffers, building, edge, edgeIndex, lot) {
  const frame = frameOf(edge);
  pushTiledEave(buffers, frame, [0, edge.length], MACHIYA.hisashi);
  const roof = building.levels * CITY.levelHeight;
  pushBox(buffers, frame, [-MACHIYA.cornice.out, edge.length + MACHIYA.cornice.out], [roof - MACHIYA.cornice.height, roof], [0, MACHIYA.cornice.out], PALETTE.tileEdge);
  lotsOf(edge.length, { lot, most: MACHIYA.most }).forEach((span, index) => pushLot(buffers, frame, span, building, building.index * 97 + edgeIndex * 13 + index));
}

export function pushMachiya(buffers, building) {
  building.edges.forEach((edge, edgeIndex) => {
    if (edge.faces && edge.length >= MACHIYA.minLength) pushFront(buffers, building, edge, edgeIndex, MACHIYA.lot);
    else if (!edge.faces) pushBackWall(buffers, edge, frameOf(edge));
  });
}
