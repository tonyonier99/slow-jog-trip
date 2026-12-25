import { QUALITY } from "../quality.js";
import { slab } from "../city/minquanFrame.js";
import { minwuPoint } from "./minwuStreetConfig.js";

const f = Object.freeze;
const list = (...items) => f(items.map((item) => f(item)));
const FULL = QUALITY.id !== "low";

export const JUNCTION_COLORS = f({ jxRed: 0xc4302b, jxWhite: 0xeef0f0, jxInk: 0x1c1d1f, jxPole: 0xa9adac, jxYellow: 0xe8b820, jxGreen: 0x2f8a72, jxBox: 0x23262a, jxCan: 0xa84a40, jxCanDark: 0x8a3a32, jxBlue: 0x2f7fb8, jxRoof: 0xe9ebec, jxRidge: 0xa8453c, jxStone: 0x7d8080, jxPale: 0xd9dbd8, jxOrange: 0xe2582a });

export const JUNCTION = f({
  speed: f({ at: f([154.3, 24.4]), high: 2.55, radius: 0.33, ring: 0.075, pole: 0.04, plate: f([0.24, 0.55]) }),
  warned: f({ at: f([2.1, 30.8]), yaw: -0.42, high: 2.6, radius: 0.33, ring: 0.075, pole: 0.035, diamond: f({ half: 0.42, y: 3.55, rim: 0.05 }) }),
  chevron: f({ at: f([156, 23.9]), size: f([0.72, 1.35, 0.5]), stripes: 5 }),
  cabinet: f({ at: f([155, 21.1]), size: f([0.58, 1.2, 0.4]) }),
  pole: f({ at: f([155.2, 20.3]), high: 9.5, radius: 0.16 }),
  bollards: list([154.1, 24.4], [154.6, 23.9]),
  names: f({ at: f([143, 19.4]), high: 7.2, yellow: 2.7, radius: 0.09, plates: list([1.45, 0.36, 4.95], [1.05, 0.34, 4.35]) }),
  disc: f({ at: f([140.3, 18.2]), high: 1.9, radius: 0.3 }),
  can: f({ s: f([171.4, 177.6]), t: f([11.6, 14]), high: 2.6, every: 0.28 }),
  pavilion: f({ at: f([-22.4, 27.8]), base: f([7.4, 0.55]), step: f([3.2, 0.28, 0.9]), post: f([0.34, 3.5]), inset: 2.6, roof: list([4.2, 4.05], [4.1, 4.25], [2.7, 4.75], [1.5, 5.4], [0.55, 5.95]), finial: f([0.5, 0.45]), ridge: 0.16 }),
  tablet: f({ at: f([-15, -4.6]), base: f([1.5, 0.3, 0.8]), slab: f([1, 1.5, 0.3]) }),
  board: f({ at: f([-17, 7.5]), size: f([1.4, 0.8, 0.05]), low: 0.75 }),
  kiosk: f({ at: f([13.6, 12]), size: f([1.15, 2.1, 1.15]), cap: 0.16, panel: f([0.8, 0.7]) }),
  curve: f({ wall: f({ s: f([17.2, 22]), t: 11.4, high: 1.95, thick: 0.25 }), centre: f([17.4, 13]), rings: list([1.7, 1.25], [2.4, 0.85], [3.1, 0.45]), sides: 14 }),
  stops: list([2.1, 30.8, 0.2], [154.3, 24.4, 0.2], [156, 23.9, 0.45], [155, 21.1, 0.35], [155.2, 20.3, 0.3], [143, 19.4, 0.25], [140.3, 18.2, 0.2], [-22.4, 27.8, 3.8], [-15, -4.6, 0.8], [-17, 7.5, 0.6], [13.6, 12, 0.7], [17.4, 13, 2.4]),
});

export const JUNCTION_SIGNAL = f({ at: f([-141.4, 9.6]), yaw: -0.667 });
export const JUNCTION_MINT = f({ from: slab(-103, -103, -11.3, 11.3)[0], to: slab(-103, -103, -11.3, 11.3)[2], width: 4.2, tone: "wornMint" });
export const JUNCTION_PATCH = f({ ring: f([[42, -9.75], [42, -12.4], [4, -13.6], [4, -9.75]].map(([s, t]) => minwuPoint(s, t))), tint: 0x7c7f84 });
export const JUNCTION_LOT = slab(-114, -96, -36.5, -16);

const LIME = 0xffe650;
const tree = ([s, t, kit, scale, squash, dim, leaf = null]) => f({ at: minwuPoint(s, t), kit, scale, squash, dim, free: true, ...(leaf ? { leaf } : {}) });
const TREES = [
  [49.5, 12.6, "round", 1.05, 1, 0.45], [38.6, 13.2, "spread", 0.86, 0.8, 0.42], [36, 9.4, "broadfork", 0.9, 0.75, 2.8, LIME], [26.8, 12.2, "spread", 0.8, 0.8, 0.45], [47.4, 9.4, "broadfork", 0.8, 0.72, 2.8, LIME],
  [62, 11.8, "broadfork", 0.76, 0.72, 2.8, LIME], [76, 12.6, "broadfork", 0.8, 0.72, 2.8, LIME], [84.4, 15, "round", 0.85, 1, 0.45], [106, 11.5, "broadfork", 0.95, 0.75, 2.8, LIME],
];
export const JUNCTION_TREES = f(FULL ? TREES.map(tree) : []);
