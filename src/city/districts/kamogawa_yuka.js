import { CITY } from "../cityConfig.js";
import { frameOf, pushBox } from "../detailBuffers.js";
import { hash } from "../planMath.js";
import { KYOTO } from "./kamogawa_parts.js";

// 出處見 docs/data-sources.md#kamogawa-misosogi-west-bank
const MISOSOGI_WEST_BANK = Object.freeze([
  [-40.1, -293], [-37.1, -265.4], [-36.4, -243.5], [-35.7, -231.1], [-35.9, -187.2], [-36.4, -167.8], [-37.5, -146.4],
  [-38.3, -119.6], [-38.8, -63.2], [-39.6, -5], [-39.7, 44.2], [-40.9, 78.9], [-42.9, 118.4], [-44, 127.5], [-47, 141.1],
  [-48.1, 147.8], [-50.6, 168.9], [-51.7, 200.3], [-53.3, 218.5], [-54.2, 233.3], [-55.8, 258.7], [-60, 289.4],
].map((point) => Object.freeze(point)));

const YUKA = Object.freeze({
  channel: 6,
  overhang: 0.4,
  maxGap: 9,
  minLength: 3,
  facing: 0.3,
  edgeInset: 0.25,
  deck: Object.freeze({ height: 2.4, thick: 0.18 }),
  post: Object.freeze({ size: 0.16, spacing: 3.2, most: 4, radius: 0.14 }),
  rail: Object.freeze({ height: 0.85, size: 0.07, mid: 0.45 }),
  lantern: Object.freeze({ size: 0.28, low: 0.95, high: 1.4, cap: 0.04, spacing: 3.5, most: 3, whiteShare: 0.4 }),
  table: Object.freeze({ width: 1.4, depth: 0.7, high: 0.35, leg: 0.25, spacing: 2.6, most: 3, from: 1.2 }),
  cushion: Object.freeze({ size: 0.42, high: 0.08, gap: 0.12 }),
  sudare: Object.freeze({ low: 0.18, high: 0.85, inset: 0.4, thick: 0.03 }),
});

function rayToSegment(origin, dir, a, b) {
  const [ex, ez] = [b[0] - a[0], b[1] - a[1]];
  const cross = dir[0] * ez - dir[1] * ex;
  if (Math.abs(cross) < 1e-6) return Infinity;
  const [wx, wz] = [a[0] - origin[0], a[1] - origin[1]];
  const along = (wx * ez - wz * ex) / cross;
  const share = (wx * dir[1] - wz * dir[0]) / cross;
  return along > 0 && share >= 0 && share <= 1 ? along : Infinity;
}

export function bankGap(edge) {
  if (edge.normal[0] < YUKA.facing) return Infinity;
  const hits = MISOSOGI_WEST_BANK.slice(1).map((point, index) => rayToSegment(edge.mid, edge.normal, MISOSOGI_WEST_BANK[index], point));
  return Math.min(...hits);
}

export const isRiverside = (edge) => !edge.faces && edge.length >= YUKA.minLength && bankGap(edge) <= YUKA.maxGap;

const spread = (length, spacing, most) => Math.max(2, Math.min(most, Math.round(length / spacing) + 1));

function pushFrame(buffers, frame, [from, to], reach) {
  const { deck, post, rail } = YUKA;
  const top = deck.height;
  pushBox(buffers, frame, [from, to], [top - deck.thick, top], [0, reach], KYOTO.deck);
  const count = spread(to - from, post.spacing, post.most);
  for (let index = 0; index < count; index += 1) {
    const at = from + ((to - from - post.size) * index) / (count - 1);
    pushBox(buffers, frame, [at, at + post.size], [0, top + rail.height], [reach - post.size, reach], KYOTO.post);
    pushBox(buffers, frame, [at, at + post.size], [0, top - deck.thick], [reach / 2, reach / 2 + post.size], KYOTO.post);
    [reach - post.size / 2, reach / 2 + post.size / 2].forEach((t) => buffers.block?.({ frame, s: at + post.size / 2, t, radius: post.radius }));
  }
  [rail.height, rail.mid].forEach((height) => pushBox(buffers, frame, [from, to], [top + height - rail.size, top + height], [reach - rail.size, reach], KYOTO.post));
  [from, to - rail.size].forEach((at) => pushBox(buffers, frame, [at, at + rail.size], [top + rail.height - rail.size, top + rail.height], [0, reach], KYOTO.post));
}

function pushLanterns(buffers, frame, [from, to], reach, seed) {
  const { size, low, high, cap, spacing, most, whiteShare } = YUKA.lantern;
  const top = YUKA.deck.height;
  const count = spread(to - from, spacing, most);
  for (let index = 0; index < count; index += 1) {
    const at = from + ((to - from - size) * index) / (count - 1);
    const color = hash(seed, index) < whiteShare ? KYOTO.paper : KYOTO.lantern;
    pushBox(buffers, frame, [at, at + size], [top + low, top + high], [reach - size, reach], color);
    pushBox(buffers, frame, [at - cap, at + size + cap], [top + high, top + high + cap], [reach - size - cap, reach + cap], KYOTO.darkWood);
  }
}

function pushTables(buffers, frame, [from, to], reach) {
  const { width, depth, high, leg, spacing, most, from: inner } = YUKA.table;
  const { size, gap } = YUKA.cushion;
  const top = YUKA.deck.height;
  const depthAt = Math.min(inner + depth, reach - inner);
  const count = Math.min(most, Math.floor((to - from) / spacing));
  for (let index = 0; index < count; index += 1) {
    const at = from + (to - from) * ((index + 0.5) / count) - width / 2;
    pushBox(buffers, frame, [at, at + width], [top + leg, top + high], [depthAt - depth, depthAt], KYOTO.darkWood);
    pushBox(buffers, frame, [at + gap, at + gap + size], [top, top + YUKA.cushion.high], [depthAt + gap, depthAt + gap + size], KYOTO.cushion);
  }
}

function pushRiverSudare(buffers, frame, length, building) {
  const { low, high, inset, thick } = YUKA.sudare;
  for (let storey = 1; storey < building.levels; storey += 1) {
    const base = storey * CITY.levelHeight;
    pushBox(buffers, frame, [inset, length - inset], [base + low * CITY.levelHeight, base + high * CITY.levelHeight], [0.02, 0.02 + thick], KYOTO.sudare);
  }
}

export function pushYuka(buffers, building, edge, edgeIndex) {
  const frame = frameOf(edge);
  const reach = Math.min(bankGap(edge) + YUKA.channel + YUKA.overhang, YUKA.maxGap + YUKA.channel);
  const span = [YUKA.edgeInset, edge.length - YUKA.edgeInset];
  const seed = building.index * 31 + edgeIndex;
  pushFrame(buffers, frame, span, reach);
  pushLanterns(buffers, frame, span, reach, seed);
  pushTables(buffers, frame, span, reach);
  pushRiverSudare(buffers, frame, edge.length, building);
}
