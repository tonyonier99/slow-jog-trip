// 見 docs/技術規範.md 第 9 節第 194 條「廣場、草坡與樹」（範圍從空拍照反推到地面；不可匯入三維零件，cities.js 載入時就要用）。
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));
const spot = (x, z) => Object.freeze([x, z]);
const line = (...points) => Object.freeze(points.map(([x, z]) => spot(x, z)));
const rect = (west, north, east, south) => Object.freeze([west, north, east, south]);

const HEDGE_LEAF = 0x4d6b2c;
const hedge = (width, height, ...points) => Object.freeze({ line: line(...points), box: Object.freeze({ width, height, overlap: width * 0.3 }), tint: HEDGE_LEAF, scale: 1, lift: 0 });

const NORTH_HEDGES = Object.freeze([
  // 中央草島：東北弧形矮籬、沿北步道、沿南步道。
  hedge(2.4, 0.6, [173.5, 76.8], [182.4, 76.2], [190.6, 79.6], [195.4, 83.6], [198.8, 88], [200, 92.6], [198.4, 97]),
  hedge(1.8, 0.55, [173.5, 76.8], [151.8, 83.4], [140, 88.4], [124, 93.4], [108.2, 97.2]),
  hedge(1.4, 0.5, [109, 99.6], [139.5, 100.2], [156, 101.6]),
  // 北大草坪南緣、東北草坪邊。
  hedge(1.4, 0.4, [113.2, 78.8], [118.4, 78.4], [131.2, 75.6], [155.4, 69.8]),
  hedge(1.8, 0.55, [203.4, 69.8], [211, 81.6], [216, 85.2], [229.5, 86.2], [250, 87]),
  // 北側屋頂低端前的弧形帶。
  hedge(1.6, 0.5, [207.4, 104.6], [216.4, 102.2], [231.4, 102.6], [245.6, 105.4], [250.6, 108.6]),
]);
const EAST_HEDGES = Object.freeze([
  // 東面屋簷前、東側步道帶、南端玻璃前、路口花帶。
  hedge(1.1, 0.55, [248.9, 113.6], [246.4, 131], [245, 141]),
  hedge(1.2, 0.5, [252.9, 126], [252.9, 158]),
  hedge(1.2, 0.5, [229, 159.6], [239.6, 154.6]),
  hedge(1.2, 0.5, [242.6, 207.4], [242.6, 224]),
  hedge(1.4, 0.5, [256.2, 195.4], [256.4, 212]),
]);

const lawn = (name, ...points) => Object.freeze({ name, ring: line(...points) });
const LAWNS = Object.freeze([
  lawn("共善北大草坪", [105.6, 40], [106.4, 66], [111.6, 79.6], [118.6, 79.6], [131.4, 76.6], [155.6, 70.8], [172.4, 65.8], [184, 61.4], [196, 59.6], [203, 70], [210.4, 82.4], [216, 86.2], [229.5, 87.4], [250.6, 88], [253, 86], [253, 40]),
  lawn("共善中央草島", [106, 99.2], [108, 96.2], [124, 92.2], [140, 87.2], [151.6, 82], [172.6, 75.2], [183, 74.8], [191.6, 78.4], [196.6, 82.8], [200.2, 88], [201.4, 93], [199, 99], [193.6, 102], [177, 107.2], [167, 103.4], [156, 102.6], [139.6, 101], [109, 100.6]),
  lawn("共善北翼樓前", [106.4, 106.2], [134, 105], [145, 107.4], [163.6, 123.6], [165, 127.2], [106.4, 107.4]),
  lawn("共善北翼西端", [104.8, 106.2], [106.6, 106.2], [106.6, 126], [104.8, 126]),
  lawn("共善中庭園", [104.8, 138.6], [127, 141.4], [139.4, 146.2], [104.8, 170.6]),
  lawn("共善北緣花帶", [206.6, 108.6], [207, 103.6], [216.4, 101.2], [231.6, 101.6], [246.2, 104.4], [251.8, 108.2], [249.6, 112.6], [246, 131], [244.2, 141], [243.6, 131]),
  lawn("共善東側草帶", [252.2, 116], [257, 116], [257, 188], [252.2, 188]),
  lawn("共善南端草坪", [226, 161.6], [240.6, 154.6], [244.2, 157], [245, 168], [241.6, 176], [240, 188], [226, 193], [190, 192.4], [188, 183]),
  lawn("共善東路口花帶", [255.4, 194.4], [257.4, 194.4], [257.4, 213], [255.4, 213]),
  lawn("共善南翼前", [241.8, 206], [245, 206], [245, 226], [241.8, 226]),
  lawn("共善南緣", [104, 224], [150, 224.6], [165, 217.4], [240, 231], [240, 237], [111, 237]),
]);

