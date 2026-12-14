import * as THREE from "three";
import { pushBox } from "../detailBuffers.js";
import { baysOf } from "../facadeLayout.js";
import { hash } from "../planMath.js";
import { PALETTE, pickOf, pushPlate, pushQuad } from "./strasbourg_parts.js";
import { shopOf } from "./strasbourg_names.js";

const color = (hex) => new THREE.Color(hex);
const SHOP = Object.freeze({
  out: 0.04,
  kick: 0.32,
  glassTop: 2.3,
  fascia: Object.freeze([2.38, 2.88]),
  post: 0.14,
  margin: 0.08,
  proud: 0.015,
  ratio: 4.5,
  arched: Object.freeze({ pier: 0.2, top: 2.2, band: Object.freeze([1.86, 2.12]) }),
  sign: Object.freeze({ at: 0.55, arm: Object.freeze([2.98, 3.05]), reach: 1.1, half: 0.03, board: Object.freeze([2.3, 2.56]), from: 0.3, to: 1.02, hanger: 0.03, scroll: 0.04, disc: 0.2, discAt: 0.95 }),
  cost: Object.freeze({ bay: 26, sign: 60 }),
  paints: Object.freeze([0x22402e, 0x5a1e22, 0x1f2a3e, 0x1b1b1b, 0x4a3222, 0x6b2a2a].map(color)),
  gilt: color(0xc9a544),
  kickColor: color(0x3a3430),
});

const nameSpan = ([from, to], [low, high]) => {
  const middle = (from + to) / 2;
  const half = Math.min((to - from) / 2, ((high - low) * SHOP.ratio) / 2);
  return [middle - half, middle + half];
};

function pushWoodBay(buffers, frame, [from, to], paint, name) {
  const { out, kick, glassTop, fascia, post } = SHOP;
  pushPlate(buffers, frame, [from, to], [0, kick], out, SHOP.kickColor);
  pushPlate(buffers, frame, [from + post, to - post], [kick, glassTop], out - 0.01, PALETTE.glass);
  pushPlate(buffers, frame, [from, from + post], [0, fascia[1]], out, paint);
  pushPlate(buffers, frame, [to - post, to], [0, fascia[1]], out, paint);
  pushPlate(buffers, frame, [from, to], [glassTop, fascia[1]], out, paint);
  if (name) buffers.label?.({ frame, s: nameSpan([from + post, to - post], fascia), y: fascia, t: out + SHOP.proud, text: name.title, palette: name.palette, serif: true, seed: name.seed });
}

function pushArchedBay(buffers, frame, [from, to], name) {
  const { pier, top, band } = SHOP.arched;
  pushPlate(buffers, frame, [from + pier, to - pier], [0, SHOP.kick], SHOP.out, SHOP.kickColor);
  pushPlate(buffers, frame, [from + pier, to - pier], [SHOP.kick, top], SHOP.out - 0.01, PALETTE.glass);
  if (name) buffers.label?.({ frame, s: nameSpan([from + pier, to - pier], band), y: band, t: SHOP.out + SHOP.proud, text: name.title, palette: name.palette, serif: true, seed: name.seed });
}

export function pushShopfront(buffers, frame, edge, { seed, arched, budget }) {
  const bays = baysOf(edge.length);
  const paint = pickOf(SHOP.paints, hash(seed, 401));
  const name = { ...shopOf(seed), seed };
  const named = Math.floor((bays.count - 1) / 2);
  for (let bay = 0; bay < bays.count; bay += 1) {
    if (!budget.fits(SHOP.cost.bay)) return;
    const span = [bay * bays.width + SHOP.margin, (bay + 1) * bays.width - SHOP.margin];
    const label = bay === named ? name : null;
    if (arched) pushArchedBay(buffers, frame, span, label);
    else pushWoodBay(buffers, frame, span, paint, label);
  }
}

function pushIronwork(buffers, frame, s) {
  const { arm, reach, half, board, from, hanger, scroll, disc, discAt } = SHOP.sign;
  pushBox(buffers, frame, [s - half, s + half], arm, [0, reach], PALETTE.iron);
  const strut = [[s, board[1], 0], [s, board[1] + scroll, 0], [s, arm[0], reach * discAt], [s, arm[0] - scroll, reach * discAt]];
  [1, -1].forEach((side) => pushQuad(buffers, frame, strut, [side, 0, 0], PALETTE.iron));
  [from, SHOP.sign.to].forEach((t) => pushBox(buffers, frame, [s - hanger / 2, s + hanger / 2], [board[1], arm[0]], [t - hanger, t], PALETTE.iron));
  pushBox(buffers, frame, [s - half, s + half], [arm[1], arm[1] + disc], [reach - disc, reach], SHOP.gilt);
}

export function pushHangingSign(buffers, frame, edge, { seed, budget }) {
  if (!budget.fits(SHOP.cost.sign)) return;
  const { at, half, board, from, to } = SHOP.sign;
  const s = edge.length - at;
  const name = shopOf(seed);
  pushIronwork(buffers, frame, s);
  pushBox(buffers, frame, [s - half, s + half], board, [from, to], pickOf(SHOP.paints, hash(seed, 404)));
  buffers.label?.({ frame, s, y: board, t: [from, to], text: name.short, palette: name.palette, serif: true, seed, thick: half * 2 });
}
