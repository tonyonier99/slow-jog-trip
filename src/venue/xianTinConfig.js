const at = (x, z) => Object.freeze([x, z]);
const list = (...items) => Object.freeze(items.map((item) => (typeof item === "object" ? Object.freeze(item) : item)));
const f = (spec) => Object.freeze(spec);

export const TIN_LINE = f({ from: at(-93.4, -122.9), to: at(-54.9, -122.9), deep: 10.4 });

const shutter = (s0, s1, y1, look = "xianShutter") => f({ kind: "shutter", s: list(s0, s1), y: list(0.06, y1), look });
const shop = (s0, s1, y1) => f({ kind: "shop", s: list(s0, s1), y: list(0.06, y1) });
export const TIN_HOUSES = list(
  f({ s: list(0, 5.6), high: 3.7, wall: "xianGreenWall", gates: list(shutter(0.9, 3.9, 2.75, "xianShutterGrey")), eave: f({ y: list(3.95, 3.55), out: 0.7, look: "xianTinGreen", fascia: "xianLeafPale" }), roof: f({ rise: 1.3, look: "xianTinGreen" }), upper: null, pillar: 5.35 }),
  f({ s: list(5.6, 19.4), high: 3.45, wall: "xianPlaster", gates: list(shutter(6.6, 9.9, 2.8), shutter(10.4, 13.9, 2.8), shutter(14.5, 18.6, 2.8)), eave: f({ y: list(3.75, 3.1), out: 1.5, look: "xianTin", fascia: "xianAlu" }), roof: f({ rise: 0.7, look: "xianTin" }), upper: f({ back: 2.4, high: 6.7, wall: "xianTinPale", eave: 0.9 }), pillar: null }),
  f({ s: list(19.4, 28.6), high: 3.5, wall: "xianPlaster", gates: list(shop(20.0, 23.6, 2.7), shop(24.2, 28.0, 2.7)), eave: f({ y: list(3.55, 3.0), out: 1.6, look: "xianTinPale", fascia: "xianAlu" }), roof: f({ rise: 0.6, look: "xianTin" }), upper: f({ back: 3.2, high: 6.1, wall: "xianTin", eave: 0.7 }), pillar: null }),
  f({ s: list(28.6, 38.5), high: 3.9, wall: "xianPlaster", gates: list(shutter(29.4, 32.8, 2.9, "xianShutterGrey"), shop(33.4, 37.6, 2.9)), eave: f({ y: list(3.8, 3.25), out: 1.3, look: "xianTinGreen", fascia: "xianAlu" }), roof: f({ rise: 0.5, look: "xianTin" }), upper: f({ back: 1.4, high: 7.4, wall: "xianTinPale", eave: 0.8 }), pillar: null }),
);
export const TIN_BOARDS = list(
  f({ name: "motor", s: list(22.2, 25.4), y: list(3.35, 5.0), t: list(1.3, 1.5) }),
  f({ name: "chicken", s: list(33.2, 37.8), y: list(3.75, 4.75), t: list(1.05, 1.28) }),
);
export const TIN_AWNING = f({ s: list(6.4, 9.6), y: list(2.95, 2.45), out: 0.95, look: "xianRed", under: "xianRed", stripes: 0, skirt: 0 });
export const TIN_MIRROR = f({ s: 5.9, t: 1.5, high: 3.4, radius: 0.62, post: 0.05, board: f({ size: list(0.5, 1.5), y: 0.35, stripes: 5 }) });
export const TIN_CONES = list(at(6.9, 0.75), at(7.7, 0.8), at(8.6, 0.7), at(9.6, 0.8), at(10.6, 0.75), at(12.0, 0.8), at(13.2, 0.75));
export const TIN_COOLERS = list(at(12.2, 4.35), at(16.4, 4.4), at(26.6, 4.2), at(31.0, 4.6));
