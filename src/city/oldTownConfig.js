const list = (...items) => Object.freeze(items);
const spec = (value) => Object.freeze(value);
const win = (wide, tall) => spec({ wide, tall });

const TINS = spec({
  dark: list(0x5d6266, 0x6a5b50, 0x4f5a63),
  green: list(0x5f8a74, 0x6f9684),
  blue: list(0x5a7f9e, 0x7d98ad),
  pale: list(0xc8c6bc, 0xb4bab8),
  rust: list(0x9a6a50, 0x8a5b46),
});
const life = (cage, cooler, hood, rest = {}) => spec({ cage: cage > 0 ? 1 : 0, cageBays: cage, cooler, balcony: 0, laundry: 0.3, hood, shed: 0, awning: 0.9, juliet: 0, shutter: 0, tank: true, ...rest });
const home = (at, wall, detail, rest = {}) => spec({ at: list(...at), within: 2.5, roofBands: list(), canopies: TINS.pale, detail, ...wall, ...rest });
const clad = (id, cladTone, cladSide = null) => spec({ clad: id, cladTone, cladSide });
const PEBBLE_GAIN = spec({ lift: 3, bright: 0.5 });
const pebble = (tone) => spec({ wall: "pebble_embedded_concrete", tone, ...PEBBLE_GAIN });
const facing = (toward, ...homes) => list(...homes.map((item) => spec({ ...item, cladToward: list(...toward) })));
const top = (tints, share = 1) => spec({ share, tints });
const front = (face, tints, pots = 0, canopy = true) => spec({ face: list(...face), tints, pots, canopy });

const PLASTER_SIDE = 0xb5b0a4;

const NORTH_CORNER = facing([0.5, 0.85],
  home([-41.9, -152.6], pebble(0xc4c5c8), life(0.75, 0.45, 1), { levels: 2, window: win(0.62, 0.42), roof: "pale", rooftop: top(TINS.green), canopies: TINS.green, oldTown: front([-41, -158], TINS.green, 4) }),
  home([-28.8, -165.4], clad("homePlaster", 0xd9cba4, 0xb9b3a2), life(0.5, 0.5, 0.6), { levels: 2, window: win(0.56, 0.44), rooftop: top(TINS.rust), oldTown: front([-24, -162], TINS.rust, 3) }),
  home([-35.5, -157.7], clad("homeRun", 0xb56e50, 0xc9bda2), life(0.6, 0.6, 1), { levels: 2, window: win(0.6, 0.46), rooftop: top(TINS.dark), oldTown: front([-33, -156], TINS.dark, 2) }),
  home([-51.8, -141.9], clad("homeSmall", 0xb4cfc6, 0xb3ad9c), life(0.7, 0.4, 0), { levels: 2, window: win(0.66, 0.42), rooftop: top(TINS.blue), oldTown: front([-53, -143], TINS.blue, 3) }),
  home([-30.4, -144], clad("tin", 0x9aaea4), life(0, 0.4, 0), { levels: 1, window: win(0.4, 0.34), roof: "metal", oldTown: front([-29, -143], TINS.pale, 2, false) }),
  home([-32.9, -146.9], clad("homePlaster", 0xc9c3b4), life(0, 0.4, 0), { levels: 1, window: win(0.5, 0.36), roof: "metal" }),
  home([-26, -149.7], clad("homePlaster", 0xd2b9a4), life(0.6, 0.6, 1), { levels: 1, window: win(0.55, 0.4), roof: "metal", canopies: TINS.rust, oldTown: front([-25, -148], TINS.rust, 3) }),
  home([-57.1, -141.8], clad("tin", 0x8f9a9e), life(0, 0, 0), { levels: 1, window: win(0.4, 0.3), roof: "metal" }),
  home([-21.6, -165.9], clad("tin", 0x7f938a), life(0, 0, 0), { levels: 1, window: win(0.4, 0.3), roof: "metal" }),
  home([-27.8, -158.4], clad("homePlaster", 0xbfc4bb), life(0, 0.5, 0), { levels: 1, window: win(0.5, 0.36), roof: "metal" }),
  home([-70.6, -161.3], clad("homeRun", 0xc9b48e, 0xbdb7a8), life(0.35, 0.55, 0.5), { levels: 3, window: win(0.7, 0.46), rooftop: top(TINS.dark) }),
);

