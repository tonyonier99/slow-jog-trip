// 規則見 docs/技術規範.md 第 9 節第 192 條「草坡」「日式庭園」：位置由 B75、B76 反推；地面高度與畫出來的坡面同一份數字。
const f = Object.freeze;
const list = (...items) => f(items.map((item) => f(item)));
const at = (x, z) => f([x, z]);

export const GARDEN_LOOK = f({
  grass: f({ texture: "grass_006", tint: 0xa9b283, tile: 2.4, roughness: 0.95 }),
  stone: f({ texture: "granite_tile_04", tile: 1.7, roughness: 0.92, tone: f([2.4, 2.75, 3.3]) }),
  plain: f({ roughness: 0.9 }),
  cell: 0.7,
  lift: 0.026,
  shell: 1.07,
  yardTint: 0xb9b680,
  shrub: f({ cols: 13, rows: 8, lump: 0.16, speckle: 0.5 }),
  core: 0.62,
});

const BERM = f({
  at: at(-153.5, -88),
  yaw: 0,
  x: f([-42, 43.5]),
  z: f([-3.5, 4.4]),
  taper: 7,
  profile: list([-3.4, 0], [-0.9, 2.1], [0.2, 2.1], [4.4, 0]),
});

const dome = (x, z, radius, high) => f({ at: at(x, z), yaw: 0, radius, high });
const MOUNDS = list(dome(-116.5, -75.6, 4.4, 0.32), dome(-115.8, -66.4, 4.6, 0.5), dome(-122.5, -64, 3.6, 0.3), dome(-117.6, -58.6, 3.8, 0.4));

const shrub = (x, z, wide, high, tint, extra = {}) => f({ at: at(x, z), wide, high, tint, lift: 0, ...extra });
const GREEN = 0x5f8a2c;
const DARK = 0x46642f;
const YELLOW = 0xc3ad26;
const JUNIPER = 0x5d7548;
const SHRUBS = list(
  shrub(-115.7, -75.7, 2.2, 1.7, GREEN),
  shrub(-118.2, -84.6, 2.8, 1.3, DARK, { lift: 0.2, trunk: true }),
  shrub(-113.8, -85.3, 2.2, 0.9, YELLOW),
  shrub(-116.2, -86.2, 1.0, 0.95, DARK),
  shrub(-115.6, -83.9, 1.1, 0.5, DARK),
  shrub(-112.4, -83.9, 1.6, 0.6, JUNIPER),
  shrub(-113.2, -70.4, 2.1, 1.15, GREEN),
  shrub(-112.6, -67.6, 2.4, 1.1, DARK),
  shrub(-114.6, -68.3, 1.9, 0.6, GREEN),
  shrub(-112.8, -63.4, 3.2, 1.0, 0x6d8a4e),
  shrub(-115.4, -65.2, 3.1, 0.6, JUNIPER),
  shrub(-114.2, -57.2, 1.4, 0.5, GREEN),
  shrub(-122.9, -58.4, 1.8, 0.9, GREEN),
);

