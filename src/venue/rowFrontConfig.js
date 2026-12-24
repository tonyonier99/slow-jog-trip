const at = (x, z) => Object.freeze([x, z]);
const span = (from, to) => Object.freeze([from, to]);
const spec = (value) => Object.freeze(value);
const list = (...items) => Object.freeze(items.map((item) => (typeof item === "object" ? Object.freeze(item) : item)));

const DEEP = 3.8;
export const ROW_KIT = spec({
  deep: DEEP, shop: 1.4, lintel: 0.35,
  arcade: spec({ deep: 2.2, column: 0.42, ceiling: 0.14, beam: 0.26, floor: "rowPaver", roof: "rowTilePale", light: spec({ wide: 0.16, long: 1.2, drop: 0.02 }), hang: spec({ y: span(2.12, 2.52), t: span(-1.75, -0.75), thick: 0.12 }) }),
  balcony: spec({ deep: 1.0, out: 0.5 }),
  hood: span(0.75, 0.3),
  trussBays: 5,
  tubeCrop: Object.freeze([0.02, 0.4, 0.05, 0.6]),
  laundry: list("cornerNavy", "rowTarpBlue", "cornerWhite", "cornerGrey", "rowPink", "cornerTeal", "cornerCream"),
  goods: list("cornerGoods", "cornerGoods2", "cornerCream", "cornerRed", "rowLeaf"),
  counters: list("cornerSteel", "cornerWood", "cornerCream"),
});

const win = (a, b, more = {}) => ({ kind: "window", s: span(a, b), ...more });
const bal = (a, b, more = {}) => ({ kind: "balcony", s: span(a, b), ...more });
const open = (a, b, art, more = {}) => ({ kind: "open", s: span(a, b), art, ...more });
const shut = (a, b, art) => ({ kind: "shutter", s: span(a, b), art });

const front = ({ from, to, bays, shops, ...rest }) => spec({
  from: at(...from), to: at(...to), wide: Math.hypot(to[0] - from[0], to[1] - from[1]), first: 3.2, storey: 3.2, pillar: 0.35,
  bays: list(...bays), shops: list(...shops), eaves: list(), boards: list(), blades: list(), ...rest,
});

