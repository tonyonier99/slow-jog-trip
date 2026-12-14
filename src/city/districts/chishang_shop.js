import { frameOf } from "../detailBuffers.js";
import { PALETTE, frontEdges, pick, pushPostedRoof } from "./chishang_parts.js";
import { pushTownhouse } from "./chishang_farm.js";
import { RENTAL_SIGNS, pickSign } from "./chishang_names.js";
import { BOARD_COLORS, LETTER_PROUD, letterSpan } from "./chishang_signs.js";

const SHOP = Object.freeze({
  canopy: Object.freeze({ reach: 3.4, high: 3.9, low: 3.4, post: 0.14, spacing: 4, inset: 0.2, fascia: 0.55, minFront: 4 }),
  salts: Object.freeze({ roof: 501, rental: 503 }),
});

function pushRentalCanopy(buffers, building, edge) {
  const { reach, high, low, post, spacing, inset, fascia } = SHOP.canopy;
  const frame = frameOf(edge);
  const span = [inset, edge.length - inset];
  const sign = pickSign(RENTAL_SIGNS, building.index, SHOP.salts.rental);
  const roof = pick(PALETTE.tinRoofs, building.index, SHOP.salts.roof);
  if (!pushPostedRoof(buffers, frame, span, { top: high, reach, low, post, spacing, beam: fascia }, { roof, beam: BOARD_COLORS[sign.palette] })) return;
  const y = [low - fascia, low];
  buffers.label?.({ frame, s: letterSpan(span, y), y, t: reach + LETTER_PROUD, text: sign.text, palette: sign.palette, seed: building.index });
}

export function pushRentalShop(buffers, building) {
  pushTownhouse(buffers, building, { arcade: false, board: false });
  const [front] = frontEdges(building);
  if (front.length >= SHOP.canopy.minFront) pushRentalCanopy(buffers, building, front);
}
