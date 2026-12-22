// 規則見 docs/技術規範.md 第 9 節第 191 條「樓前」：兩棟四周的樹、綠籬、草帶、鋪面（世界座標；樹的位置由 B23～B26、B28、A47 的像素方向換算）。
const at = (x, z) => Object.freeze([x, z]);
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));
const ring = (...points) => Object.freeze(points.map((point) => Object.freeze(point)));
const tree = (x, z, kit, scale, extra = {}) => ({ free: true, at: at(x, z), kit, scale, dim: 0.5, ...extra });
const GREEN = 0x3c5426;

export const TWIN_GROUNDS = Object.freeze({
  view: 64,
  trees: list(
    tree(26.2, 109.3, "round", 2.35, { squash: 1.15 }),
    tree(30.5, 138.0, "banyan", 1.75),
    tree(18.6, 137.8, "banyan", 1.35),
  ),
  moreTrees: list(
    tree(12.4, 137.9, "banyan", 1.25),
    tree(1.5, 138.0, "banyan", 1.3),
    tree(58.5, 137.6, "banyan", 1.7),
    tree(71.0, 137.4, "banyan", 1.55),
    tree(86.4, 142.0, "banyan", 1.5),
    tree(-17.2, 118.0, "canopy", 0.6, { squash: 0.8, dim: 0.9 }),
  ),
  hedge: Object.freeze({
    round: Object.freeze({ box: Object.freeze({ width: 1.5, height: 1.05 }), tint: GREEN, lines: list([at(-12.6, 110.3), at(-6.4, 110.2)], [at(-5.2, 110.2), at(2.6, 110.0)], [at(3.6, 109.9), at(11.4, 109.7)], [at(12.6, 109.7), at(20.2, 109.5)]) }),
    low: Object.freeze({ box: Object.freeze({ width: 0.9, height: 0.6 }), tint: GREEN, lines: list([at(20.8, 110.9), at(31.4, 110.6)]) }),
    comms: Object.freeze({ box: Object.freeze({ width: 1.3, height: 1.2 }), tint: GREEN, lines: list([at(54.0, 110.4), at(64.6, 110.0)], [at(66.0, 110.0), at(77.0, 109.6)]) }),
  }),
  lawns: list(
    { name: "人文北側樹籬帶", ring: ring([-14.2, 111.9], [31.6, 110.7], [31.6, 108.5], [-14.2, 109.4]) },
    { name: "電通北側樹籬帶", ring: ring([52.8, 111.6], [78.4, 110.7], [78.4, 108.7], [52.8, 109.4]) },
    { name: "人文西側草地", ring: ring([-19.4, 112.6], [-15.0, 112.6], [-14.6, 131.6], [-19.0, 131.8]) },
  ),
  paveZones: Object.freeze([Object.freeze([-23, 101.6, 97, 116])]),
});