export const ROW_FRONTS = list(
  front({
    from: [-295.5, 7.7], to: [-295.75, -3], wall: "rowCream", floors: 5, top: 16.6,
    bays: [win(0.7, 2.5, { cage: 0.9, cooler: 0.6 }), win(3.3, 5.1, { cage: 0.8, hood: "rowEave" }), win(5.8, 6.7, { sashes: 1, cage: 0.3 }), win(7.5, 9.9, { sashes: 3, cage: 0.85, cooler: 0.7 })],
    shops: [shut(0.35, 3.7, "shutterPale"), open(4.05, 7.3, "stallWarm", { counter: span(0.05, 0.6) }), shut(7.6, 10.3, "shutter")],
    eaves: list({ s: span(0.2, 7.4), y: 3.5, out: 1.5, drop: 0.45 }),
    boards: list({ s: span(3.9, 7.4), y: span(3.65, 4.75), t: span(0.1, 0.4), name: "blue" }, { s: span(0.4, 3.4), y: span(3.7, 4.6), t: span(0.1, 0.35), name: "pale" }),
    blades: list({ s: 3.6, y: span(5.0, 8.6), t: span(0.35, 1.25), name: "bladeRed" }, { s: 7.45, y: span(4.9, 6.2), t: span(0.3, 4.0), name: "blue" }),
    attic: spec({ look: "rowEaveDark", wall: "rowWhite", high: 3.1, low: 1.9, out: 0.7 }),
  }),
  front({
    from: [-296.55, -36.1], to: [-296.7, -41.3], wall: "rowCream", floors: 4, top: 13.4,
    bays: [win(0.6, 2.3, { cage: 0.2, hood: "rowAwningRed" }), win(3.0, 4.7, { cage: 0.2, hood: "rowAwningRed", cooler: 0.7 })],
    shops: [open(0.35, 4.85, "stallWarm", { counter: span(0.1, 0.62), stools: 4 })],
    eaves: list({ s: span(0, 5.2), y: 3.45, out: 1.7, drop: 0.35, look: "rowTarpBlue" }),
    boards: list({ s: span(0.3, 4.9), y: span(3.7, 4.85), t: span(0.1, 0.4), name: "redWide" }),
    blades: list({ s: 0.2, y: span(5.1, 8.0), t: span(0.3, 1.25), name: "bladeYellow" }),
  }),
  front({
    from: [-296.7, -41.3], to: [-297.1, -55.6], wall: "rowWhite", floors: 5, top: 16.6,
    bays: [bal(0.8, 3.9, { only: list(3, 4, 5), rail: "glass" }), win(4.6, 5.5, { only: list(3, 4, 5), sashes: 1, sill: 1.3, cooler: 0 }), bal(6.2, 9.1, { only: list(3, 4, 5), rail: "glass" }), win(9.8, 10.7, { only: list(3, 4, 5), sashes: 1, sill: 1.3, cooler: 0.5 }), bal(11.2, 13.8, { only: list(3, 4, 5), rail: "solid", look: "rowBrick" })],
    shops: [open(0.35, 4.7, "stallWarm", { counter: span(0.05, 0.66) }), open(5.05, 9.4, "stallCool", { counter: span(0.3, 0.8), stools: 3 }), open(9.75, 13.95, "stallWarm", { counter: span(0.05, 0.6) })],
    eaves: list({ s: span(0.1, 14.2), y: 3.5, out: 1.9, drop: 0.4 }),
    boards: list({ s: span(0.4, 4.6), y: span(3.65, 4.95), t: span(0.1, 0.4), name: "pale" }, { s: span(5.2, 9.4), y: span(3.65, 4.95), t: span(0.1, 0.4), name: "redWide" }, { s: span(9.8, 13.9), y: span(3.65, 4.9), t: span(0.1, 0.4), name: "blue" }),
    blades: list({ s: 5.0, y: span(5.4, 8.6), t: span(0.4, 1.45), name: "bladeWhite" }, { s: 9.45, y: span(5.4, 9.2), t: span(0.55, 1.5), name: "bladeBlue" }),
  }),
  front({
    from: [-297.1, -55.6], to: [-297.2, -60.6], wall: "rowSand", floors: 2, top: 7.0,
    bays: [win(0.7, 4.3, { sashes: 4, cooler: 1 })],
    shops: [open(0.35, 4.65, "stallWarm", { counter: span(0.05, 0.62), stools: 3 })],
    eaves: list({ s: span(0, 5), y: 3.45, out: 2.0, drop: 0.4 }),
    boards: list({ s: span(-0.4, 4.9), y: span(5.25, 6.35), t: span(0.5, 0.75), name: "tea" }),
    blades: list({ s: 2.4, y: span(4.1, 5.15), t: span(2.4, 5.7), name: "roast", truss: true, thick: 0.24 }),
  }),
  front({
    from: [-297.2, -60.6], to: [-297.4, -65.4], wall: "rowMauve", floors: 3, top: 10.8, slabs: spec({ look: "rowCream", high: 0.55, out: 0.3 }),
    bays: [win(0.8, 4.0, { sashes: 4, cage: 0.4, cooler: 0.8 })],
    shops: [open(0.35, 4.45, "stallCool", { counter: span(0.1, 0.6) })],
    eaves: list({ s: span(0, 4.8), y: 3.4, out: 1.8, drop: 0.3 }),
    boards: list({ s: span(0.3, 4.4), y: span(3.6, 4.6), t: span(0.3, 0.6), name: "pale" }),
    blades: list(),
  }),
  front({
    from: [-297.4, -65.4], to: [-297.6, -72.4], wall: "rowMauve", floors: 5, top: 16.6, slabs: spec({ look: "rowMauve", high: 0.4, out: 0.62 }),
    bays: [bal(0.5, 4.2, { look: "rowSand" }), bal(4.6, 6.6, { look: "rowSand" })],
    shops: [open(0.35, 3.6, "stallCool", { counter: span(0.2, 0.7) }), shut(3.95, 6.6, "shutter")],
    eaves: list({ s: span(0, 7), y: 3.35, out: 1.7, drop: 0.3, look: "rowEaveDark" }),
    boards: list({ s: span(0.4, 3.6), y: span(3.55, 4.55), t: span(0.6, 0.85), name: "blue" }, { s: span(3.9, 6.8), y: span(3.55, 4.5), t: span(0.6, 0.85), name: "notice" }),
    blades: list({ s: 6.7, y: span(4.7, 7.4), t: span(0.65, 1.55), name: "bladeBlue" }),
  }),
  front({
    from: [-297.6, -72.4], to: [-297.9, -85.1], wall: "rowCream", floors: 5, top: 16.6,
    bays: [{ kind: "lattice", s: span(0.4, 2.0), look: "rowBrick" }, win(2.5, 4.9, { sashes: 3, cooler: 0.6 }), { kind: "lattice", s: span(5.4, 7.0), look: "rowBrick" }, win(7.6, 9.4, { cage: 0.6 }), win(10.2, 12.2, { cage: 0.7, hood: "rowEave" })],
    shops: [open(0.35, 4.2, "stallWarm", { counter: span(0.05, 0.55) }), shut(4.55, 8.0, "shutterPale"), open(8.35, 12.35, "stallCool", { counter: span(0.3, 0.8) })],
    eaves: list({ s: span(0, 4.4), y: 3.4, out: 1.6, drop: 0.4, look: "rowTarpBlue" }, { s: span(8, 12.6), y: 3.4, out: 1.6, drop: 0.35 }),
    boards: list({ s: span(0.3, 4.2), y: span(3.6, 4.7), t: span(0.35, 0.6), name: "pale" }, { s: span(4.5, 8.1), y: span(3.3, 4.4), t: span(0.1, 0.4), name: "blue" }, { s: span(8.4, 12.3), y: span(3.6, 4.8), t: span(0.1, 0.4), name: "redWide" }),
    blades: list({ s: 4.4, y: span(5.0, 6.1), t: span(0.5, 3.4), name: "redWide", truss: true }, { s: 8.2, y: span(5.0, 8.6), t: span(0.5, 1.4), name: "bladeRed" }),
    attic: spec({ look: "rowEaveDark", wall: "rowCream", high: 2.6, low: 1.2, out: 0.8 }),
  }),
);

