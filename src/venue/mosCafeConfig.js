// 摩斯門南段轉角咖啡店（座標同 mosGateConfig.js；A18、A13 反推，見 docs/技術規範.md 第 9 節第 224 條「南段咖啡店」）。
const at = (x, z) => Object.freeze([x, z]);
const pair = (a, b) => Object.freeze([a, b]);
const spec = (value) => Object.freeze(value);
const list = (...items) => Object.freeze(items.map((item) => (typeof item === "object" ? Object.freeze(item) : item)));

export const MOS_CAFE = spec({
  y: pair(0.7, 4.3),
  thick: 0.16,
  walls: list({ from: at(19.8, -6.5), to: at(20.05, -2.4), look: "mosPier" }, { from: at(20.05, -2.4), to: at(21.0, -1.7), look: "mosPier" }),
  doors: spec({
    from: at(21.0, -1.7), to: at(23.4, 0.0), sill: 0.12, transom: 2.72, head: 3.62, bar: 0.075, deep: 0.1, look: "mosBronze", over: "mosPier",
    shares: list(0, 0.2, 0.5, 0.79, 1), leaves: list(1, 2), pull: spec({ y: pair(1.55, 2.05), out: 0.07, radius: 0.016 }),
  }),
  dark: list({ from: at(23.4, 0.0), to: at(24.7, 0.72), emblem: true }, { from: at(24.7, 0.72), to: at(25.72, 1.03), emblem: false }),
  darkTop: 3.72,
  plinth: 0.14,
  emblem: spec({ wide: 1.1, y: pair(1.95, 2.67) }),
  room: spec({
    deep: 2.7, tones: spec({ wall: "woodDark", side: "dusk", ceiling: "dusk", floor: "woodDark" }),
    lampRows: list(-0.9, -1.8), lamp: spec({ every: 0.75, y: pair(2.7, 2.86), wide: 0.11 }),
    counter: spec({ x: pair(0.5, 2.7), y: pair(0.7, 1.75), z: pair(-2.15, -1.7) }),
    shelf: spec({ x: pair(0.4, 2.7), y: pair(2.0, 2.95), z: pair(-2.66, -2.42), levels: 2, seed: 61, board: "wood" }),
    tables: list(at(0.55, -0.75), at(2.3, -0.7)), table: spec({ size: 0.5, y: 1.42 }),
    glow: spec({ x: pair(0.3, 2.75), y: pair(1.95, 2.05), z: -2.4 }),
  }),
});
