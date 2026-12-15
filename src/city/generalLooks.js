// 規則見 docs/技術規範.md 第 9 節第 33 條（兩個操場周邊的一般建築逐棟對照街景）。
const look = (spec) => Object.freeze(spec);
const list = (...items) => Object.freeze(items);

const METAL_CANOPIES = list(0x9ea3a5, 0x7d8f86, 0x5f7489, 0xd4d3cc, 0x8a6a52, 0xb8bcb8);
const SHED_WALLS = list(0xd2d2cb, 0xa9b4b0, 0x8e9a9c, 0xc8c2b2);
const SHED_ROOFS = list(0x4d6f8c, 0x5d7f6a, 0x9a9e9f, 0x8a5a44, 0xc6c8c4);

const CAMPUS = Object.freeze({ cooler: 0.35, cage: 0, cageBays: 0, balcony: 0, hood: 0, shed: 0, laundry: 0, awning: 0 });
const TAIWAN_LANE = Object.freeze({ cage: 0.75, cageBays: 0.7, cooler: 0.55, balcony: 0.2, laundry: 0.3, hood: 0.45, shed: 0.45, awning: 0.85, juliet: 0, shutter: 0 });

const FENGCHIA_ROSE = 0xe2c0ba;
const FENGCHIA_ROSE_TRIM = 0xe7e4dd;
const DORM_GREY = 0xbfc4c6;
const DORM_LEDGE = Object.freeze({ storeys: list(1, 2, 3, 4), color: 0xb3b0a8, share: 0.05, out: 0.32 });
const dorm = (at, levels) => look({ at: list(...at), within: 9, levels, grille: false, wall: "brushed_concrete", tone: DORM_GREY, window: Object.freeze({ wide: 0.55, tall: 0.38 }), spandrels: DORM_LEDGE, detail: Object.freeze({ cooler: 0.25, cage: 0.45, cageBays: 0.5, hood: 0.2, balcony: 0, laundry: 0 }) });

const HUALIEN_SALMON = list(0xe6c2b6, 0xeac9bd, 0xe0b9ac);
const HUALIEN_ARTS_PARAPET = 0xc4473b;
const HUALIEN_SCHOOL_DETAIL = Object.freeze({ cooler: 0.5, cage: 0, cageBays: 0, balcony: 0, hood: 0, shed: 0, laundry: 0 });
const HUALIEN_SCHOOL = list("科學館", "綜合大樓", "藝能大樓", "圖資大樓", "花蓮高中圖書館", "信義樓", "和平樓", "忠孝樓", "仁愛樓", "花蓮高中學生宿舍", "花蓮高中舊宿舍", "花戀高中舊宿舍");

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
    look({ name: "育樂館", levels: 2, wall: "white_stucco_02", tone: 0xc9c8c2, grille: false, window: Object.freeze({ wide: 0.8, tall: 0.45 }), detail: CAMPUS }),
    look({ names: list("共善樓"), grille: false, levels: 4, wall: "brushed_concrete", tone: 0x6b7074, window: Object.freeze({ wide: 0.93, tall: 0.86 }), detail: Object.freeze({ cooler: 0, cage: 0, hood: 0, shed: 0 }) }),
    look({ uses: list("university", "school", "library"), walls: list("white_stucco_02", "rectangular_facade_tiles", "white_stucco_02"), tones: list(0xe2e1dc, 0xd6d4cd, 0xe8e6df, 0xcfcac0), grille: false, detail: CAMPUS }),
    look({
      at: list(-60, -250),
      within: 140,
      walls: list("beige_wall_001", "white_stucco_02", "rectangular_facade_tiles", "brushed_concrete", "white_stucco_02"),
      tones: list(0xe4ddd0, 0xd6cfc2, 0xc9c6be, 0xece8df, 0xd8c3ae, 0xe6e2d8, 0xd9ceba, 0xc4c8c2),
      canopies: METAL_CANOPIES,
      sheds: Object.freeze({ walls: SHED_WALLS, roofs: SHED_ROOFS }),
      detail: TAIWAN_LANE,
    }),
  ),
  meilun: list(
    look({ name: "藝能大樓", wall: "white_stucco_02", tones: HUALIEN_SALMON, grille: false, window: Object.freeze({ wide: 0.8, tall: 0.48 }), roofBands: list(Object.freeze({ color: HUALIEN_ARTS_PARAPET, height: 0.9 })), detail: HUALIEN_SCHOOL_DETAIL }),
    look({ names: HUALIEN_SCHOOL, wall: "white_stucco_02", tones: HUALIEN_SALMON, grille: false, window: Object.freeze({ wide: 0.8, tall: 0.48 }), roofBands: list(), detail: HUALIEN_SCHOOL_DETAIL }),
    look({
      at: list(-150, -120),
      within: 150,
      walls: list("beige_wall_001", "white_stucco_02", "rectangular_facade_tiles", "white_stucco_02", "pebble_embedded_concrete"),
      tones: list(0xe8e3d7, 0xdcd3c2, 0xcfcbc1, 0xf0ede6, 0xd6c0ab, 0xd5dad1, 0xc8c7c0, 0xe1d7c4),
      roofBands: list(),
      canopies: METAL_CANOPIES,
      sheds: Object.freeze({ walls: SHED_WALLS, roofs: SHED_ROOFS }),
      detail: TAIWAN_LANE,
    }),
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
