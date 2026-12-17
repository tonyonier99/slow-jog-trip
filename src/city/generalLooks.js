// 規則見 docs/技術規範.md 第 9 節第 33、43、45、54 條（兩個操場周邊的一般建築逐棟對照街景）。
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

const FENGCHIA_ROSE = 0xe2c0ba;
const FENGCHIA_ROSE_TRIM = 0xe7e4dd;
const DORM_GREY = 0xe6e8e4;
const CAMPUS_SHED_GREY = 0xc5c7c4;
const DORM_LEDGE = Object.freeze({ storeys: list(1, 2, 3, 4), color: 0xb3b0a8, share: 0.05, out: 0.32 });
const dorm = (at, levels) => look({ at: list(...at), within: 9, levels, grille: false, wall: "brushed_concrete", tone: DORM_GREY, window: Object.freeze({ wide: 0.55, tall: 0.38 }), spandrels: DORM_LEDGE, detail: Object.freeze({ cooler: 0.25, cage: 0.45, cageBays: 0.5, hood: 0.2, balcony: 0, laundry: 0 }) });

const DORM_ZONE = list(list(-60, -150), list(0, -150), list(55, -150));

const HUALIEN_SALMON = list(0xe6c2b6, 0xeac9bd, 0xe0b9ac);
const HUALIEN_NORTH_BEIGE = 0xf4ecd6;
const MEILUN_TALL_WEST = Object.freeze([
  Object.freeze({ at: list(-138.4, -128.5), levels: 6, wall: "rectangular_facade_tiles", tone: 0xeae8e2 }),
  Object.freeze({ at: list(-125.5, -145.7), levels: 5, wall: "white_stucco_02", tone: 0xd2d3d0 }),
  Object.freeze({ at: list(-102.1, -172.4), levels: 6, wall: "rectangular_facade_tiles", tone: 0xa05e4a }),
]);
const HUALIEN_ARTS_PARAPET = 0xc4473b;
const HUALIEN_SCHOOL_DETAIL = Object.freeze({ cooler: 0.5, cage: 0, cageBays: 0, balcony: 0, hood: 0, shed: 0, laundry: 0 });
const HUALIEN_LIBRARY = Object.freeze({
  wall: 0xc9cbc8,
  brim: Object.freeze({ out: 1.1, thick: 0.3, drop: 0, color: 0xb4b6b5, back: 0.2 }),
  tower: Object.freeze({ near: list(122.3, -265.5), width: 7, low: 0, high: 11.6, out: 1.5, color: 0x8e5847, flutes: Object.freeze({ every: 0.45, width: 0.06, proud: 0.03, color: 0x76473a }) }),
  detail: Object.freeze({ cooler: 0, cage: 0, cageBays: 0, balcony: 0, hood: 0, shed: 0, laundry: 0 }),
});
const HUALIEN_SCIENCE = Object.freeze({
  bay: 0xc98f6e,
  pier: 0xe2d3b4,
  piers: Object.freeze({ every: 4.6, width: 1.2, out: 0.35, above: 0, color: 0xe2d3b4, arches: Object.freeze({ steps: 7, lowSteps: 3, drop: 1.1, depth: 0.85 }) }),
});
const HUALIEN_SCHOOL = list("科學館", "綜合大樓", "藝能大樓", "圖資大樓", "花蓮高中圖書館", "信義樓", "和平樓", "忠孝樓", "仁愛樓", "花蓮高中學生宿舍", "花蓮高中舊宿舍", "花戀高中舊宿舍");

const MEILUN_LANE = Object.freeze({
  walls: list("beige_wall_001", "white_stucco_02", "rectangular_facade_tiles", "white_stucco_02", "pebble_embedded_concrete", "tw_small_tile"),
  tones: list(0xe8e3d7, 0xdcd3c2, 0xcfcbc1, 0xf0ede6, 0xd6c0ab, 0xd5dad1, 0xc8c7c0, 0xe1d7c4),
  roofBands: list(),
  canopies: METAL_CANOPIES,
  sheds: Object.freeze({ walls: SHED_WALLS, roofs: SHED_ROOFS }),
  detail: TAIWAN_LANE,
});
const MEILUN_NORTH_ROW = Object.freeze({ at: list(-75, -265), within: 65 });

