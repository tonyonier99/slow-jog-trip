import * as C from "./cornerShopConfig.js";

const list = (...items) => Object.freeze(items);
const spec = (fields) => Object.freeze(fields);
const span = (from, to) => Object.freeze([from, to]);

const { roof, bend } = C.CORNER_BODY;
const GREEN = 0x5d8a74;
const BLUE = 0x6f93ad;
const PALE = 0xd8d4c6;
const FLOOR = list(7.6, 10.15, 12.95, 15.6);

const signOn = ({ s, y, t }, strength = 0.6) => spec({ s, y, t: t[1], strength });
const signFlat = ({ s, y, t }, strength) => spec({ s, y, t, strength });
const gloom = ({ s, y }) => spec({ s, y: span(y[0] - 1.3, y[1]), strength: 0.92, proud: -0.05 });

const FRONT_PANES = list(
  list("screen", "film", "screen", "film", "film", "room", "film", "film", "film", "film", "film", "film"),
  list("film", "room", "board", "film", "film", "board"),
  list("sheer", "sheer", "film", "board", "room", "film"),
  list("film", "board", "board", "film", "drape", "drape"),
);

const cooler = ([s, y], part = "acA") => spec({ s, y, part });

export const FRONT_DRESS = spec({
  seed: 3,
  windows: list(...C.FRONT_WINDOWS.map(({ s, y, transom, sashes }, index) => spec({ s, y, ...(sashes === 4 && transom ? { part: "win41t" } : {}), ...(FRONT_PANES[index] ? { panes: FRONT_PANES[index] } : {}) }))),
  glazing: list(
    spec({ s: C.OPTICAL.window.s, y: C.OPTICAL.window.y, count: 2, panes: list("sheer", "sheer"), pane: -0.11 }),
    ...C.CASE_SHOP.openings.map(({ s, y }) => spec({ s, y, count: 2, panes: list("room"), tint: 0x5a5a5a, pane: -0.34 })),
  ),
  films: list(signOn(C.OPTICAL.long), signOn(C.OPTICAL.square, 0.45), signOn(C.OPTICAL.plate, 0.45), signOn(C.CASE_SHOP.board, 0.5), signFlat(C.CASE_SHOP.lease, 0.4), spec({ s: span(C.MART.stripe.from, bend + 0.25), y: C.MART.stripe.y, t: C.MART.stripe.out + 0.015, strength: 0.6 })),
  cages: list(
    spec({ s: span(5.52, 6.48), y: span(7.6, 9.2), part: "cageB12" }),
    spec({ s: span(0.55, 2.75), y: span(10.0, 11.85), part: "cageA20", tint: GREEN }),
    spec({ s: span(3.25, 5.35), y: span(12.8, 14.6), part: "cageA20", tint: PALE }),
    spec({ s: span(5.52, 6.48), y: span(12.95, 14.6), part: "cageB12", tint: GREEN }),
  ),
  hoods: list(
    spec({ s: span(0.5, 2.8), y: 9.05, tint: GREEN }), spec({ s: span(3.2, 5.4), y: 11.7, tint: BLUE }),
    spec({ s: span(0.5, 2.8), y: 14.45, tint: PALE }), spec({ s: span(3.2, 5.4), y: 17.02, tint: GREEN }),
  ),
  coolers: list(cooler([4.55, 6.98]), cooler([2.72, 9.42], "acC"), cooler([8.7, 9.36]), cooler([9.75, 12.15], "acC"), cooler([5.4, 12.12], "acC"), cooler([1.2, 14.72]), cooler([7.6, 14.72]), cooler([2.75, 12.2])),
  loose: list(
    ...[0.2, 3.2, 6.2, 9.2, 12.2].map((y) => spec({ part: "cables", s: 6.62, y, t: 0.02 })),
    ...[4.42, 7.42, 10.42, 13.42].map((y) => spec({ part: "drain", s: 6.86, y })),
    ...[4.42, 7.42, 10.42, 13.42].map((y) => spec({ part: "drain", s: 0.22, y })),
    spec({ part: "junction", s: 6.66, y: 4.95, t: 0.12 }), spec({ part: "junction", s: 6.2, y: 4.75, t: 0.1, size: list(0.7, 0.8, 0.8) }),
    spec({ part: "sag7", s: 3.3, y: 6.62, t: 0.02 }), spec({ part: "sag4", s: 9.2, y: 7.38, t: 0.02 }), spec({ part: "sag4", s: 4.6, y: 9.55, t: 0.02 }), spec({ part: "sag4", s: 9.0, y: 14.62, t: 0.02 }),
    spec({ part: "acA", s: 5.45, y: C.CASE_SHOP.cooler[1], t: C.CASE_SHOP.cooler[2] }),
    spec({ part: "heater", s: 3.0, y: 13.1, t: 0 }), spec({ part: "vent", s: 5.42, y: 11.75 }), spec({ part: "vent", s: 2.98, y: 8.75 }), spec({ part: "dish", s: 11.3, y: 14.75, t: 0 }),
    ...[7.75, 8.9, 10.05, 11.2].map((s) => spec({ part: "flood", s, y: 7.4 })),
    ...[0.6, 2.4, 4.2].map((s) => spec({ part: "flood", s, y: 4.02, t: 0.05, size: list(0.8, 0.8, 0.9) })),
  ),
  runs: list(spec({ top: 17.75, high: 2.7, strength: 0.9 }), spec({ s: span(0, 6.44), top: 13.0, high: 1.6, strength: 0.45 }), spec({ s: span(0, 6.42), top: 6.42, high: 2.0, strength: 0.7 }), spec({ s: span(6.5, bend), top: 10.2, high: 1.4, strength: 0.4 })),
  shades: list(
    gloom(C.MART.opening),
    spec({ s: span(0, bend), y: span(16.3, 17.75), strength: 0.8 }),
    spec({ s: span(-0.05, 5.95), y: span(3.98, 4.45), strength: 0.5, cell: "blob" }),
    spec({ s: span(6.45, 6.95), y: span(4.4, 17.8), strength: 0.55, cell: "blob" }),
    spec({ s: span(6.9, bend), y: span(5.2, 5.98), strength: 0.7 }),
    spec({ s: span(2.3, 6.1), y: span(4.3, 6.05), strength: 0.45, cell: "blob" }),
  ),
});

