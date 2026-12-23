const at = (x, z) => Object.freeze([x, z]);
const span = (from, to) => Object.freeze([from, to]);
const spec = (value) => Object.freeze(value);
const list = (...items) => Object.freeze(items.map((item) => (typeof item === "object" ? Object.freeze(item) : item)));
const wall = (from, to, more = {}) => spec({ from: at(...from), to: at(...to), wide: Math.hypot(to[0] - from[0], to[1] - from[1]), ...more });

export const CLAW_SHOP = spec({
  floor: 0.05, ceiling: 3.02, roof: 4.42,
  inside: spec({ x: span(-287.6, -280.8), z: span(-127.9, -118) }),
  fronts: list(
    wall([-287.6, -127.9], [-287.6, -118], { boards: list({ name: "clawSide", s: span(2.6, 9.88), y: span(3.04, 4.3), t: span(0.02, 0.3) }) }),
    wall([-287.6, -118], [-280.8, -118], { boards: list({ name: "claw", s: span(-0.28, 6.75), y: span(3.04, 4.3), t: span(0.02, 0.3) }) }),
  ),
  posts: list(at(-287.4, -118.2), at(-287.4, -124)),
  lamps: list(at(-286.4, -119), at(-285, -118.9), at(-283.4, -118.8), at(-286.2, -122), at(-284.6, -121.4)),
  machines: list(
    wall([-284.75, -123.35], [-283.9, -121.55]), wall([-283.9, -121.55], [-283.1, -119.9]),
    wall([-286.6, -126.6], [-285.7, -124.8]), wall([-282.95, -119.75], [-281.9, -119.05], { deep: 0.45 }),
  ),
  machine: spec({ deep: 0.85, base: 0.12, deck: span(0.42, 0.98), glass: span(1.06, 1.94), top: span(2.0, 2.24), high: 2.3, rim: 0.07 }),
  column: wall([-282.05, -117.95], [-280.8, -117.95], { menu: span(1.05, 3.0), prizes: span(0.05, 1.05) }),
  flag: spec({ at: at(-283.2, -117.2), wide: 0.55, y: span(0.55, 2.35) }),
});

export const CLAW_EAST = spec({
  ...wall([-280.8, -118], [-274, -118]),
  panels: list({ s: span(0, 2.1), look: "cornerPale" }, { s: span(4.9, 6.8), look: "cornerPale" }),
  shop: spec({ s: span(2.1, 4.9), art: "stallCool" }),
  awning: spec({ s: span(0.1, 4.6), y: 3.0, out: 1.7, drop: 0.6, look: "rowTarpBlue" }),
  boards: list({ name: "clawSide", s: span(0, 3.4), y: span(3.12, 4.2), t: span(0.05, 0.25), crop: Object.freeze([0, 0, 0.53, 1]) }, { name: "blue", s: span(3.7, 6.6), y: span(3.2, 4.1), t: span(0.05, 0.3) }),
  legs: list(0.35, 4.4),
  blades: list({ s: 6.7, y: span(4.9, 8.6), t: span(0.55, 1.5), name: "bladeRed" }, { s: 3.6, y: span(4.7, 5.9), t: span(0.3, 1.9), name: "blue" }),
});

const window = (a, b, more = {}) => spec({ s: span(a, b), ...more });
export const CLAW_TOWER = spec({
  faces: list(
    wall([-285.6, -128], [-285.6, -119.3], { ends: span(0, 0.42), windows: list(window(1.2, 3.1), window(4.4, 6.1), window(6.9, 8.2)) }),
    wall([-285.6, -119.3], [-284.4, -118.1], { ends: span(0.42, 0.42), windows: list() }),
    wall([-284.4, -118.1], [-274, -118.1], { ends: span(0.42, 0), windows: list(window(0.9, 2.5), window(4.2, 5.8), window(7.4, 9.3)) }),
  ),
  band: spec({ y: span(4.78, 6.65), every: 1.15, transom: 0.72, sill: 0.3 }),
  third: spec({ y: span(7.6, 9.0) }), ledge: spec({ y: span(9.75, 10.1), out: 0.66 }), over: 0.6,
  uppers: list(span(10.9, 12.3), span(14.0, 15.4), span(17.1, 18.5)), top: 19.6,
  coolers: spec({ drop: 0.72, share: 0.4 }),
});