const tree = (x, z, kit, scale, squash, dim, extra) => Object.freeze({ at: spot(x, z), kit, scale, squash, dim, free: true, boxed: true, pit: null, ...extra });
const tall = (x, z, scale) => tree(x, z, "canopy", scale, 0.5, 0.66, { stake: true });
const thin = (x, z, scale) => tree(x, z, "canopy", scale, 0.36, 0.78, { stake: true });

export const GONG_GROUNDS = Object.freeze({
  view: 105,
  lawnKeep: Object.freeze([rect(107, -109, 253, 40)]),
  lawns: LAWNS,
  northHedges: NORTH_HEDGES,
  eastHedges: EAST_HEDGES,
  floors: list({ kind: "gongSlab", rect: rect(103.8, 58, 262, 238) }, { kind: "gongDash", rect: rect(103.8, 190, 166, 222) }),
  noInfill: line([100, 40], [258, 40], [258, 232], [100, 232]),
  lamps: line([164.7, 79.6], [145.1, 85.4], [127.5, 92.6], [201.8, 98.4], [192.6, 84.4], [105.9, 94.4]),
  trees: Object.freeze([
    ...[[170.7, 80.1], [154.5, 85.5], [143, 91.2], [132.1, 93.6], [123, 93.4], [186.5, 82.5]].map(([x, z], index) => tall(x, z, 1.8 + (index % 3) * 0.2)),
    ...[[172.5, 59.2], [158.4, 67], [146, 68.8], [130, 73.5], [120.6, 76], [112.9, 77.6]].map(([x, z], index) => tall(x, z, 1.8 + (index % 3) * 0.2)),
    ...[[207.9, 67.6], [223.5, 78], [240.2, 78.2]].map(([x, z]) => tall(x, z, 1.9)),
    ...[[213.3, 104], [220.6, 103.8], [232, 104.4]].map(([x, z]) => thin(x, z, 1.5)),
    ...[[134, 153.8]].map(([x, z]) => thin(x, z, 0.9)),
    ...[[254.8, 150]].map(([x, z]) => thin(x, z, 1.6)),
    ...[[228.9, 164], [235.4, 161]].map(([x, z]) => thin(x, z, 1.6)),
    ...[[256.3, 209.6], [244.2, 218], [256.3, 198.6]].map(([x, z], index) => tree(x, z, "canopy", index ? 1.2 : 1.45, index ? 0.6 : 0.85, 0.72, {})),
    ...[[148.8, 104.4], [140.2, 104.6]].map(([x, z]) => thin(x, z, 1.2)),
  ]),
  scooters: Object.freeze({ line: line([250.5, 212], [249.5, 222]), turn: Math.PI / 2, model: "scooter" }),
});

const solidOf = ({ line: points, box }) => points.slice(1).map(([x1, z1], index) => {
  const [x0, z0] = points[index];
  const length = Math.hypot(x1 - x0, z1 - z0);
  const [nx, nz] = [(-(z1 - z0) / length) * (box.width / 2), ((x1 - x0) / length) * (box.width / 2)];
  return line([x0 - nx, z0 - nz], [x1 - nx, z1 - nz], [x1 + nx, z1 + nz], [x0 + nx, z0 + nz]);
});

export const gongHedgeSolids = () => Object.freeze([...NORTH_HEDGES, ...EAST_HEDGES].flatMap(solidOf));
