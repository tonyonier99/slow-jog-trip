// 見 docs/技術規範.md 第 9 節第 194 條「共善樓專屬建模」（屋頂角點、牆腳線來自七張照片一起反推；世界座標公尺，[x, 高, z]）。
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));
const spot = (x, z) => Object.freeze([x, z]);
const line = (...points) => Object.freeze(points.map(([x, z]) => spot(x, z)));
const paint = (tint, roughness = 0.78) => Object.freeze({ tint, roughness, metalness: 0 });
const glass = (tint) => Object.freeze({ tint, roughness: 0.22, metalness: 0.35 });
const grass = (tint, gain) => Object.freeze({ texture: "grass_006", tint, gain, meters: 1.3, roughness: 0.95, metalness: 0 });

// 屋頂角點。
const P = Object.freeze({
  aNorth: list(106.4, 0.5, 107.3), aSouth: list(106.4, 0.7, 125.9), aInner: list(166.3, 4.9, 158.1), hub: list(189.6, 7.7, 135.4),
  bTip: list(104.5, 0.3, 190.1), bSouth: list(171.6, 3.3, 186.9), bMiddle: list(216, 7.2, 165.3), bEast: list(242, 10.8, 152.6),
  lowWest: list(204, 0.3, 108.8), lowEast: list(247.6, 0.45, 109.9), lowBend: list(194.2, 5.2, 121.5),
  capWest: list(197.4, 8.5, 137.5), capNorth: list(216.1, 9.4, 107.9), capEast: list(243, 11.3, 108.6), capSouth: list(242.1, 13.3, 154),
  cWest: list(147, 0.5, 198), cTip: list(146.5, 0.5, 200), cSouth: list(163.7, 2.6, 214.9), cEastSouth: list(242.8, 10.1, 228.3), cEastNorth: list(242.8, 11, 202), cBend: list(151, 0.95, 196),
  dTip: list(153.6, 0.7, 221.4), dBend: list(134.8, 2, 206.5), dNorth: list(103.8, 3.8, 197.9), dSouth: list(102.5, 7.2, 217.3),
});

// 草帶與白鋼板條的走向（axis 是量寬度的方向），solid 之前整片草；之後白條所佔比例由 share 兩端漸變。
const stripes = (axis, from, solid, to, period, share) => Object.freeze({ axis: Object.freeze(axis), from, solid, to, period, share: Object.freeze(share) });