export const SIDE_DRESS = spec({
  seed: 5,
  windows: C.SIDE_WINDOWS.map(({ s, y }) => spec({ s, y })),
  coolers: list(cooler([2.02, 7.7], "acC"), cooler([2.02, 13.1], "acC"), cooler([2.02, 10.4], "acC")),
  hoods: list(spec({ s: span(2.75, 4.45), y: 11.7, tint: GREEN })),
  loose: list(...[7.42, 10.42, 13.42].map((y) => spec({ part: "drain", s: 4.85, y })), ...[0.6, 1.9, 3.2, 4.4].map((s) => spec({ part: "flood", s, y: 7.4 }))),
  runs: list(spec({ top: 17.75, high: 2.6, strength: 0.9 }), spec({ top: 10.1, high: 1.4, strength: 0.45 })),
  films: list(signOn(C.OPTICAL.side), spec({ s: span(-0.25, 5.05), y: C.MART.stripe.y, t: C.MART.stripe.out + 0.015, strength: 0.6 })),
  glazing: list(spec({ s: C.OPTICAL.sideWindow.s, y: C.OPTICAL.sideWindow.y, count: 2, panes: list("sheer", "film"), pane: -0.11 })),
  shades: list(gloom(C.MART.sideOpening), spec({ s: span(0, 5.05), y: span(16.3, 17.75), strength: 0.8 }), spec({ s: span(0, 5.05), y: span(5.2, 5.98), strength: 0.7 })),
});