export const GENERAL_LOOKS = Object.freeze({
  fengchia: list(
    look({
      name: "逢甲智慧創新港",
      levels: 3,
      wall: "white_stucco_02",
      tone: FENGCHIA_ROSE,
      window: Object.freeze({ wide: 0.72, tall: 0.5 }),
      pilasters: Object.freeze({ every: 7.6, width: 0.75, out: 0.14, above: 0, color: FENGCHIA_ROSE_TRIM }),
      grille: false,
      detail: Object.freeze({ cooler: 0.6, cage: 0, balcony: 0, hood: 0.12, laundry: 0 }),
    }),
    dorm([-71, -184], 3),
    dorm([-28, -185], 3),
    dorm([51, -185], 4),
    dorm([8, -185], 3),
    dorm([7, -129], 4),
    look({ name: "育樂館", shop: false, levels: 2, wall: "white_stucco_02", tone: 0xc9c8c2, grille: false, window: Object.freeze({ wide: 0.8, tall: 0.45 }), detail: CAMPUS }),
    look({ names: list("共善樓"), shop: false, clutter: false, grille: false, levels: 4, wall: "brushed_concrete", tone: 0x6b7074, window: Object.freeze({ wide: 0.93, tall: 0.86 }), detail: Object.freeze({ cooler: 0, cage: 0, hood: 0, shed: 0 }) }),
    look({ uses: list("university"), upTo: 1, unnamed: true, shop: false, roof: "metal", wall: "brushed_concrete", tone: CAMPUS_SHED_GREY, grille: false, clutter: false, window: Object.freeze({ wide: 0.88, tall: 0.6 }), detail: SHED }),
    look({ uses: list("university", "school", "library"), shop: false, walls: list("white_stucco_02", "rectangular_facade_tiles", "white_stucco_02"), tones: list(0xe2e1dc, 0xd6d4cd, 0xe8e6df, 0xcfcac0), grille: false, detail: CAMPUS }),
    ...DORM_ZONE.map((at) => look({ ...dorm(at), within: 40, lowDetail: false })),
    look({ uses: list("shed"), wall: "brushed_concrete", tones: list(0x9aa3a6, 0x8c969a, 0xa9ada9, 0x7f8b8f), grille: false, window: Object.freeze({ wide: 0.3, tall: 0.2 }), detail: SHED }),
    look({ uses: list("tower"), walls: list("rectangular_facade_tiles", "brushed_concrete", "rectangular_facade_tiles", "white_stucco_02"), tones: list(0xd9d6cf, 0xc7c3ba, 0xb9b8b2, 0xe0d8c8, 0xcfc8bb), window: Object.freeze({ wide: 0.62, tall: 0.5 }), canopies: METAL_CANOPIES, sheds: HOME_SHEDS, detail: TOWER }),
    look({ at: list(-60, -250), within: 140, walls: HOME_WALLS, tones: HOME_TONES, canopies: METAL_CANOPIES, sheds: HOME_SHEDS, detail: TAIWAN_LANE }),
    look({ uses: list("house", "terrace", "apartments"), walls: HOME_WALLS, tones: HOME_TONES, canopies: METAL_CANOPIES, sheds: HOME_SHEDS, detail: TAIWAN_LANE }),
  ),
  meilun: list(
    look({ name: "圖資大樓", shop: false, levels: 3, roof: "metal", wall: "white_stucco_02", tone: HUALIEN_LIBRARY.wall, grille: false, window: Object.freeze({ wide: 0.6, tall: 0.55 }), roofBands: list(), detail: HUALIEN_LIBRARY.detail, brim: HUALIEN_LIBRARY.brim, blocks: list(HUALIEN_LIBRARY.tower) }),
    look({ name: "和平樓", shop: false, levels: 5, wall: "white_stucco_02", tone: HUALIEN_NORTH_BEIGE, grille: false, window: Object.freeze({ wide: 0.7, tall: 0.5 }), roofBands: list(), detail: HUALIEN_SCHOOL_DETAIL }),
    look({ name: "科學館", shop: false, levels: 3, wall: "white_stucco_02", tone: HUALIEN_SCIENCE.bay, grille: false, window: Object.freeze({ wide: 0.36, tall: 0.42 }), pilasters: HUALIEN_SCIENCE.piers, roofBands: list(Object.freeze({ color: HUALIEN_SCIENCE.pier, height: 1.3 })), detail: HUALIEN_LIBRARY.detail }),
    look({ at: list(-70.6, -161.3), within: 4, levels: 3, wall: "white_stucco_02", tone: 0xeeece6, grille: false, roofBands: list(), detail: HUALIEN_SCHOOL_DETAIL }),
    ...MEILUN_TALL_WEST.map(({ at, levels, wall, tone }) => look({ at, within: 5, levels, wall, tone, grille: false, roofBands: list(), detail: TOWER })),
    look({ at: list(-40, -155), within: 22, levels: 2, wall: "white_stucco_02", tone: 0xefede7, grille: false, roofBands: list(), detail: HUALIEN_SCHOOL_DETAIL }),
    look({ name: "藝能大樓", wall: "white_stucco_02", tones: HUALIEN_SALMON, grille: false, window: Object.freeze({ wide: 0.8, tall: 0.48 }), roofBands: list(Object.freeze({ color: HUALIEN_ARTS_PARAPET, height: 0.9 })), detail: HUALIEN_SCHOOL_DETAIL }),
    look({ names: HUALIEN_SCHOOL, wall: "white_stucco_02", tones: HUALIEN_SALMON, grille: false, window: Object.freeze({ wide: 0.8, tall: 0.48 }), roofBands: list(), detail: HUALIEN_SCHOOL_DETAIL }),
    look({ at: list(-150, -120), within: 150, ...MEILUN_LANE }),
    look({ at: MEILUN_NORTH_ROW.at, within: MEILUN_NORTH_ROW.within, ...MEILUN_LANE }),
    look({
      at: list(-170, 110),
      within: 90,
      walls: list("rectangular_facade_tiles", "beige_wall_001", "white_stucco_02"),
      tones: list(0x8a5c48, 0xe3ddcf, 0xcdc4b0, 0xb9b3a6, 0xeeeae0, 0x9b7460),
      roofBands: list(),
      canopies: METAL_CANOPIES,
      sheds: Object.freeze({ walls: SHED_WALLS, roofs: SHED_ROOFS }),
      detail: TAIWAN_LANE,
    }),
  ),
});
