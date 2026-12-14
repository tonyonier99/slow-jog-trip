import { CITY } from "../cityConfig.js";
import { frameOf, pushBox } from "../detailBuffers.js";
import { PALETTE, pushTiledEave } from "./asakusa_parts.js";

const HALL = Object.freeze({
  eave: Object.freeze({ drop: 0.75, reach: 1.6, fascia: 0.18, ridge: 0.22 }),
  bracket: Object.freeze({ height: 0.35, out: 0.3 }),
  pillar: Object.freeze({ spacing: 2.6, width: 0.32, out: 0.16, most: 20 }),
  plinth: Object.freeze({ height: 0.45, out: 0.35 }),
  minLength: 1.5,
});

function pushPillars(buffers, frame, length, top, spacing) {
  const { width, out } = HALL.pillar;
  const count = Math.max(1, Math.round(length / spacing));
  for (let index = 0; index <= count; index += 1) {
    const at = Math.min(length - width, Math.max(0, (length * index) / count - width / 2));
    pushBox(buffers, frame, [at, at + width], [0, top], [0, out], PALETTE.vermilion);
  }
}

export function pushTemple(buffers, building) {
  const top = building.levels * CITY.levelHeight;
  const edges = building.edges.filter((edge) => edge.length >= HALL.minLength);
  const total = edges.reduce((sum, edge) => sum + edge.length, 0);
  const spacing = Math.max(HALL.pillar.spacing, total / HALL.pillar.most);
  edges.forEach((edge) => {
    const frame = frameOf(edge);
    const { reach } = HALL.eave;
    pushTiledEave(buffers, frame, [-reach, edge.length + reach], { ...HALL.eave, top });
    pushBox(buffers, frame, [0, edge.length], [top - HALL.bracket.height, top], [0, HALL.bracket.out], PALETTE.darkWood);
    pushBox(buffers, frame, [-HALL.plinth.out, edge.length + HALL.plinth.out], [0, HALL.plinth.height], [0, HALL.plinth.out], PALETTE.concrete);
    pushPillars(buffers, frame, edge.length, top - HALL.bracket.height, spacing);
  });
}
