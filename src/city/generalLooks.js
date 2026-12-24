import { TRACK_STREET_NAMES } from "./meilunCampusLook.js";
import { OLD_TOWN } from "./oldTownConfig.js";

export { LOT_VIEW, LOT_YELLOW } from "./oldTownConfig.js";

const look = (spec) => Object.freeze(spec);
const list = (...items) => Object.freeze(items);

const METAL_CANOPIES = list(0x9ea3a5, 0x7d8f86, 0x5f7489, 0xd4d3cc, 0x8a6a52, 0xb8bcb8);
const SHED_WALLS = list(0xd2d2cb, 0xa9b4b0, 0x8e9a9c, 0xc8c2b2);
const SHED_ROOFS = list(0x4d6f8c, 0x5d7f6a, 0x9a9e9f, 0x8a5a44, 0xc6c8c4);

const CAMPUS = Object.freeze({ cooler: 0.35, cage: 0, cageBays: 0, balcony: 0, hood: 0, shed: 0, laundry: 0, awning: 0 });
const TAIWAN_LANE = Object.freeze({ cage: 0.75, cageBays: 0.7, cooler: 0.55, balcony: 0.2, laundry: 0.3, hood: 0.45, shed: 0.45, awning: 0.85, juliet: 0, shutter: 0 });

const HOME_WALLS = list("beige_wall_001", "white_stucco_02", "rectangular_facade_tiles", "brushed_concrete", "white_stucco_02", "tw_small_tile");
const HOME_TONES = list(0xe4ddd0, 0xd6cfc2, 0xc9c6be, 0xece8df, 0xd8c3ae, 0xe6e2d8, 0xd9ceba, 0xc4c8c2);
const HOME_SHEDS = Object.freeze({ walls: SHED_WALLS, roofs: SHED_ROOFS });
const TOWER = Object.freeze({ cage: 0.3, cageBays: 0.4, cooler: 0.5, balcony: 0.35, laundry: 0.15, hood: 0.15, shed: 0.15, awning: 0.4, juliet: 0, shutter: 0 });
const SHED = Object.freeze({ cage: 0, cageBays: 0, cooler: 0, balcony: 0, laundry: 0, hood: 0, shed: 0, awning: 0.3, juliet: 0, shutter: 0 });

const DORM_GREY = 0xe6e8e4;
const CAMPUS_SHED_GREY = 0xc5c7c4;
const DORM_LEDGE = Object.freeze({ storeys: list(1, 2, 3, 4), color: 0xb3b0a8, share: 0.05, out: 0.32 });
const dorm = (at, levels) => look({ at: list(...at), within: 9, levels, clad: "dorm", grille: false, wall: "brushed_concrete", tone: DORM_GREY, window: Object.freeze({ wide: 0.55, tall: 0.38 }), spandrels: DORM_LEDGE, detail: Object.freeze({ cooler: 0.25, cage: 0.45, cageBays: 0.5, hood: 0.2, balcony: 0, laundry: 0 }) });

const DORM_ZONE = list(list(-60, -150), list(0, -150), list(55, -150));

const oldDorm = (spec) => look({ shop: false, clutter: false, grille: false, wall: "white_stucco_02", roofBands: list(), detail: SHED, ...spec });
const OLD_DORMS = list(
  list(list(62.5, -291.0), 0x7a6650, 0.7, 0.55),
  list(list(54.6, -277.9), 0x4b3f35, 0.45, 0.45),
  list(list(42.1, -264.9), 0x8a7a66, 0.6, 0.42),
  list(list(81.7, -307.2), 0x6b5642, 0.5, 0.58),
);

const HUALIEN_SALMON = list(0xe6c2b6, 0xeac9bd, 0xe0b9ac);
const HUALIEN_CREAM = list(0xebe5d6, 0xe3ddce, 0xefece4);
const HUALIEN_HEPING_GREY = 0xd3d4d0;
const HUALIEN_NORTH_BEIGE = 0xe4d2a8;
const MEILUN_TALL_WEST = Object.freeze([
  Object.freeze({ at: list(-138.4, -128.5), levels: 6, wall: "rectangular_facade_tiles", tone: 0xeae8e2 }),
  Object.freeze({ at: list(-125.5, -145.7), levels: 5, wall: "white_stucco_02", tone: 0xd2d3d0 }),
  Object.freeze({ at: list(-102.1, -172.4), levels: 6, wall: "rectangular_facade_tiles", tone: 0xa05e4a }),
]);
const HUALIEN_ARTS_PARAPET = 0xc4473b;
const RIBBON_WINDOW = Object.freeze({ wide: 0.98, tall: 0.5 });
const HUALIEN_SCHOOL_DETAIL = Object.freeze({ cooler: 0.5, coolerSide: true, cage: 0, cageBays: 0, balcony: 0, hood: 0, shed: 0, laundry: 0 });
const HUALIEN_BARRED_DETAIL = Object.freeze({ ...HUALIEN_SCHOOL_DETAIL, hood: 1, cage: 0.45, cageBays: 0.5 });
const HUALIEN_HOODS = list(0xcfccc4, 0xc6c3bb);
const HUALIEN_SCHOOL = list("科學館", "綜合大樓", "藝能大樓", "圖資大樓", "花蓮高中圖書館", "信義樓", "和平樓", "忠孝樓", "仁愛樓", "花蓮高中學生宿舍", "花蓮高中舊宿舍", "花戀高中舊宿舍");

