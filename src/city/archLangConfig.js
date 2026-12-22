// 規則見 docs/技術規範.md 第 9 節第 188 條（建築館與語文大樓本體）：只放數字。x、z 是遊戲座標（往東、往南），y 是實際公尺。
const pair = (a, b) => Object.freeze([a, b]);
const list = (...items) => Object.freeze(items);
const f = (spec) => Object.freeze(spec);

export const ARCH_LANG_COLORS = f({
  white: 0xe3e4e1, northWhite: 0xd2d5d8, northBeam: 0xcdd0d2, whiteShade: 0xa9adae, parapet: 0xd3d5d3, slab: 0xe0e2e2,
  eastPanel: 0x6f675a, southPanel: 0xb3aa94, northPanel: 0x85817a, westPanel: 0x98938a, base: 0x8f8b83,
  blank: 0x625f5b, brick: 0xa4473c, redWall: 0x7e6355, dark: 0x1c2022, doorGreen: 0x2d4744,
  shade: 0xa8a69f, frame: 0xb9bcba, darkFrame: 0x5b5f60,
  glass: list(0x62696a, 0x7f8683, 0xa3a59d, 0x434a4b, 0xb7b6ac, 0x747a78), upper: list(0x43494a, 0x646b6a, 0x8d9089, 0x2f3535),
  entryGlass: list(0x2f7f78, 0x3f958c, 0x276a66), entryFrame: 0x8b8580, plate: 0xd8d5c8, vault: 0xced0d0, vaultUnder: 0xb2b5b6,
  cooler: 0xcfd0cb, grille: 0x43484a, concrete: 0xa9a7a1, ramp: 0x9b9993, tile: 0x8a5a4c, gate: 0xd6d7d4, gateRoof: 0xb1afa9, gateWall: 0x705a4d, pot: 0x7f7e79, soil: 0x5d4f3f, bollard: 0x5b4c48, palmTrunk: 0x6d604f, palmLeaf: 0x4f7038, palmUnder: 0x3c5630,
});

const STOREY = 3.97;
export const ARCH_LANG = f({
  storey: f({ rise: STOREY, count: 4, sill: 1.0, head: 3.1, top: 15.0 }),
  recess: 0.12,
  inset: 0.4,
  parapet: f({ y: pair(15.0, 16.1), out: 0.28 }),
  bay: f({ panel: 0.1, transom: 0.66, shade: 0.1, shadeOut: 0.5, cols: 4, bar: 0.06 }),
  column: f({ wide: 0.46, thin: 0.3, out: 0.42, top: 16.22 }),
  cooler: f({ size: list(0.9, 0.72, 0.38), foot: 0.12, fan: 0.44, share: 0.42, northShare: 0.85 }),
  slab: f({ x: pair(-260.8, -193.0), z: pair(119.1, 141.4), split: -241.3 }),
  wing: f({ x: pair(-260.8, -241.3), south: 165.4, posts: list(141.4, 145.5, 149.6, 154.1, 158.5, 162.9, 165.2), passage: pair(149.6, 154.1), ceiling: 3.1 }),
  // 南面柱列（B17、B34 同一組像素反推）：正常柱距 4.4，入口三格各 2.2。
  south: f({ columns: list(-239.4, -235.0, -230.6, -226.2, -221.8, -219.6, -217.4, -215.2, -210.8, -206.4, -202.0, -197.6, -193.25), thin: list(-219.6, -217.4), entry: pair(-221.8, -215.2) }),
  east: f({ columns: list(119.35, 123.7, 128.1, 132.5, 136.9, 141.15) }),
  north: f({
    post: 1.0, blank: 8.0, box: f({ width: 5.5, foot: 2.3, out: 0.35 }),
    columns: list(-246.3, -242.2, -238.1, -234.1, -230.0, -228.05, -226.05, -224.1, -220.0, -215.9, -211.9, -207.8), thin: list(-228.05, -226.05),
    canopy: f({ x: pair(-233.4, -221.4), out: 4.4, y: pair(3.45, 4.15), posts: list(-232.6, -227.4, -222.2), post: 0.32 }),
    entry: pair(-230.0, -224.1),
  }),
  // 南入口拱形雨庇（B34）：五個半圓拱，往外翹。
  vault: f({ edges: list(-223.9, -221.8, -219.6, -217.4, -215.2, -213.6), spring: pair(4.05, 4.5), rise: pair(0.9, 1.0), out: 3.9, sides: 12, thick: 0.16, foot: 0.05, door: f({ head: 2.55, top: 3.55 }), plate: f({ x: pair(-219.9, -217.1), y: pair(3.45, 4.25), out: 0.62 }) }),
  apron: f({ x: pair(-222.0, -215.0), out: 2.2, high: 0.12, tile: pair(0.4, 1.1), cheeks: list(f({ x: pair(-215.0, -214.2), high: 0.6 }), f({ x: pair(-222.7, -222.0), high: 0.3 })) }),
  // 東面中庭側的懸挑走廊（B34、B44）：樓板邊與欄杆各一道白色粗帶。
  gallery: f({ out: 1.5, slab: 0.98, gap: 0.2, rail: 0.66, thick: 0.16, column: 0.46, brick: 1.5, upper: 1.4 }),
  gate: f({ x: pair(-263.6, -262.8), z: pair(144.4, 151.8), post: 0.8, height: 5.0, beam: 0.78, roof: f({ x: pair(-262.8, -260.8), z: pair(143.8, 154.8), y: pair(3.3, 3.62) }) }),
  gateEnd: f({ x: pair(-263.4, -263), z: pair(156.2, 156.5), high: 2.4 }),
  gateWalls: list(f({ x: pair(-263.4, -263.05), z: pair(136.6, 144.4), high: 2.1 }), f({ x: pair(-263.4, -263.05), z: pair(151.8, 156.2), high: 1.9 }), f({ x: pair(-262.8, -261.6), z: pair(144.4, 144.75), high: 2.3 })),
});
