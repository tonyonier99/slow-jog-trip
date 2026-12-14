import { CITY } from "../cityConfig.js";
import { pushBox } from "../detailBuffers.js";
import { PALETTE } from "./dadaocheng_palette.js";
import { pushArch, pushSpandrel } from "./dadaocheng_shapes.js";

const ARCADE = Object.freeze({
  riseShare: 0.4,
  columnBlock: 0.3,
  clearance: 0.75,
  ring: 0.13,
  ringOut: 0.035,
  spandrelOut: 0.015,
  thick: 0.05,
  segments: 6,
  capital: Object.freeze({ widen: 0.12, height: 0.22, out: 0.07, neck: 0.06 }),
  plinth: Object.freeze({ widen: 0.1, height: 0.38, out: 0.06 }),
  beam: Object.freeze({ height: 0.32, out: 0.08, back: 0.12 }),
  bracket: Object.freeze({ width: 0.14, drop: 0.5, reach: 0.34 }),
});

export const hasArcade = (edge) => Boolean(CITY.arcade) && edge.shop && edge.length >= CITY.arcade.minLength;

function columnSpots(edge) {
  const { spacing, column } = CITY.arcade;
  const count = Math.max(2, Math.round(edge.length / spacing) + 1);
  return Array.from({ length: count }, (_, index) => column / 2 + ((edge.length - column) * index) / (count - 1));
}

function pushFooting(buffers, frame, s, look) {
  const { column } = CITY.arcade;
  const { widen, height, out } = ARCADE.plinth;
  pushBox(buffers, frame, [s - column / 2 - widen, s + column / 2 + widen], [0, height], [-column - out, out], look.trim);
}

function pushCapital(buffers, frame, s, spring, look) {
  const { column } = CITY.arcade;
  const { widen, height, out, neck } = ARCADE.capital;
  pushBox(buffers, frame, [s - column / 2 - widen, s + column / 2 + widen], [spring - height, spring], [-column - out, out], look.trim);
  pushBox(buffers, frame, [s - column / 2 - neck, s + column / 2 + neck], [spring - height * 2, spring - height], [-column - neck, neck], look.trim);
}

function pushWoodenBay(buffers, frame, [left, right]) {
  const { clear, column } = CITY.arcade;
  const { height, out, back } = ARCADE.beam;
  const { width, drop, reach } = ARCADE.bracket;
  pushBox(buffers, frame, [left, right], [clear - height, clear], [-back, out], PALETTE.darkWood);
  [left, right].forEach((s) => {
    pushBox(buffers, frame, [s - column / 2 - reach, s + column / 2 + reach], [clear - height - width, clear - height], [-column, 0], PALETTE.wood);
    pushBox(buffers, frame, [s - width / 2, s + width / 2], [clear - height - drop, clear - height], [-column - width, width], PALETTE.darkWood);
  });
}

function springOf([left, right]) {
  const { clear, column } = CITY.arcade;
  const half = (right - left - column) / 2;
  return { half, lift: Math.min(half, clear * ARCADE.riseShare) };
}

function pushArchBay(buffers, frame, [left, right], look, last) {
  const { clear } = CITY.arcade;
  const { ring, ringOut, spandrelOut, thick, segments } = ARCADE;
  const { half, lift } = springOf([left, right]);
  const center = [(left + right) / 2, clear - lift];
  pushSpandrel(buffers, frame, { center, radius: [half, lift], top: clear, t: spandrelOut, thick, segments }, look.body);
  pushArch(buffers, frame, { center, radius: [half, lift], band: ring, t: ringOut, segments }, { ring: look.trim });
  (last ? [left, right] : [left]).forEach((s) => pushCapital(buffers, frame, s, clear - lift, look));
}

function blockColumns(buffers, frame, spots) {
  const { column } = CITY.arcade;
  spots.forEach((s) => {
    const gap = buffers.clearAt?.(frame, s, -column / 2) ?? Infinity;
    if (gap >= ARCADE.columnBlock + ARCADE.clearance) buffers.block?.({ frame, s, t: -column / 2, radius: ARCADE.columnBlock });
  });
}

export function pushArcadeFront(buffers, frame, edge, looks) {
  const spots = columnSpots(edge);
  blockColumns(buffers, frame, spots);
  spots.forEach((s, index) => {
    const look = looks[Math.min(index, looks.length - 1)];
    if (look.type !== "modern") pushFooting(buffers, frame, s, look);
  });
  spots.slice(1).forEach((right, index) => {
    const look = looks[Math.min(index, looks.length - 1)];
    const bay = [spots[index], right];
    if (look.type === "minnan") pushWoodenBay(buffers, frame, bay);
    else if (look.type !== "modern") pushArchBay(buffers, frame, bay, look, index === spots.length - 2);
  });
}
