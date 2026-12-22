// 規則見 docs/技術規範.md 第 9 節第 190 條：只放數字。x、z 是「館內座標」：以 pivot 為軸轉 tilt 後才是遊戲世界座標（engHallParts.js 的 worldOf）；y 是實際公尺。
const pair = (a, b) => Object.freeze([a, b]);
const list = (...items) => Object.freeze(items);
const f = (spec) => Object.freeze(spec);

export const ENG_COLORS = f({
  rib: 0xf0e8dc, band: 0xf3ecdf, slab: 0xe2dacd, spandrel: 0xcbbeab, core: 0xd6cdbf, roof: 0xb9bfba, rail: 0xe7dfd1, soffit: 0x5d5850,
  blank: 0xb3b2b1, blankBase: 0x96948f, pier: 0xc3c2c0, dado: 0xa49f95, base: 0x8b8880, post: 0xb5afa3,
  slat: 0x8e8c89, slatBack: 0x55565a, pink: 0xc48b80, door: 0x9c9a96, steel: 0xd9dad8, frame: 0xdcd8cf, tankLeg: 0x5a5d5c,
  high: list(0x3a4147, 0x4d555a, 0x6a6f70, 0x2f353b, 0x8b8c88, 0x575f66), clear: list(0x23282c, 0x30363a, 0x3d4347), shop: list(0x7d8790, 0x3f3a3d, 0x8f979b, 0x2f2c30, 0x4c484b, 0x36363a, 0x5d5a58), top: list(0x6f7c85, 0x4b565e, 0x89949a, 0x39434a),
  cooler: 0xd8d8d3, grille: 0x4a4e50, canopyDark: 0x57544f, doorway: 0x1b1a19, doorLight: 0xb9a98a,
  brick: 0x7f5845, brickCap: 0xa79a8c, metal: 0x9a9f9e, curb: 0x96605a, planter: 0x84817b, planterTop: 0x94918a, soil: 0x4e5334, pot: 0x8c8a85,
  clipGreen: 0x64713a, clipPurple: 0x46303b, pole: 0x33302f, shade: 0xcfc4a4, banner: 0x2b246c, bannerLight: 0x5a55a0,
});

// 米色牆面照 B35、B73 的受光面提亮。
export const ENG_LIFTS = list(f({ tones: list(ENG_COLORS.rib, ENG_COLORS.band, ENG_COLORS.slab, ENG_COLORS.spandrel, ENG_COLORS.core, ENG_COLORS.rail), lift: 1.35 }), f({ tones: list(ENG_COLORS.blank, ENG_COLORS.pier), lift: 1.2 }));

