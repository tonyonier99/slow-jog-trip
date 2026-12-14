import * as THREE from "three";
import { CITY } from "../cityConfig.js";
import { frameOf, pushBox } from "../detailBuffers.js";
import { frontEdges, meter, pushGableTrim, roomAt, wallTopOf } from "./chishang_parts.js";
import { pushWindows } from "./chishang_facade.js";
import { LODGE_SIGNS, pickSign } from "./chishang_names.js";
import { LETTER_PROUD, letterSpan } from "./chishang_signs.js";

const LODGE = Object.freeze({
  lawn: Object.freeze({ depth: 2.6, lift: 0.03, inset: 0.2 }),
  deck: Object.freeze({ inset: 0.5, depths: Object.freeze([2, 1.2]), height: 0.4, rail: 0.95, post: 0.08, spacing: 1.2, bar: 0.05, entry: 1.2 }),
  grille: Object.freeze({ from: 0.2, to: 0.8, slat: 0.05, spacing: 0.15, out: 0.08, margin: 0.3 }),
  wallSign: Object.freeze({ low: 2.45, high: 2.9, width: 1.9, out: 0.06, minFront: 3 }),
  post: Object.freeze({ width: 0.45, height: 1.35, lift: 0.35, thick: 0.08, leg: 0.06, gap: 0.5, at: 0.14, radius: 0.3 }),
  colors: Object.freeze({ lawn: 0x6f8f4a, deck: 0x9a6a44, rail: 0x6b4a2e, grille: 0x8a5d3b, board: 0x6b4a2e }),
  salts: Object.freeze({ sign: 511 }),
  reserve: 200,
});

const COLOR = Object.freeze(Object.fromEntries(Object.entries(LODGE.colors).map(([key, hex]) => [key, new THREE.Color(hex)])));

function deckDepth(buffers, frame, span) {
  const { depths } = LODGE.deck;
  const spots = [span[0], (span[0] + span[1]) / 2, span[1]];
  return depths.find((depth) => spots.every((s) => roomAt(buffers, frame, s, depth / 2, depth / 2))) ?? 0;
}

function pushRailing(buffers, frame, span, depth) {
  const { height, rail, post, spacing, bar, entry } = LODGE.deck;
  const middle = (span[0] + span[1]) / 2;
  const runs = [[span[0], middle - entry / 2], [middle + entry / 2, span[1]]];
  runs.forEach(([from, to]) => {
    pushBox(buffers, frame, [from, to], [height + rail - bar, height + rail], [depth - post, depth], COLOR.rail);
    const count = Math.max(1, Math.round((to - from) / spacing));
    for (let index = 0; index <= count; index += 1) {
      const s = from + ((to - from - post) * index) / count;
      pushBox(buffers, frame, [s, s + post], [height, height + rail], [depth - post, depth], COLOR.rail);
    }
  });
}

function pushDeck(buffers, frame, edge) {
  const span = [LODGE.deck.inset, edge.length - LODGE.deck.inset];
  const depth = deckDepth(buffers, frame, span);
  if (!depth) return 0;
  pushBox(buffers, frame, span, [0, LODGE.deck.height], [0, depth], COLOR.deck);
  pushRailing(buffers, frame, span, depth);
  const radius = depth / 2;
  buffers.block?.({ frame, s: [span[0] + radius, span[1] - radius], t: radius, radius });
  return depth;
}

function pushGrille(buffers, frame, edge, building) {
  const { from, to, slat, spacing, out, margin } = LODGE.grille;
  if (building.levels < 2) return;
  const [low, high] = [CITY.levelHeight + margin, wallTopOf(building) - margin];
  for (let s = edge.length * from; s + slat <= edge.length * to; s += spacing) pushBox(buffers, frame, [s, s + slat], [low, high], [0, out], COLOR.grille);
}

function pushWallSign(buffers, frame, edge, sign, seed) {
  const { low, high, width, out, minFront } = LODGE.wallSign;
  if (edge.length < minFront) return;
  const middle = edge.length / 2;
  const s = [middle - width / 2, middle + width / 2];
  pushBox(buffers, frame, s, [low, high], [0, out], COLOR.board);
  buffers.label?.({ frame, s: letterSpan(s, [low, high]), y: [low, high], t: out + LETTER_PROUD, text: sign.text, palette: sign.palette, serif: true, seed });
}

function pushStandingSign(buffers, frame, edge, depth, sign, seed) {
  const { width, height, lift, thick, leg, gap, at, radius } = LODGE.post;
  const s = edge.length * at;
  const t = depth + gap + thick / 2;
  if (!roomAt(buffers, frame, s, t, radius)) return;
  [s - width / 2, s + width / 2 - leg].forEach((x) => pushBox(buffers, frame, [x, x + leg], [0, lift], [t - leg / 2, t + leg / 2], COLOR.rail));
  pushBox(buffers, frame, [s - width / 2, s + width / 2], [lift, lift + height], [t - thick / 2, t + thick / 2], COLOR.board);
  buffers.label?.({ frame, s: [s - width / 2, s + width / 2], y: [lift, lift + height], t: t + thick / 2 + LETTER_PROUD, text: sign.text, palette: sign.palette, upright: true, serif: true, seed });
  buffers.block?.({ frame, s, t, radius });
}

export function pushGuesthouse(buffers, building, look) {
  const left = meter(buffers);
  pushGableTrim(buffers, building, look);
  const [front] = frontEdges(building);
  const frame = frameOf(front);
  const { depth, lift, inset } = LODGE.lawn;
  pushBox(buffers, frame, [inset, front.length - inset], [0, lift], [0, depth], COLOR.lawn);
  const deck = pushDeck(buffers, frame, front);
  pushGrille(buffers, frame, front, building);
  const sign = pickSign(LODGE_SIGNS, building.index, LODGE.salts.sign);
  pushWallSign(buffers, frame, front, sign, building.index);
  pushStandingSign(buffers, frame, front, deck, sign, building.index);
  building.edges.forEach((edge) => pushWindows(buffers, building, edge, { caged: false, left, reserve: LODGE.reserve }));
}