export const CLAW_POLE = spec({
  at: at(-283.2, -115.3), radius: 0.19, high: 11.6, look: "cornerGrey",
  stripes: spec({ high: 1.75, step: 0.25, rise: 0.22, radius: 0.215 }),
  arms: list({ y: 10.9, reach: span(-0.35, 2.1) }, { y: 10.55, reach: span(-0.35, 2.1) }, { y: 9.1, reach: span(-0.35, 2.2) }, { y: 8.8, reach: span(-0.35, 2.2) }),
  braces: list(spec({ y: span(9.6, 10.5), reach: 1.3 }), spec({ y: span(7.9, 8.75), reach: 1.3 })),
  pins: list(0.55, 1.25, 1.95),
  cans: list({ reach: 0.85, y: 8.0 }, { reach: 1.45, y: 8.0 }, { reach: 2.0, y: 8.1 }), can: spec({ radius: 0.24, high: 0.75 }),
  box: spec({ y: span(3.0, 3.6), size: span(0.35, 0.22) }),
});
const ropeEast = (z, y, thick) => spec({ from: Object.freeze([-283.2, y, -115.3 + z]), to: Object.freeze([-236, y - 0.6, -114.9 + z]), sag: 0.7, thick });
const ropeWest = (y0, y1, end) => spec({ from: Object.freeze([-283.2, y0, -115.4]), to: Object.freeze([-288.9 - end, y1, -128]), sag: 0.35, thick: 0.03 });
export const CLAW_WIRES = list(
  ...[0.55, 1.25, 1.95].flatMap((z) => [ropeEast(z, 11.1, 0.022), ropeEast(z, 9.3, 0.022)]), ropeEast(0.1, 6.5, 0.05), ropeEast(0.1, 6.1, 0.04), ropeEast(0.1, 5.8, 0.04),
  ropeWest(5.0, 5.2, 0), ropeWest(5.3, 5.7, 0.3), ropeWest(5.6, 6.0, 0.1), ropeWest(5.9, 6.6, 0.4), ropeWest(6.3, 7.1, 0.2), ropeWest(7.0, 8.2, 0.5), ropeWest(9.2, 10.4, 0.9),
);
export const CLAW_WIRE_STEPS = 5;

export const CLAW_THINGS = spec({
  discs: list({ at: at(-286.9, -118.9), yaw: 0.5 }, { at: at(-286.4, -117.1), yaw: 0.7 }, { at: at(-285.4, -115.6), yaw: 1.2 }), disc: spec({ radius: 0.32, y: 0.78, look: "rowPink", rod: 0.02 }),
  cabinet: spec({ at: at(-281.4, -115.7), size: Object.freeze([0.85, 1.15, 0.6]), look: "cornerSteel", foot: 0.25 }),
  weeds: list(at(-285.9, -116.6), at(-284.5, -116.2), at(-282.6, -116.1), at(-282.2, -116.4), at(-286.8, -116.4)), weed: spec({ blades: 14, reach: 0.38, high: 0.42 }),
});

const HALL = Object.freeze([[-274.9, -142.3], [-275.4, -158.8], [-288.8, -158.4], [-288.46, -146.4], [-287.87, -128], [-283, -128], [-283, -120.2], [-274.1, -120.2], [-274.5, -131.9], [-279.4, -131.8], [-279.5, -132.7], [-280.9, -132.6], [-281.2, -141.2], [-279.7, -141.2], [-279.7, -142.1]].map(([x, z]) => at(x, z)));
const around = ([x, z]) => list(at(x - 0.3, z - 0.3), at(x + 0.3, z - 0.3), at(x + 0.3, z + 0.3), at(x - 0.3, z + 0.3));
export const CLAW_ADDITIONS = list({ use: "tower", levels: 6, inPlace: true, takes: around(HALL[0]), ring: HALL });
export const CLAW_SOLIDS = list(list(at(-287.7, -128), at(-287.7, -117.9), at(-274, -117.9), at(-274, -120.2), at(-283, -120.2), at(-283, -128)), around(CLAW_POLE.at));
const CAGED = spec({ cage: 0.3, cageBays: 0.4, cooler: 0.2, balcony: 0, laundry: 0, hood: 0.2, shed: 0, awning: 0.3, juliet: 0, shutter: 0 });
export const CLAW_LOOKS = list({ at: at(-261.9, -127.4), within: 7, levels: 5, clad: true, wall: "white_stucco_02", tone: 0xb9aba4, detail: CAGED });
