import { PALETTE } from "./strasbourg_parts.js";
import { DORMER_ROWS } from "./strasbourg_roof.js";

const BASE = Object.freeze({ trim: PALETTE.sandstone, rows: DORMER_ROWS.steep, flowers: 0, flowerStoreys: 0, everyCourse: false, pediment: false, arches: false, rustic: false, erkerShare: 0, balcony: null, balconyShare: 0, balconyStorey: 1, hangingSigns: true });

export const STONE_KITS = Object.freeze({
  render: Object.freeze({ ...BASE, flowers: 0.2, flowerStoreys: 2 }),
  quai: Object.freeze({ ...BASE, flowers: 0.55, flowerStoreys: 3, balcony: "iron", balconyShare: 0.25 }),
  gres: Object.freeze({ ...BASE, rows: DORMER_ROWS.mansard, flowers: 0.12, flowerStoreys: 1, everyCourse: true, pediment: true, arches: true, balcony: "iron", balconyShare: 0.55 }),
  gresSteep: Object.freeze({ ...BASE, rows: DORMER_ROWS.grand, flowers: 0.12, flowerStoreys: 1, everyCourse: true, pediment: true, arches: true, balcony: "iron", balconyShare: 0.45 }),
  neustadt: Object.freeze({ ...BASE, trim: PALETTE.limestone, everyCourse: true, pediment: true, rustic: true, erkerShare: 0.45, balcony: "stone", balconyShare: 0.35, balconyStorey: 2, hangingSigns: false }),
});