export const ORANGE = spec({
  main: spec({ from: at(-295.75, -3), to: at(-295.9, -9) }), bevel: spec({ from: at(-295.9, -9), to: at(-300, -17.8) }), side: spec({ from: at(-300, -17.8), to: at(-304, -17.7) }),
  wall: "rowOrange", deepLook: "rowOrangeDeep", first: 3.2, storey: 3.2, floors: 5, top: 16.6,
  tube: spec({ s: 2.3, t: -0.1, radius: 0.85, from: 4.4, look: "rowDuct", bands: list(5.6, 8.4, 11.6, 14.8) }),
  piers: list({ s: span(0, 1.15), out: 0.16 }, { s: span(3.45, 4.3), out: 0.16 }),
  mainBay: win(4.6, 5.7, { cooler: 0.8 }),
  band: spec({ s: span(0.9, 8.9), y: span(4.5, 6.0), sashes: 5 }),
  bays: spec({ s: span(0.9, 8.9), deep: 1.3, plan: list([0.7, 0], [0.95, 0.72], [6.4, 0.82], [8.3, 0.4], [8.95, 0]), low: -0.2, high: 1.5, thick: 0.12 }),
  coolers: list([1.15, 10.95, 0.35], [7.35, 10.7, 0.1], [1.05, 7.7, 0.35], [7.3, 14.0, 0.1], [5.9, 7.75, 0.45]),
  laundry: spec({ s: span(3.2, 6.4), y: 11.95, t: 0.25 }),
  sign: spec({ s: span(0.35, 9.35), y: span(2.95, 4.3), t: span(0.55, 0.85), name: "supper" }),
  sideSign: spec({ s: span(2.1, 5.75), y: span(2.98, 4.2), t: span(0.55, 0.8), name: "supperSide" }),
  eaves: spec({ bevel: spec({ s: span(0, 9.6), y: 2.94, out: 1.45, drop: 0.28 }), main: spec({ s: span(0.2, 6), y: 2.94, out: 1.45, drop: 0.28 }) }),
  shops: spec({
    main: list(open(0.4, 2.9, "stallCool", { counter: span(0.1, 0.7) }), shut(3.2, 5.4, "shutterPale")),
    bevel: list(shut(2.0, 5.5, "shutter"), shut(5.75, 9.2, "shutter")),
  }),
  pillar: spec({ s: span(0.95, 1.75), look: "rowWhite" }),
  forRent: spec({ s: span(3.1, 4.1), y: span(0.35, 1.1), t: 0.55 }),
  strut: spec({ s: 0.25, y: span(0.1, 2.9), t: span(1.6, 0.1), look: "rowOrange" }),
  hang: spec({ s: 0.1, y: span(4.6, 7.2), t: span(0.55, 2.55), name: "orangeBoard", thick: 0.22 }),
  attic: spec({ look: "rowEave", wall: "rowOrange", high: 3.3, low: 2.3, out: 0.9 }),
});

export const ROW_CARTS = spec({
  dome: spec({ at: at(-294.75, -54.4), yaw: Math.PI / 2, wide: 1.35, deep: 0.85, base: 0.62, high: 1.25, steps: 7, look: "rowPink" }),
  tarp: spec({ at: at(-294.8, -52.3), size: Object.freeze([0.6, 0.7, 0.85]), look: "rowTarpDeep" }),
  crates: list({ at: at(-294.6, -58.8), size: Object.freeze([0.6, 0.8, 0.9]), look: "cornerSteel" }),
  umbrellas: list({ at: at(-295.3, -49.6), radius: 1.0, high: 2.35, look: "rowTarpBlue" }, { at: at(-295.0, -70.5), radius: 1.1, high: 2.3, look: "rowAwningRed" }, { at: at(-293.8, 1.5), radius: 1.1, high: 2.3, look: "rowGreenAwning" }),
});