const LOT_BACK = facing([1, 0.2],
  home([-204.9, -37.2], clad("homeRun", 0xc8b48c, 0xb7ae99), life(0.45, 0.45, 0.4), { levels: 4, window: win(0.78, 0.56), rooftop: top(TINS.dark) }),
  home([-191.5, -66], clad("homePlaster", 0xc3b797, 0xaca593), life(0.6, 0.5, 0.8), { levels: 4, window: win(0.74, 0.52), rooftop: top(TINS.dark) }),
  home([-195.6, -48.4], pebble(0xcdbfa6), life(0.6, 0.5, 0.7), { levels: 3, window: win(0.7, 0.48), rooftop: top(TINS.dark) }),
  home([-165.2, -84.8], clad("homeSmall", 0xd6cfc0, PLASTER_SIDE), life(0.7, 0.5, 0.6), { levels: 3, window: win(0.62, 0.44), rooftop: top(TINS.blue) }),
);

const MINWU_WEST = facing([0.62, -0.78],
  home([-154.8, 70.4], clad("homeSmall", 0xdccfc0, PLASTER_SIDE), life(0.6, 0.5, 0.7), { levels: 3, window: win(0.64, 0.46), rooftop: top(TINS.green) }),
  home([-121.6, 85.8], clad("homePlaster", 0xc4b394), life(0.7, 0.5, 1), { levels: 1, window: win(0.55, 0.4), roof: "metal", canopies: TINS.rust, oldTown: front([-123, 82], TINS.rust, 4) }),
  home([-127.6, 80.1], clad("homeRun", 0xb0705a, 0xc4b8a0), life(0.8, 0.4, 1), { levels: 2, window: win(0.6, 0.44), rooftop: top(TINS.rust), oldTown: front([-126, 78], TINS.dark, 3) }),
  home([-125.7, 85.9], clad("tin", 0x8b9a9c), life(0, 0, 0), { levels: 1, window: win(0.4, 0.3), roof: "metal" }),
  home([-135.2, 88.9], pebble(0xc9ccd2), life(0.7, 0.5, 0.8), { levels: 2, window: win(0.6, 0.44), rooftop: top(TINS.blue), oldTown: front([-137, 86], TINS.blue, 5) }),
  home([-156.1, 105.7], clad("homePlaster", 0xb9c4bb, 0xb0aca0), life(0.6, 0.5, 0.8), { levels: 2, window: win(0.6, 0.44), rooftop: top(TINS.pale) }),
  home([-152.6, 126.5], clad("homeRun", 0xb79a7c, 0xb8b0a0), life(0.4, 0.5, 0.5), { levels: 4, window: win(0.68, 0.48), rooftop: top(TINS.dark) }),
);

export const LOT_YELLOW = spec({ name: "停車場邊黃色小樓", use: "yes", levels: 2, ring: list(...[[-146.6, -30.4], [-153.2, -21.6], [-159.6, -26.4], [-153, -35.2], [-146.6, -30.4]].map((point) => list(...point))) });
const YELLOW_LOOK = spec({ ...home([-153.1, -28.4], clad("homePlaster", 0xe2cf8e), life(0, 0.4, 0)), name: LOT_YELLOW.name, shop: false, levels: 2, window: win(0.42, 0.36), roof: "metal", grille: false });

export const LOT_VIEW = list(...[[-138.9, -46.4, 6], [-152.8, -47.8, 7], [-168.7, -49.5, 8], [-184.6, -51.2, 8], [-141.4, -25.3, 6]].map(([x, z, radius]) => spec({ at: list(x, z), radius })));

export const OLD_TOWN = list(YELLOW_LOOK, ...NORTH_CORNER, ...LOT_BACK, ...MINWU_WEST);

export const OLD_TOWN_KIT = spec({
  canopy: spec({ high: 2.98, drop: 0.42, reach: 1.15, inset: 0.12, most: 8, edge: 0.06, posts: 0.045, postTint: 0xffffff, underShade: 0.55 }),
  pots: spec({ size: list(0.26, 0.42), gap: 0.52, out: 0.1, from: 0.35, body: 0.85, soil: 0.8, leaf: list(0.35, 0.8), tints: list(0x8a4e34, 0x6f6d68, 0x9a5a3c, 0x3e5e8a, 0xc8c4bc) }),
  conduit: spec({ size: 0.035, lift: 2.88, inset: 0.12, gap: 0.02, tint: 0x5b5c5a }),
  drain: spec({ size: 0.1, inset: 0.3, gap: 0.03, tint: 0xb9b7ae }),
  salts: spec({ size: 1701, tint: 1702, leaf: 1703, canopy: 1704 }),
});