export const EAST_DRESS = spec({
  seed: 7,
  windows: C.EAST_WINDOWS.map(({ s, y }) => spec({ s, y })),
  cages: list(spec({ s: span(4.45, 6.65), y: span(7.45, 9.2), part: "cageA20", tint: PALE }), spec({ s: span(1.25, 3.45), y: span(10.0, 11.85), part: "cageB20" }), spec({ s: span(7.65, 9.85), y: span(12.8, 14.6), part: "cageC20" })),
  hoods: list(...FLOOR.slice(1).map((y, index) => spec({ s: span(11.2, 13.5), y: y + 1.5, tint: index % 2 ? BLUE : GREEN })), spec({ s: span(7.6, 9.9), y: 9.05, tint: GREEN })),
  coolers: list(cooler([3.5, 7.55]), cooler([6.7, 10.2], "acC"), cooler([9.9, 7.55]), cooler([3.4, 12.9], "acC"), cooler([10.1, 12.6]), cooler([10.0, 15.2], "acC")),
  loose: list(...[0, 3, 6, 9, 12, 15].flatMap((y) => [spec({ part: "drain", s: 0.3, y, size: list(1, y === 15 ? 0.9 : 1, 1) }), spec({ part: "drain", s: 9.72, y, size: list(1, y === 15 ? 0.9 : 1, 1) })]), ...[2.9, 5.9, 8.9, 11.9].map((y) => spec({ part: "cables", s: 14.9, y })), spec({ part: "meters", s: 9.65, y: 1.3, t: 0 }), spec({ part: "sag7", s: 6.2, y: 6.9 }), spec({ part: "heater", s: 7.2, y: 7.9 }), spec({ part: "vent", s: 4.1, y: 11.4 }), ...[1.9, 5.9].map((s) => spec({ part: "roller", s: s + 1.7, y: 0, t: 0.01, size: list(1.13, 1.05, 1) })), spec({ part: "roller", s: 11.95, y: 0, t: 0.01, size: list(1.3, 1.05, 1), tint: 0x9fb0a6 })),
  runs: list(spec({ top: 17.75, high: 2.6, strength: 0.9 }), spec({ top: 12.9, high: 1.8, strength: 0.5 }), spec({ top: 6.6, high: 2.2, strength: 0.6 })),
  feet: list(spec({ y: 0.02, high: 1.0, strength: 0.9 })),
  shades: list(spec({ s: span(0, 15.5), y: span(16.3, 17.75), strength: 0.7 })),
});

export const BACK_DRESS = spec({
  seed: 9,
  windows: C.BACK_WINDOWS.map(({ s, y }) => spec({ s, y })),
  cages: list(spec({ s: span(6.75, 8.85), y: span(7.45, 9.2), part: "cageA20" }), spec({ s: span(1.75, 3.85), y: span(12.8, 14.6), part: "cageA20", tint: GREEN })),
  coolers: list(cooler([3.8, 7.55]), cooler([8.9, 10.2]), cooler([10.9, 12.9], "acC"), cooler([3.8, 15.2])),
  loose: list(...[0, 3, 6, 9, 12, 15].map((y) => spec({ part: "drain", s: 5.2, y, size: list(1, y === 15 ? 0.9 : 1, 1) }))),
  runs: list(spec({ top: 18.4, high: 2.8, strength: 0.9 }), spec({ top: 10.0, high: 1.8, strength: 0.5 })),
  feet: list(spec({ y: 0.02, high: 1.0, strength: 0.9 })),
});

export const ROOF_DRESS = list(
  spec({ part: "shack", at: list(-294.4, roof, 211.5), yaw: 0, tint: 0x7fa08c }),
  spec({ part: "tank", at: list(-297.6, roof, 216.4), yaw: 0.4 }), spec({ part: "tank", at: list(-296.1, roof, 216.2), yaw: 1.2 }), spec({ part: "tank", at: list(-286.6, roof, 214.6), yaw: 2.1 }),
  spec({ part: "aerial", at: list(-291.6, roof, 217.6), yaw: 0.6 }), spec({ part: "aerial", at: list(-298.2, roof, 208.2), yaw: 0.9 }), spec({ part: "aerial", at: list(-288.4, roof + 2.4, 211.2), yaw: 0.4 }),
);