const corners = ([x, z]) => list(at(x - 0.6, z - 0.6), at(x + 0.6, z - 0.6), at(x + 0.6, z + 0.6), at(x - 0.6, z + 0.6));
const moved = (takes, use, levels, ring) => spec({ use, levels, inPlace: true, takes: corners(takes), ring: Object.freeze(ring.map(([x, z]) => at(x, z))) });
export const ROW_OUTLINES = list(
  moved([-311.5, -6.6], "terrace", 5, [[-311.5, -6.6], [-312.2, -6.6], [-312.4, -13.3], [-313.4, -13.3], [-313.5, -17.4], [-304, -17.7], [-299.6, -8.1], [-299.3, 7.72], [-311.1, 8.1]]),
  moved([-296.6, -36.1], "terrace", 4, [[-300.35, -36.05], [-312.8, -35.7], [-313, -40.8], [-300.5, -41.25]]),
  moved([-296.7, -41.3], "terrace", 5, [[-300.5, -41.25], [-313, -40.8], [-313.5, -55.2], [-300.9, -55.55]]),
  moved([-297.1, -55.6], "terrace", 2, [[-300.9, -55.55], [-313.5, -55.2], [-313.6, -60.1], [-301, -60.55]]),
  moved([-297.2, -60.6], "terrace", 3, [[-301, -60.55], [-315.6, -60.1], [-315.8, -64.9], [-301.2, -65.35]]),
  moved([-297.4, -65.4], "terrace", 5, [[-301.2, -65.35], [-316.5, -65.3], [-319.3, -67.2], [-319.4, -71.3], [-301.4, -72.0]]),
  moved([-319.1, -84.5], "terrace", 5, [[-319.1, -84.5], [-301.7, -84.9], [-301.4, -72.7], [-318, -71.9]]),
  spec({ use: "shed", levels: 1, over: true, ring: Object.freeze([[-311.5, -6.6], [-311.1, 8.1], [-313.9, 8.2], [-314.4, -6.6]].map(([x, z]) => at(x, z))) }),
);
const BARE = spec({ cooler: 0.2, cage: 0.15, cageBays: 0, balcony: 0, hood: 0, shed: 0, laundry: 0, awning: 0, juliet: 0, shutter: 0 });
const backed = (x, z, tone, within = 2.6) => spec({ at: at(x, z), within, shop: false, clutter: false, grille: false, wall: "white_stucco_02", tone, detail: BARE });
export const ROW_BACK_LOOKS = list(
  backed(-306, -4.5, 0xd8b48c), backed(-306.1, -38.5, 0xd9cdb0, 1.8), backed(-306.4, -48.2, 0xdedcd4), backed(-306.6, -57.9, 0xc9bda4, 1.8), backed(-307.8, -62.7, 0xb5a598, 1.8), backed(-309, -68.6, 0xb5a598, 2.6), backed(-309.5, -78.5, 0xd9cdb0),
);
const { arcade: ARCADE } = ROW_KIT;
const placedOn = ({ from: [x0, z0], to: [x1, z1] }) => {
  const long = Math.hypot(x1 - x0, z1 - z0);
  const [dx, dz] = [(x1 - x0) / long, (z1 - z0) / long];
  return ([s0, s1], [t0, t1]) => list(...[[s0, t0], [s1, t0], [s1, t1], [s0, t1]].map(([s, t]) => at(x0 + dx * s - dz * t, z0 + dz * s + dx * t)));
};
export const columnsOf = (wide, shops) => {
  const marks = [0, ...shops.slice(0, -1).map(({ s }) => s[1]), wide];
  return marks.map((mark, index) => (index === marks.length - 1 ? span(wide - ARCADE.column, wide) : span(mark, mark + ARCADE.column)));
};
function arcadeSolids({ from, to, shops }) {
  const wide = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const place = placedOn({ from, to });
  return [place([0, wide], [-DEEP, -ARCADE.deep]), ...columnsOf(wide, shops).map((s) => place(s, [-ARCADE.column, 0]))];
}
export const ROW_SOLIDS = list(...ROW_FRONTS.flatMap(arcadeSolids), ...arcadeSolids({ ...ORANGE.main, shops: ORANGE.shops.main }), ...arcadeSolids({ ...ORANGE.bevel, shops: ORANGE.shops.bevel }), placedOn(ORANGE.bevel)(ORANGE.pillar.s, [-0.25, 0.12]), corners(ROW_CARTS.dome.at));