const stone = (x, z, wide, deep, high, turn = 0, tint = 0xa3a19a) => f({ at: at(x, z), wide, deep, high, turn, tint });
const STEPPING = list(
  stone(-121.4, -80.2, 1.55, 0.95, 0.12, 0.5), stone(-120.9, -79.2, 1.0, 0.75, 0.12, 0.8), stone(-120.5, -78.4, 0.7, 0.6, 0.1, 0.2), stone(-120.1, -77.7, 0.8, 0.6, 0.1, 0.4), stone(-119.6, -76.9, 0.85, 0.6, 0.1, 0.1),
  stone(-119, -76.1, 0.75, 0.55, 0.1, 0.6), stone(-118.5, -75.3, 0.75, 0.5, 0.1, 0.3), stone(-117.9, -74.4, 0.8, 0.5, 0.1, 0.2), stone(-117.2, -73.4, 1.0, 0.55, 0.1, 0.5), stone(-116.7, -72.4, 1.0, 0.5, 0.1, 1.0), stone(-116.5, -71.2, 0.9, 0.5, 0.1, 1.3),
);
const BOULDERS = list(
  stone(-117.7, -76.1, 0.95, 0.7, 0.42, 0.3, 0x8d8a82), stone(-116.4, -69.2, 1.4, 0.9, 0.55, 0.2, 0x85786d), stone(-113.9, -66.4, 1.6, 1.0, 0.75, 0.7, 0x7d736b), stone(-116.8, -59.6, 2.6, 1.0, 0.5, 1.2, 0x7d756c), stone(-117.2, -67.2, 0.6, 0.45, 0.22, 0, 0xb9b0a0),
  stone(-117.9, -69.6, 1.7, 0.6, 0.34, 0.5), stone(-119.4, -70.2, 1.9, 0.7, 0.42, 0.1, 0x858482), stone(-121.2, -70, 1.8, 0.7, 0.4, -0.3, 0x8c8a85), stone(-123, -69.1, 1.6, 0.65, 0.36, -0.5), stone(-124.6, -67.9, 1.5, 0.7, 0.4, -0.7, 0x858482), stone(-126.4, -66.4, 1.7, 0.7, 0.38, -0.6), stone(-128.2, -64.8, 1.6, 0.7, 0.34, -0.7),
  stone(-118.4, -65.4, 1.3, 0.6, 0.3, 0.9), stone(-120.3, -64.8, 1.5, 0.6, 0.34, 0.1, 0x8c8a85), stone(-122.3, -64.2, 1.4, 0.6, 0.3, -0.3), stone(-124.4, -63, 1.5, 0.6, 0.34, -0.6), stone(-126.2, -61.4, 1.4, 0.6, 0.3, -0.7),
);

export const LAKE_GARDEN = f({
  slope: f({ pad: BERM }),
  yard: f({
    mounds: MOUNDS,
    path: f({ line: f([at(-196, -81.95), at(-150, -81.95), at(-124.5, -82), at(-119.5, -81.95), at(-115.4, -81.6), at(-111.8, -81.5), at(-108.2, -83.2)]), width: 1.35, edge: 0.12, slab: 0.62, lift: 0.045, tones: f([0x8f908c, 0x84858a, 0x9a9b95]), brick: 0x9b5a46 }),
    creek: f({ ring: f([at(-117.8, -69.2), at(-121, -69.6), at(-124.4, -67.6), at(-128.4, -64.6), at(-126.4, -61.8), at(-122.4, -64.4), at(-118.6, -65.6)]), tint: 0x8c8674, lift: 0.05 }),
    bridge: f({ from: at(-120.6, -70.8), to: at(-119.6, -64), width: 1.1, rise: 0.42, thick: 0.14, segments: 8, tint: 0xb5ad9c }),
    stones: f([...STEPPING, ...BOULDERS]),
    shrubs: SHRUBS,
  }),
});

const SIDES = 8;
const ringOf = ([x, z], wide, deep, turn) => f(Array.from({ length: SIDES }, (_, index) => {
  const angle = (index / SIDES) * Math.PI * 2;
  const [lx, lz] = [(Math.cos(angle) * wide) / 2, (Math.sin(angle) * deep) / 2];
  return at(x + lx * Math.cos(turn) + lz * Math.sin(turn), z - lx * Math.sin(turn) + lz * Math.cos(turn));
}));

function bridgePad({ from, to, width, rise }) {
  const long = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const profile = [0, 0.25, 0.5, 0.75, 1].map((share) => f([(share - 0.5) * long, 0.12 + rise * Math.sin(Math.PI * share)]));
  return f({ at: at((from[0] + to[0]) / 2, (from[1] + to[1]) / 2), yaw: Math.atan2(to[0] - from[0], to[1] - from[1]), x: f([-width / 2, width / 2]), taper: 0.01, profile: f(profile) });
}

const TALL = 0.3;
const creekStones = BOULDERS.filter(({ at: [x, z] }) => !(x > -121.8 && x < -118.8 && (z < -69.9 || z > -65)));

export function gardenSites() {
  const { slope, yard } = LAKE_GARDEN;
  return [
    { view: 220, gardens: list({ slope: slope.pad }), stepPads: list(slope.pad) },
    {
      view: 95,
      gardens: list(yard),
      stepPads: list(bridgePad(yard.bridge), ...MOUNDS),
      solids: f([...creekStones.filter(({ high }) => high > TALL).map(({ at: spot, wide, deep, turn }) => ringOf(spot, wide, deep, turn)), ...SHRUBS.map(({ at: spot, wide }) => ringOf(spot, wide * 0.8, wide * 0.8, 0))]),
    },
  ];
}