const MEILUN_LANE = Object.freeze({
  clad: true,
  walls: list("beige_wall_001", "white_stucco_02", "rectangular_facade_tiles", "white_stucco_02", "pebble_embedded_concrete", "tw_small_tile"),
  tones: list(0xe8e3d7, 0xdcd3c2, 0xcfcbc1, 0xf0ede6, 0xd6c0ab, 0xd5dad1, 0xc8c7c0, 0xe1d7c4),
  roofBands: list(),
  canopies: METAL_CANOPIES,
  sheds: Object.freeze({ walls: SHED_WALLS, roofs: SHED_ROOFS }),
  detail: TAIWAN_LANE,
});
const NORTH_DETAIL = Object.freeze({ ...TAIWAN_LANE, cage: 0.6, cageBays: 0.35, cooler: 0.3, hood: 0.4, balcony: 0.35 });
const [NORTH_TILE, NORTH_PLASTER, NORTH_STRIP] = ["tw_small_tile", "white_stucco_02", "rectangular_facade_tiles"];
const NORTH_BLOCKS = list(
  list(list(-4.7, -368), NORTH_PLASTER, 0xa7aaa8, 0.6),
  list(list(19.7, -368), NORTH_TILE, 0xc7a89e, 0.5),
  list(list(31.3, -368), NORTH_PLASTER, 0xc9bd9f, 0.62),
  list(list(42.6, -368), NORTH_STRIP, 0xbfc4c2, 0.55),
  list(list(71.6, -368), NORTH_TILE, 0xbca195, 0.55),
  list(list(85, -368), NORTH_PLASTER, 0xd0c9b8, 0.66),
  list(list(112.4, -368), NORTH_PLASTER, 0xc9bd9f, 0.6),
  list(list(126.7, -368), NORTH_TILE, 0xc7a89e, 0.52),
  list(list(213.7, -368), NORTH_PLASTER, 0xa7aaa8, 0.6),
  list(list(227.9, -368), NORTH_TILE, 0xc7a89e, 0.5),
  list(list(242.8, -368), NORTH_PLASTER, 0xc9bd9f, 0.62),
  list(list(256.7, -368), NORTH_STRIP, 0xbfc4c2, 0.58),
  list(list(269, -368), NORTH_PLASTER, 0xd0c9b8, 0.6),
  list(list(-6.1, -409), NORTH_STRIP, 0xa7aaa8, 0.6),
  list(list(31.3, -409), NORTH_TILE, 0xbca195, 0.5),
  list(list(64.8, -409), NORTH_PLASTER, 0xd0c9b8, 0.6),
  list(list(80.3, -409), NORTH_STRIP, 0xbfc4c2, 0.6),
  list(list(122.1, -409), NORTH_PLASTER, 0xa7aaa8, 0.6),
  list(list(147.7, -403), NORTH_TILE, 0xbca195, 0.5),
  list(list(163.3, -403), NORTH_PLASTER, 0xc9bd9f, 0.62),
  list(list(179.6, -403), NORTH_STRIP, 0xa7aaa8, 0.55),
  list(list(198.9, -409), NORTH_PLASTER, 0xd0c9b8, 0.6),
  list(list(219.2, -409), NORTH_TILE, 0xc7a89e, 0.5),
  list(list(147.9, -444), NORTH_STRIP, 0xb59f7e, 0.5),
  list(list(165.3, -444), NORTH_PLASTER, 0xa7aaa8, 0.6),
  list(list(182.7, -444), NORTH_TILE, 0xc7a89e, 0.5),
);
const MEILUN_NORTH_ROW = Object.freeze({ at: list(-75, -265), within: 65 });

