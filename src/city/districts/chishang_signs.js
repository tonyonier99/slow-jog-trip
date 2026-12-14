import { frameOf, pushBox } from "../detailBuffers.js";
import { hash } from "../planMath.js";
import { PALETTE } from "./chishang_parts.js";
import { SHOP_SIGNS, pickSign } from "./chishang_names.js";

const SIGNS = Object.freeze({
  ratio: 4.5,
  proud: 0.015,
  inset: 0.2,
  fascia: Object.freeze({ low: 2.5, high: 3.0, out: 0.08, minFront: 3.4 }),
  share: 0.6,
  salts: Object.freeze({ shop: 504, has: 505 }),
});

export const BOARD_COLORS = Object.freeze({ yellow: PALETTE.signBoards[0], blue: PALETTE.signBoards[1], green: PALETTE.signBoards[2], red: PALETTE.signBoards[3], white: PALETTE.parapet });
export const LETTER_PROUD = SIGNS.proud;

export function letterSpan(span, [low, high]) {
  const middle = (span[0] + span[1]) / 2;
  const half = Math.min((span[1] - span[0]) / 2, ((high - low) * SIGNS.ratio) / 2);
  return [middle - half, middle + half];
}

export const hasShopBoard = (building) => hash(building.index, SIGNS.salts.has) < SIGNS.share;

export function pushShopBoard(buffers, building, edge, out) {
  const { low, high, out: depth, minFront } = SIGNS.fascia;
  if (edge.length < minFront) return;
  const sign = pickSign(SHOP_SIGNS, building.index, SIGNS.salts.shop);
  const frame = frameOf(edge);
  const span = [SIGNS.inset, edge.length - SIGNS.inset];
  pushBox(buffers, frame, span, [low, high], [out, out + depth], BOARD_COLORS[sign.palette]);
  buffers.label?.({ frame, s: letterSpan(span, [low, high]), y: [low, high], t: out + depth + SIGNS.proud, text: sign.text, palette: sign.palette, seed: building.index });
}
