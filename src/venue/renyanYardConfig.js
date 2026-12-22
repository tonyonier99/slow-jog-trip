// 規則見 docs/技術規範.md 第 9 節第 175 條「第三輪：前廣場」。位置由 B73 的像素打到地面換算（公尺）。
const at = (x, z) => Object.freeze([x, z]);
const spec = (values) => Object.freeze(values);

// 平台高、南緣、台階口：campusPlazaConfig.js 的 RENYAN_DAIS 與本檔共用。
export const YARD_EDGE = 202.8;
export const DAIS_RISE = 0.9;
export const STAIR_SPAN = at(-60.2, -45);
export const RAMP_GAP = at(-62.8, -60.9);

export const YARD = spec({
  ramp: spec({ from: -78, to: -62.9, end: -60.5, width: 2.0, wall: 0.25, wallLook: "redTile", capLook: "granite", cap: 0.06, deckLook: "granite", rail: spec({ look: "renyanRail", height: 1.05, every: 1.6, post: 0.028, bar: 0.05, sides: 8 }) }),
  hedgeBed: spec({ west: -72.5, east: -60, north: 205.3, south: 211.2, corner: 2.6, steps: 7, inset: 0.75, kerb: spec({ look: "granite", height: 0.12, thick: 0.15 }) }),
  greyBed: spec({ west: -44.6, east: -23, north: 203.0, south: 205.7, corner: 1.8, steps: 5, inset: 0.6, wall: spec({ look: "granite", height: 0.8, thick: 0.25 }) }),
  tier: spec({ west: -43.4, east: -23, north: 199.4, south: 202.5, top: 2.1, thick: 0.25, wallLook: "redTile", capLook: "granite", cap: 0.08, soil: spec({ look: "renyanStep", lift: 1.98 }) }),
});

const HEDGE = spec({ width: 1.5, height: 1.2, overlap: 0.12 });
const INNER = spec({ width: 1.75, height: 1.12 });
const GREEN = 0x48651c;

export function bedRing({ west, east, north, south, corner, steps }, inset, side) {
  const [x0, x1, z0, z1] = [west + inset, east - inset, north + inset, south - inset];
  const r = Math.max(0.2, corner - inset);
  const cx = side > 0 ? x1 - r : x0 + r;
  const turn = Array.from({ length: steps + 1 }, (_, index) => (Math.PI / 2) * (index / steps));
  if (side > 0) return [[x0, z0], [x1, z0], ...turn.map((a) => [cx + r * Math.cos(a), z1 - r + r * Math.sin(a)]), [x0, z1]];
  return [[x0, z0], [x1, z0], [x1, z1], ...turn.map((a) => [cx - r * Math.sin(a), z1 - r + r * Math.cos(a)])];
}

const west = bedRing(YARD.hedgeBed, YARD.hedgeBed.inset, 1);
const east = bedRing(YARD.greyBed, YARD.greyBed.inset, -1);
const { hedgeBed: W, greyBed: G, tier: T } = YARD;
const line = (...points) => Object.freeze(points.map((point) => Object.freeze(point)));
const hedge = (points, box, tint, cards = "yard") => spec({ line: line(...points), box: spec(box), tint, cards, scale: 1, lift: 0 });
const tierBase = T.top - 0.05;

// 圖書館北面兩個既有花台上的綠籬（第一輪就有，搬來跟前廣場同一個場地、少兩次繪製）。
const LIB_BEDS = Object.freeze([at(-46, -37.5), at(-14.5, -6)]);
const LIB_BED_Z = 209.25;

export const YARD_HEDGES = Object.freeze([
  ...LIB_BEDS.map(([x0, x1]) => hedge([[x0 + 0.3, LIB_BED_Z], [x1 - 0.3, LIB_BED_Z]], { width: 1, height: 1.3 }, GREEN)),
  hedge(west.slice(1), HEDGE, GREEN),
  ...[206.9, 208.6].map((z) => hedge([[W.west + 0.4, z], [W.east - 1.6, z]], INNER, GREEN)),
  hedge([...east.slice(2), east[0]], { width: 0.95, height: 0.62, lift: G.wall.height - 0.05, overlap: 0.08 }, GREEN),
  hedge([[T.west + 0.9, 201], [T.west + 2.8, 201]], { width: 1.9, height: 1.0, lift: tierBase }, GREEN),
  hedge([[T.west + 3.4, 201], [T.west + 11, 201]], { width: 2.1, height: 0.95, lift: tierBase }, GREEN, "yardGold"),
  hedge([[T.west + 11, 200.9], [T.east - 0.7, 200.9]], { width: 2.1, height: 1.3, lift: tierBase }, GREEN, "yardGold"),
]);

export const YARD_HEDGE_VIEW = 85;