export const GONG = Object.freeze({
  names: Object.freeze(["共善樓"]),
  looks: Object.freeze({
    gongDark: paint(0x4b4b4e), gongSkirt: paint(0x3f4043), gongRim: paint(0x9fa2a1), gongConcrete: paint(0x4f5153), gongUnder: paint(0x3c3d40),
    gongSeam: paint(0x2f3033), gongWhite: paint(0xd3d5d3), gongBar: paint(0x35373a), gongGold: paint(0xb98337), gongWood: paint(0xa06a34), gongGrey: paint(0x9b9ca0), gongSlate: paint(0x6d6f74), gongFrame: paint(0xa9b0b0), gongDeck: paint(0xb98c5c), gongBoard: paint(0x8b888d), gongTank: paint(0x1f2123), gongPane: paint(0xb3bac0),
    gongTeal: glass(0x2f524d), gongTealMid: glass(0x416a63), gongTealDark: glass(0x203a37), gongBrown: glass(0x302824), gongPale: glass(0x76897f), gongPaleMid: glass(0x687c74), gongPaleDark: glass(0x50635d),
    gongGrass: grass(0x746a44, 1.0), gongGrassDry: grass(0x7d6a4a, 1.0), gongGrassDark: grass(0x5c5f36, 1.0), gongHedge: grass(0x557a30, 1.0),
  }),
  shadeless: Object.freeze(["gongTeal", "gongTealMid", "gongTealDark", "gongBrown", "gongPale", "gongPaleMid", "gongPaleDark", "gongGrass", "gongGrassDry", "gongGrassDark", "gongHedge"]),
  // 草帶再切成一列列深淺不同的草毯。
  turf: Object.freeze({ row: 1.5, looks: Object.freeze(["gongGrass", "gongGrassDry", "gongGrassDark", "gongGrass", "gongGrassDark", "gongGrassDry", "gongGrassDry"]) }),
  rim: 0.14,
  under: 0.24,
  roofs: Object.freeze({
    a: Object.freeze({ faces: list([P.aNorth, P.aSouth, P.aInner], [P.aNorth, P.aInner, P.hub]), outline: list(P.aNorth, P.hub, P.aInner, P.aSouth), stripes: stripes([1, 0], 106, 133, 191, 3.6, [0.3, 0.74]) }),
    b: Object.freeze({ faces: list([P.bTip, P.bSouth, P.aInner], [P.bSouth, P.bMiddle, P.hub], [P.bMiddle, P.bEast, P.hub], [P.bSouth, P.hub, P.aInner]), outline: list(P.bTip, P.aInner, P.hub, P.bEast, P.bMiddle, P.bSouth), stripes: stripes([0.945, -0.327], 36.5, 75, 180, 3.9, [0.34, 0.78]) }),
    low: Object.freeze({ faces: list([P.lowWest, P.lowEast, P.bEast], [P.lowWest, P.bEast, P.hub], [P.lowWest, P.hub, P.lowBend]), outline: list(P.lowBend, P.lowWest, P.lowEast, P.bEast, P.hub), stripes: stripes([0, 1], 107, 114, 154, 5.4, [0.14, 0.2]) }),
    cap: Object.freeze({ faces: list([P.capWest, P.capNorth, P.capEast], [P.capWest, P.capEast, P.capSouth]), outline: list(P.capWest, P.capNorth, P.capEast, P.capSouth), stripes: stripes([0.998, -0.06], 190, 199, 244, 4.5, [0.4, 0.8]) }),
    c: Object.freeze({ faces: list([P.cTip, P.cSouth, P.cEastSouth], [P.cTip, P.cEastSouth, P.cEastNorth], [P.cTip, P.cEastNorth, P.cWest], [P.cWest, P.cEastNorth, P.cBend]), outline: list(P.cWest, P.cBend, P.cEastNorth, P.cEastSouth, P.cSouth, P.cTip), stripes: stripes([1, 0], 146, 168, 243, 4.6, [0.2, 0.8]) }),
    d: Object.freeze({ faces: list([P.dTip, P.dBend, P.dSouth], [P.dBend, P.dNorth, P.dSouth]), outline: list(P.dNorth, P.dBend, P.dTip, P.dSouth), stripes: stripes([-0.987, -0.158], -188, -178, -133, 4.7, [0.32, 0.7]) }),
  }),
  // 屋頂邊的格柵帶：沿 edge 往內 width 公尺（inner 是內側對應點）。
  louvers: list(
    { roof: "b", outer: line([104.5, 190.1], [166.3, 158.1], [189.6, 135.4]), inner: line([108.5, 189.9], [168.6, 160.4], [193.2, 137.6]) },
    { roof: "low", outer: line([189.6, 135.4], [194.2, 121.5], [204, 108.8]), inner: line([193.2, 137.6], [197.9, 122.6], [207.4, 109]) },
    { roof: "c", outer: line([151, 196], [242.8, 202]), inner: line([154, 199], [242.8, 205.2]) },
  ),
  // 屋頂上兩片天窗。
  panels: list({ roof: "c", ring: line([213.6, 205.6], [229.6, 205.6], [231.4, 225.4], [214.8, 222.6]) }, { roof: "b", ring: line([162.9, 167.6], [171.2, 184.4], [164.6, 185.4], [156.8, 169.9]) }),
  louver: Object.freeze({ pitch: 0.9, bar: 0.42, skew: 1.1, lift: 0.05, lowScale: 2 }),
  // 玻璃牆：順時針走（外側在左手邊），roof 決定頂高，base 是站在哪一片屋頂上（沒寫就是地面）。
  walls: list(
    { roof: "a", line: line([112, 110.2], [189, 136.4]) },
    { roof: "a", line: line([164.5, 156], [118, 131]) },
    { roof: "b", line: line([112, 187.3], [165.9, 159.5]) },
    { roof: "low", line: line([190, 136.6], [192.9, 131], [196.2, 122.6]) },
    { roof: "b", line: line([240.4, 150.5], [214.9, 163.3], [171.3, 185.1], [114, 190]) },
    { roof: "low", line: line([245.1, 115], [240.4, 150.5]), every: 2.3 },
    { roof: "cap", base: "low", line: line([200, 137.4], [205.6, 134.4], [218, 113.4], [236.2, 118.4]) },
    { roof: "cap", base: "low", tone: "pale", line: line([236.2, 118.4], [240.2, 151.2]) },
    { roof: "cap", base: "b", line: line([240.2, 152], [201, 138.4]) },
    { roof: "c", line: line([152.5, 197.4], [239.3, 203.6], [238.4, 225.6], [165, 213.6], [149, 199.8]) },
    { roof: "d", line: line([104.9, 215.8], [105.2, 199.4], [134, 207.9], [148.5, 219]) },
    { roof: "d", line: line([148, 219.8], [104.9, 215.8]) },
  ),
  wall: Object.freeze({
    every: 2, tuck: 0.6, drop: 1.1, dropShare: 0.26, least: 0.55, rows: Object.freeze([2.9, 5.8]), transom: 0.09,
    fin: Object.freeze({ wide: 0.2, deep: 0.34 }),
    fins: Object.freeze(["gongGrey", "gongGold", "gongGrey", "gongGrey", "gongGold", "gongGrey", "gongGrey", "gongWood", "gongGold", "gongGrey", "gongSlate", "gongGold"]),
    // 每一列一組色票（由下往上）；同一片牆裡只在相近的深淺間換。
    tones: Object.freeze({
      deep: list(["gongTealDark", "gongBrown", "gongTealDark", "gongTealDark", "gongBrown", "gongTeal", "gongTealDark"], ["gongTeal", "gongTealDark", "gongTealDark", "gongTeal", "gongTealMid", "gongTealDark", "gongTeal"], ["gongTealMid", "gongTeal", "gongTealMid", "gongTealMid", "gongTeal"]),
      pale: list(["gongPaleDark", "gongPaleMid", "gongPaleDark"], ["gongPale", "gongPaleMid", "gongPale", "gongPale"], ["gongPale", "gongPale", "gongPaleMid"]),
    }),
  }),
  // 屋簷下斜板：outer 是屋頂邊，inner 是玻璃頂。
  soffits: list(
    { roof: "a", outer: line([111.6, 109], [189.6, 135.4]), inner: line([112, 110.2], [189, 136.4]) },
    { roof: "a", outer: line([166.3, 158.1], [117, 131.6]), inner: line([164.5, 156], [118, 131]) },
    { roof: "b", outer: line([110.5, 187], [166.3, 158.1]), inner: line([112, 187.3], [165.9, 159.5]) },
    { roof: "low", outer: line([189.6, 135.4], [191.4, 130], [194.2, 121.5], [204, 108.8]), inner: line([190, 136.6], [192.9, 131], [196.2, 122.6], [204.8, 110.4]) },
    { roof: "b", outer: line([242, 152.6], [216, 165.3], [171.6, 186.9], [113, 189.7]), inner: line([240.4, 150.5], [214.9, 163.3], [171.3, 185.1], [114, 190]) },
    { roof: "low", outer: line([246.9, 115.4], [242, 152.6]), inner: line([245.1, 115], [240.4, 150.5]) },
    { roof: "cap", base: "low", outer: line([197.4, 137.5], [216.1, 107.9], [243, 108.6], [242.1, 154], [197.4, 137.5]), inner: line([205.6, 134.4], [218, 113.4], [236.2, 118.4], [240.2, 151.2], [201, 138.4]) },
    { roof: "c", outer: line([151, 196], [242.8, 202], [242.8, 228.3], [163.7, 214.9], [146.5, 200]), inner: line([152.5, 197.4], [239.3, 203.6], [238.4, 225.6], [165, 213.6], [149, 199.8]) },
    { roof: "d", outer: line([153.6, 221.4], [102.5, 217.3], [103.8, 197.9], [134.8, 206.5], [153.6, 221.4]), inner: line([148, 219.8], [104.9, 215.8], [105.2, 199.4], [134, 207.9], [148.5, 219]) },
  ),
  seam: Object.freeze({ every: 2.1, wide: 0.05, proud: 0.012 }),
  // 屋頂貼地的低端：從屋頂邊垂直封到地面。
  skirts: list(
    { roof: "a", line: line([117, 131.6], [106.4, 125.9], [106.4, 107.3], [111.6, 109]) },
    { roof: "b", line: line([113, 189.7], [104.5, 190.1], [110.5, 187]) },
    { roof: "low", line: line([204, 108.8], [247.6, 109.9], [246.9, 115.4]) },
    { roof: "c", line: line([163.7, 214.9], [146.5, 200], [147, 198], [151, 196]) },
    { roof: "d", line: line([148.5, 217.4], [153.6, 221.4], [147, 220.9]) },
  ),
  // 中庭東側格柵帶下的深灰實牆。
  concrete: list({ roof: "low", line: line([196.2, 122.6], [204.8, 110.4]) }),
  pit: Object.freeze({ deck: line([106.8, 129], [111.6, 131.8], [110.6, 134.4], [106.6, 134.4]), lift: 0.12, parapet: line([111.3, 134.4], [127.5, 140.4], [139, 145]), high: 1.05, thick: 0.25 }),
  tanks: Object.freeze({ at: line([124.9, 141.4], [121.7, 141.8], [119.8, 141.2], [117, 141.5]), radius: 0.75, high: 1.4, sides: 14 }),
  benches: list({ at: spot(238.6, 194.5), yaw: 0.4 }, { at: spot(234.5, 193), yaw: -0.5 }, { at: spot(253.4, 121.5), yaw: 1.2 }),
  bench: Object.freeze({ base: Object.freeze([3, 1.1]), top: Object.freeze([3.6, 1.5]), high: 0.55 }),
  board: Object.freeze({ ring: line([202.6, 107.4], [187.6, 113.2], [177, 107.2], [193.6, 102]), lift: 0.05 }),
  railing: Object.freeze({ line: line([164.6, 215.6], [154.2, 220.8]), high: 1.1, thick: 0.05 }),
  // 擋人範圍（綠屋頂不可走）。
  solids: list(
    line([106.4, 107.3], [112, 109.2], [189, 135.6], [190.6, 136.6], [193.4, 131], [196.2, 122.2], [204, 108.8], [247.6, 109.9], [246.2, 116.4], [240.4, 151.4], [171.4, 185.6], [114, 190.4], [104.5, 190.1], [110.4, 187], [165.9, 158.9], [118, 131.6], [106.4, 125.9]),
    line([147, 198], [151, 196], [160, 197.2], [239.8, 203], [238.9, 226.2], [165, 214.2], [163.7, 214.9], [146.5, 200]),
    line([153.6, 221.4], [146, 220.4], [104.3, 216.4], [104.7, 198.9], [134.2, 207.4], [148.8, 218.4]),
  ),
});