const CAMPUS_HALL = Object.freeze({ shop: false, walls: list("white_stucco_02", "rectangular_facade_tiles", "white_stucco_02"), tones: list(0xe2e1dc, 0xd6d4cd, 0xe8e6df, 0xcfcac0), grille: false, detail: CAMPUS });

export const GENERAL_LOOKS = Object.freeze({
  fengchia: list(
    dorm([-71, -184], 3),
    dorm([-28, -185], 3),
    dorm([51, -185], 4),
    dorm([8, -185], 3),
    dorm([7, -129], 4),
    look({ names: list("共善樓"), shop: false, clutter: false, grille: false, levels: 4, wall: "brushed_concrete", tone: 0x6b7074, window: Object.freeze({ wide: 0.93, tall: 0.86 }), detail: Object.freeze({ cooler: 0, cage: 0, hood: 0, shed: 0 }) }),
    look({ uses: list("university"), upTo: 1, unnamed: true, shop: false, roof: "metal", wall: "white_stucco_02", tone: CAMPUS_SHED_GREY, grille: false, clutter: false, window: Object.freeze({ wide: 0.88, tall: 0.6 }), detail: SHED }),
    look({ ...CAMPUS_HALL, uses: list("university", "school", "library") }),
    ...DORM_ZONE.map((at) => look({ ...dorm(at), within: 40, clad: true, lowDetail: false })),
    look({ uses: list("shed"), clad: "tin", wall: "brushed_concrete", tones: list(0x9aa3a6, 0x8c969a, 0xa9ada9, 0x7f8b8f), grille: false, window: Object.freeze({ wide: 0.46, tall: 0.32 }), detail: SHED }),
    look({ uses: list("tower"), clad: true, walls: list("rectangular_facade_tiles", "brushed_concrete", "rectangular_facade_tiles", "white_stucco_02"), tones: list(0xd9d6cf, 0xc7c3ba, 0xb9b8b2, 0xe0d8c8, 0xcfc8bb), window: Object.freeze({ wide: 0.62, tall: 0.5 }), canopies: METAL_CANOPIES, sheds: HOME_SHEDS, detail: TOWER }),
    look({ at: list(-60, -250), within: 140, clad: true, walls: HOME_WALLS, tones: HOME_TONES, canopies: METAL_CANOPIES, sheds: HOME_SHEDS, detail: TAIWAN_LANE }),
    look({ uses: list("house", "terrace", "apartments"), clad: true, walls: HOME_WALLS, tones: HOME_TONES, canopies: METAL_CANOPIES, sheds: HOME_SHEDS, detail: TAIWAN_LANE }),
  ),
  meilun: list(
    ...OLD_TOWN,
    look({ at: list(200, -368), within: 6, levels: 7, wall: "rectangular_facade_tiles", tone: 0xe4c2b2, shop: false, grille: false, roofBands: list(), detail: Object.freeze({ ...TOWER, cooler: 0.25 }) }),
    ...NORTH_BLOCKS.map(([at, wall, tone, wide]) => look({ at: list(...at), within: 3, shop: false, wall, tone, window: Object.freeze({ wide, tall: 0.45 }), roofBands: list(), canopies: METAL_CANOPIES, sheds: HOME_SHEDS, detail: NORTH_DETAIL })),
    look({ uses: list("fringe"), shop: false, ...MEILUN_LANE }),
    ...OLD_DORMS.map(([at, tone, wide, tall]) => oldDorm({ at: list(...at), within: 4, tone, window: Object.freeze({ wide, tall }) })),
    oldDorm({ names: list("花蓮高中舊宿舍", "花戀高中舊宿舍", "郭子究音樂文化館"), tone: 0x5e4c3c, window: Object.freeze({ wide: 0.55, tall: 0.5 }) }),
    look({ name: TRACK_STREET_NAMES.darkGrey, shop: false, wall: "brushed_concrete", tone: 0x55595c, grille: false, window: Object.freeze({ wide: 0.92, tall: 0.62 }), roofBands: list(), detail: SHED }),
    look({ name: TRACK_STREET_NAMES.westBrick, shop: false, wall: "white_stucco_02", tone: 0xd9795a, grille: false, window: Object.freeze({ wide: 0.5, tall: 0.4 }), roofBands: list(), detail: SHED }),
    look({ name: TRACK_STREET_NAMES.westBrickTower, shop: false, wall: "white_stucco_02", tone: 0xe6e4df, grille: false, window: Object.freeze({ wide: 0.2, tall: 0.3 }), roofBands: list(), detail: SHED }),
    look({ name: TRACK_STREET_NAMES.tealGlass, shop: false, wall: "white_stucco_02", tone: 0x9fe6e4, bright: 1, lift: 1.6, grille: false, window: Object.freeze({ wide: 0.95, tall: 0.45 }), roofBands: list(), detail: SHED }),
    look({ name: TRACK_STREET_NAMES.coastWhite, shop: false, wall: "white_stucco_02", tone: 0xf1f1ee, grille: false, window: RIBBON_WINDOW, roofBands: list(), detail: SHED }),
    look({ name: TRACK_STREET_NAMES.renaiNorth, shop: false, wall: "white_stucco_02", tone: 0xedede8, grille: false, window: RIBBON_WINDOW, roofBands: list(), detail: HUALIEN_SCHOOL_DETAIL }),
    look({ name: "信義樓", shop: false, wall: "white_stucco_02", tone: HUALIEN_NORTH_BEIGE, grille: false, window: Object.freeze({ wide: 0.7, tall: 0.5 }), roofBands: list(), detail: HUALIEN_SCHOOL_DETAIL }),
    look({ name: "和平樓", shop: false, wall: "white_stucco_02", tone: HUALIEN_HEPING_GREY, grille: false, window: Object.freeze({ wide: 0.62, tall: 0.5 }), roofBands: list(), detail: HUALIEN_SCHOOL_DETAIL }),
    look({ at: list(-70.6, -161.3), within: 4, levels: 3, wall: "white_stucco_02", tone: 0xeeece6, grille: false, roofBands: list(), detail: HUALIEN_SCHOOL_DETAIL }),
    ...MEILUN_TALL_WEST.map(({ at, levels, wall, tone }) => look({ at, within: 5, levels, wall, tone, grille: false, roofBands: list(), detail: TOWER })),
    look({ at: list(-40, -155), within: 22, levels: 2, wall: "white_stucco_02", tone: 0xefede7, grille: false, roofBands: list(), detail: HUALIEN_SCHOOL_DETAIL }),
    look({ name: "藝能大樓", wall: "white_stucco_02", tones: HUALIEN_SALMON, grille: false, window: Object.freeze({ wide: 0.8, tall: 0.48 }), roofBands: list(Object.freeze({ color: HUALIEN_ARTS_PARAPET, height: 0.9 })), detail: HUALIEN_SCHOOL_DETAIL }),
    look({ name: "綜合大樓", wall: "tw_small_tile", tone: 0xe9c3bc, grille: false, window: Object.freeze({ wide: 0.8, tall: 0.5 }), roofBands: list(), detail: HUALIEN_SCHOOL_DETAIL }),
    look({ names: list("忠孝樓", "仁愛樓"), wall: "white_stucco_02", tones: HUALIEN_CREAM, canopies: HUALIEN_HOODS, window: Object.freeze({ wide: 0.8, tall: 0.48 }), roofBands: list(), detail: HUALIEN_BARRED_DETAIL }),
    look({ at: list(123.96, -341.54), within: 2.5, levels: 1, wall: "white_stucco_02", tone: 0xdedbd2, grille: false, detail: SHED }),
    look({ name: "花蓮高中學生宿舍", levels: 2, wall: "white_stucco_02", tone: 0xe9e6dd, grille: false, window: Object.freeze({ wide: 0.7, tall: 0.42 }), roofBands: list(Object.freeze({ color: 0xa04a40, height: 0.4 })), detail: Object.freeze({ ...HUALIEN_SCHOOL_DETAIL, cooler: 1, shed: 1 }) }),
    look({ names: HUALIEN_SCHOOL, wall: "white_stucco_02", tones: HUALIEN_CREAM, grille: false, window: Object.freeze({ wide: 0.8, tall: 0.48 }), roofBands: list(), detail: HUALIEN_SCHOOL_DETAIL }),
    look({ at: list(-150, -120), within: 150, ...MEILUN_LANE }),
    look({ at: MEILUN_NORTH_ROW.at, within: MEILUN_NORTH_ROW.within, ...MEILUN_LANE }),
    look({
      at: list(-170, 110),
      within: 90,
      clad: true,
      walls: list("rectangular_facade_tiles", "beige_wall_001", "white_stucco_02"),
      tones: list(0x8a5c48, 0xe3ddcf, 0xcdc4b0, 0xb9b3a6, 0xeeeae0, 0x9b7460),
      roofBands: list(),
      canopies: METAL_CANOPIES,
      sheds: Object.freeze({ walls: SHED_WALLS, roofs: SHED_ROOFS }),
      detail: TAIWAN_LANE,
    }),
  ),
});
