const f = Object.freeze;
const span = (from, to) => f([from, to]);
const list = (...items) => f(items);
const block = (x, y, z, material) => f({ x, y, z, material });
const pane = (u, y, extra = {}) => f({ u, y, ...extra });

const FLOOR = 0.95;
const CAFE = 15.5;
const TOWER = f({ x: span(-8, 0), z: 14.1, back: 26, top: 14 });
const WALL = "greyTimber";
const FRAME = "greyBatten";
const WHITE = "mqWhite";

export const GREY_HALL = f({
  floor: FLOOR,
  wall: WALL,
  dark: FRAME,
  glass: "glassHotelDark",
  white: WHITE,
  sash: f({ width: 0.08, deep: 0.1 }),
  batten: f({ every: 0.45, width: 0.03, out: 0.025 }),
  volumes: list(
    block(span(0, CAFE), span(0, 5.6), span(0, TOWER.z), WALL),
    block(span(0, CAFE), span(0, 11.7), span(TOWER.z, TOWER.back), WALL),
    block(TOWER.x, span(0, TOWER.top), span(TOWER.z, TOWER.back), WALL),
    block(span(-0.05, CAFE), span(5.6, 6), span(0.9, 1.1), FRAME),
    block(span(-8.12, 0.1), span(TOWER.top, 14.12), span(TOWER.z - 0.12, TOWER.back), FRAME),
    block(span(0, CAFE), span(11.7, 11.8), span(TOWER.z - 0.1, TOWER.back), FRAME),
  ),
  whites: list(f({ x: span(15.2, 16.2), y: span(0, 6.5), z: span(-0.35, 14) })),
  decks: list(f({ x: span(-0.9, 14.9), z: span(-4.3, 0), top: FLOOR }), f({ x: span(-3.6, 0), z: span(-1.5, 13.8), top: FLOOR })),
  deck: f({ body: "mqDeck", top: "mqDeckTop", lip: 0.05 }),
  rails: list(
    f({ from: list(14.9, -4.2), to: list(-0.8, -4.2) }), f({ from: list(-0.8, -4.2), to: list(-0.8, -1.4) }),
    f({ from: list(-3.5, -1.4), to: list(-3.5, 8) }), f({ from: list(-0.8, -1.4), to: list(-3.5, -1.4) }),
  ),
  rail: f({ height: 0.95, every: 1.55, post: 0.05, bar: 0.03, lifts: list(0.32, 0.64, 0.93) }),
  frontSkirts: list(
    f({ u: span(2.7, 16.4), low: 4.85, high: 6.35, out: 1.9, back: 1.2, plane: 0 }),
    f({ u: span(-0.95, 2.7), low: 4.85, high: 5.8, out: 1.3, back: 0.6, plane: 0 }),
    f({ u: span(-8.9, 0), low: 4.95, high: 5.75, out: 0.9, back: 0, plane: TOWER.z }),
    f({ u: span(-8.8, CAFE), low: 9.95, high: 10.7, out: 0.8, back: 0, plane: TOWER.z }),
  ),
  sideSkirts: list(
    f({ u: span(-1.3, 14.1), low: 4.85, high: 5.75, out: 0.95, back: 0, plane: 0 }),
    f({ u: span(13.2, 26), low: 4.95, high: 5.75, out: 0.9, back: 0, plane: TOWER.x[0] }),
    f({ u: span(13.3, 26), low: 9.95, high: 10.7, out: 0.8, back: 0, plane: TOWER.x[0] }),
  ),
  lip: 0.2,
  frontGlass: list(
    pane(span(4.1, 7.9), span(FLOOR, 4.7), { plane: 0, bars: list(5.35, 7), rows: list(4.05), blinds: list(span(4.75, 5.15), span(6.3, 6.55)) }),
    pane(span(8.8, 14.4), span(FLOOR, 4.7), { plane: 0, bars: list(9.9, 11.1, 12.2, 13.3), rows: list(4.05), blinds: list(span(9.3, 9.6)) }),
    pane(span(0.3, 5.6), span(5.7, 9.4), { plane: TOWER.z, bars: list(1.5, 2.7, 3.9, 4.8), rows: list(8.6), blinds: list() }),
  ),
  sideGlass: list(
    pane(span(4.2, 9.9), span(FLOOR, 4.75), { plane: 0, bars: list(5.3, 7, 8.4), rows: list(4.1), blinds: list(span(5.4, 5.75), span(9.45, 9.85)) }),
    pane(span(11.1, 14), span(FLOOR, 4.75), { plane: 0, bars: list(12.1, 13), rows: list(4.1), blinds: list() }),
  ),
  frontBattens: list(pane(span(0, 4.1), span(FLOOR, 4.85), { plane: 0 }), pane(span(-7.1, -0.9), span(5.75, 9.95), { plane: TOWER.z }), pane(span(-7.1, -0.9), span(10.7, 13.3), { plane: TOWER.z }), pane(span(6, CAFE), span(5.8, 9.95), { plane: TOWER.z }), pane(span(0, CAFE), span(10.7, 11.7), { plane: TOWER.z })),
  sideBattens: list(pane(span(0, 4.2), span(FLOOR, 4.85), { plane: 0 }), pane(span(TOWER.z, 26), span(5.75, 9.95), { plane: TOWER.x[0] }), pane(span(TOWER.z, 26), span(10.7, 14), { plane: TOWER.x[0] })),
  piers: f({ us: list(span(-8.15, -7.1), span(-0.9, 0.05)), y: span(0, 13.95), out: 0.3, bands: list(span(13.2, 13.95), span(12.85, 13)) }),
  windows: list(pane(span(-5.35, -3.1), span(11.45, 12.6), { bars: list(-4.85, -3.6) }), pane(span(-5.35, -3.9), span(7.2, 8.35), { bars: list(-4.65) })),
  window: f({ rim: 0.08, glass: "mqPaneSky", shelf: f({ u: span(-5.35, -3.9), y: span(6.7, 6.95) }), hood: f({ u: span(-5.4, -3.8), y: span(8.45, 8.55), out: 0.4 }) }),
  door: f({ dark: pane(span(1.2, 1.95), span(FLOOR, 4)), leaf: pane(span(1.95, 3.05), span(FLOOR, 4.05)), notices: list(pane(span(0.55, 0.85), span(2.1, 2.9)), pane(span(3.45, 3.7), span(2.1, 2.9))) }),
  drain: f({ at: list(-0.3, 13.95), size: 0.14, high: 4.9 }),
  counter: f({ at: list(3.9, -1.6), size: list(0.7, 1.05, 0.45), color: "mqCounter" }),
  parasols: list(list(11.6, -2.7, FLOOR), list(9.1, -2.7, FLOOR), list(6.5, -2.7, FLOOR), list(1.4, 12, 5.6), list(6.4, 9.6, 5.6)),
  parasol: f({ pole: 2.05, rise: 0.38, half: 1.2, lip: 0.06, lamp: f({ size: 0.12, drop: 0.3, color: "mqLamp" }) }),
  shut: f({ at: list(list(-2.6, 11.2), list(-2.8, 12.8), list(-5.6, 12.6)), low: 0.55, high: 1.55, wide: 0.55 }),
  tables: list(list(11.6, -2.7), list(9.1, -2.7), list(6.5, -2.7), list(13.6, -1.3), list(-2, 5.4), list(-2, 7.6), list(-2, 9.8)),
  table: f({ top: 0.72, height: 0.72, seat: 0.4, back: 0.82, away: 0.68, wood: "mqTable" }),
  awning: f({ x: span(4.4, 14.5), z: span(8.6, 14), y: 8.95, thick: 0.07, posts: list(4.6, 9.4, 14.3) }),
  tanks: f({ x: -4.2, zs: list(18.2, 20.4, 22.6), radius: 0.62, length: 1.9, lift: 14.75, panel: f({ x: span(-7, -4.9), low: 14.2, high: 15, wide: 1.6, color: "mqSolar" }) }),
  rock: f({ sides: 7, turn: 1.3, bulge: f({ foot: 0.88, high: 0.45 }), crown: f({ high: 0.35, top: 0.55 }) }),
  rocks: list(list(13.2, -5.2, 0.62), list(11.5, -5.5, 0.8), list(8.9, -5.1, 0.7), list(7.2, -5.6, 0.85), list(4.4, -5.2, 0.6), list(2.5, -5.4, 0.78), list(0.2, -5.1, 0.6)),
});

const ring = ([x0, x1], [z0, z1]) => list(list(x0, z0), list(x1, z0), list(x1, z1), list(x0, z1));
export const GREY_SOLIDS = list(ring(span(-0.9, 16.2), span(-4.3, 0)), ring(span(-3.6, 0), span(-1.5, 13.8)), ring(span(0, 16.2), span(0, TOWER.back)), ring(TOWER.x, span(TOWER.z, TOWER.back)));
