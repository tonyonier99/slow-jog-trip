// 規則見 docs/技術規範.md 第 9 節第 196 條「第一招待所」（世界座標；B29、B30 反推）。
const pair = (a, b) => Object.freeze([a, b]);
const at = (x, z) => Object.freeze([x, z]);
const list = (...items) => Object.freeze(items.map((item) => (typeof item === "object" ? Object.freeze(item) : item)));
const f = (spec) => Object.freeze(spec);
const tree = (x, z, kit, scale, dim) => f({ at: at(x, z), kit, scale, dim, free: true });

export const GUEST_COLORS = f({ wall: 0xd9d9d3, base: 0x8d8b85, tile: 0xa9adb4, edge: 0x5a463a, soffit: 0x8b857a, glass: 0x3a4246, frame: 0x5b4334, porch: 0x3d3a36, step: 0xa3a19a });

export const GUEST_HOUSE = f({
  ring: list([-152.6, 125.2], [-136.2, 125.2], [-136.2, 138.6], [-146.8, 138.6], [-146.8, 132.4], [-152.6, 132.4]),
  main: f({ x: pair(-152.8, -136), z: pair(125, 132.6), eave: 2.55, ridge: 4.35, over: 0.65, run: 4.0, fascia: 0.16 }),
  wing: f({ x: pair(-147, -136), z: pair(131.6, 138.8), eave: 2.45, ridge: 3.95, over: 0.55, run: 3.6, fascia: 0.16 }),
  baseHeight: 0.35,
  window: f({ y: pair(0.95, 2.15), cols: 3, rows: list(0.7), bar: 0.07 }),
  west: list(pair(126, 127.2), pair(128.3, 129.5), pair(130.6, 131.8)),
  north: list(pair(-151.6, -150.2), pair(-148.4, -147), pair(-141.6, -140.2), pair(-139, -137.6)),
  northDoor: pair(-145.2, -143.9),
  east: list(pair(126.4, 127.8), pair(130, 131.4), pair(134.4, 135.8)),
  south: list(pair(-145.6, -144.2), pair(-142.4, -141), pair(-139.2, -137.8)),
  porch: f({ span: pair(133.1, 137.6), openings: list(pair(133.3, 134.4), pair(135.6, 137.2)), y: pair(0.35, 2.15) }),
  shed: f({ x: pair(-128.4, -124.6), z: pair(111, 114), height: 2.3, roof: 0.14, over: 0.3, panel: pair(-125.9, -124.8) }),
  step: f({ x: pair(-145.6, -143.5), z: pair(123.9, 125), height: 0.18 }),
  lawns: list({ kind: "lawn", name: "第一招待所草坪", ring: list(at(-155.5, 106.9), at(-118, 106.3), at(-118, 141.6), at(-155.5, 141.6)) }),
  trees: list(
    tree(-150.6, 137.4, "round", 1.25, 0.5),
    tree(-135.8, 107.6, "canopy", 1.45, 0.5), tree(-139.9, 108.8, "canopy", 1.35, 0.5), tree(-150.6, 113.4, "canopy", 1.35, 0.5),
    tree(-130.4, 122.4, "banyan", 1.0, 0.42), tree(-129.6, 134.6, "round", 1.9, 0.42),
  ),
  site: f({ view: 75, hedges: list({ line: list(at(-153.9, 125.4), at(-153.9, 132.2)), scale: 0.7, lift: 0 }, { line: list(at(-152.4, 124), at(-146.4, 124)), scale: 0.6, lift: 0 }, { line: list(at(-142.8, 124), at(-136.6, 124)), scale: 0.6, lift: 0 }) }),
});