const M = 1.35;
export const ENG = f({
  tilt: 0.0454,
  pivot: pair(-89.8, 201.6),
  anchor: pair(-94.9, 190.5),
  // 一層樓由下往上：一樓退縮走廊、連續水平板帶、窗下牆、窗、細遮陽板、氣窗。
  y: f({ canopy: pair(3.1, 3.95), floors: list(3.95, 7.0, 10.4), sill: 1.3, slabs: list(6.35, 9.75, 13.17), slab: 0.16, tops: list(7.0, 10.4, 14.39), band: pair(14.39, 15.25), rail: 15.75, head: 17.75, top: 18.55 }),
  out: f({ rib: 0.42, spandrel: -0.1, slab: 0.3, band: 0.5, glass: -0.36, core: -0.42, ground: -1.05, ring: -1.12, topRib: 0.3, fascia: 0.55 }),
  rib: 0.42,
  topRib: 0.3,
  dado: 1.0,
  panes: 2,
  seed: 5,
  bar: 0.06,
  slatPitch: 0.3,
  cooler: f({ share: 0.5, size: list(0.85, 0.6, 0.4), gap: 1.05, lift: 0.45 }),
  roofLift: 0.12,
  walls: list(
    f({ side: "north", x: -164.4, z: 151, bays: 4, bay: 3.9, base: 0, top: false, grow: pair(0, 0), kinds: f({ 0: "plain" }) }),
    f({ side: "north", x: -148.8, z: 150.7, bays: 13, bay: 3.87, base: M, top: true, grow: pair(1, 0) }),
    f({ side: "north", x: -98.5, z: 151, bays: 2, bay: 4.35, base: M, top: false, grow: pair(0, 1) }),
    f({ side: "east", x: -89.8, z: 151, bays: 3, bay: 4.0, base: M, top: false, grow: pair(1, 0) }),
    f({ side: "east", x: -89.8, z: 163, bays: 7, bay: 3.97, base: M, top: true, grow: pair(1, 1), kinds: f({ 0: "slats" }), gaps: list(3) }),
    f({ side: "east", x: -89.8, z: 190.8, bays: 3, bay: 3.93, base: 0, top: true, grow: pair(0, 1), kinds: f({ 0: "slats" }) }),
    f({ side: "south", x: -160, z: 202.6, bays: 18, bay: 3.9, base: 0, top: true, grow: pair(1, 1), kinds: f({ 4: "pink" }), gaps: list(7, 8) }),
    f({ side: "south", x: -170.6, z: 201.2, bays: 3, bay: 3.53, base: 0, top: true, grow: pair(1, 0) }),
    f({ side: "west", x: -170.6, z: 161, bays: 10, bay: 4.02, base: 0, top: true, grow: pair(1, 1) }),
  ),
  // 實心內芯：從一樓板帶底到屋頂，牆面零件貼在它外面，轉角、階差與屋頂邊一次封住。
  cores: list(
    f({ x: pair(-164.4, -148.8), z: pair(151, 161), base: 0, top: false }),
    f({ x: pair(-148.8, -98.5), z: pair(150.7, 162), base: M, top: true }),
    f({ x: pair(-98.5, -89.8), z: pair(151, 163), base: M, top: false }),
    f({ x: pair(-100, -89.8), z: pair(163, 190.8), base: M, top: true }),
    f({ x: pair(-160, -89.8), z: pair(190.8, 202.6), base: 0, top: true }),
    f({ x: pair(-170.6, -155.5), z: pair(161, 201.2), base: 0, top: true }),
  ),
  stair: f({ x: pair(-140, -131), z: pair(184.4, 191.2), top: 18.6 }),
  blank: f({ x: pair(-170.6, -164.4), z: pair(152.4, 161), y: pair(3.1, 15.3), groundX: -169.4, pier: f({ x: pair(-164.4, -163.8), z: pair(150.55, 152.4) }), door: f({ x: pair(-168.6, -165.8), y: pair(0.12, 2.45), frame: 0.16 }), chimney: f({ x: pair(-166.4, -165.8), z: pair(153.6, 154.2), top: 17.4 }) }),
  rings: f({
    main: list(pair(-147.6, 151.9), pair(-97.4, 151.9), pair(-97.4, 163.1), pair(-90.95, 163.1), pair(-90.95, 190.6), pair(-100, 190.6), pair(-100, 162), pair(-147.6, 162)),
    south: list(pair(-155.5, 161), pair(-155.5, 191), pair(-90.95, 191), pair(-90.95, 201.45), pair(-161.1, 201.45), pair(-161.1, 200.05), pair(-169.45, 200.05), pair(-169.45, 161)),
    northWest: list(pair(-169.3, 152.85), pair(-164.0, 152.85), pair(-164.0, 152.15), pair(-147.7, 152.15), pair(-147.7, 160.9), pair(-169.3, 160.9)),
    northEast: list(pair(-97.3, 152.15), pair(-90.95, 152.15), pair(-90.95, 163), pair(-97.3, 163)),
  }),
  takes: list(pair(-174, 153.5), pair(-172, 153.5), pair(-172, 155.6), pair(-174, 155.6)),
  eastEntry: f({ z: pair(174.91, 178.88), floor: M, landing: 0.9, stairs: f({ count: 8, run: 0.3 }), head: 3.8, rails: pair(0.55, 0.95) }),
  southEntry: f({ x: pair(-132.7, -124.9), out: 2.6, fascia: pair(3.1, 4.05), head: 2.7, post: 0.4 }),
  // 南面西端退縮的轉角：一樓側牆。
  returnWall: f({ x: pair(-161.3, -160.95), z: pair(200.0, 201.6) }),
  plinth: f({ out: 0.12, thick: 0.1 }),
  tanks: list(f({ at: pair(-120, 157), y: 20 }), f({ at: pair(-126, 157), y: 20 }), f({ at: pair(-160, 157), y: 15.3 }), f({ at: pair(-139, 199), y: 18.6 })),
});
