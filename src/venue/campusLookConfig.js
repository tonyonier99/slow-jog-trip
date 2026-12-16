import { QUALITY } from "../quality.js";

// 出處：docs/技術規範.md 第 9 節第 2a 條（逢甲地標照實景照片）。
export const CLIMB_TOWER = Object.freeze({
  height: 15,
  deck: Object.freeze({ thick: 0.35, out: 0.7 }),
  rail: 1.0,
  posts: Object.freeze({ radius: 0.14, height: 2.5 }),
  roof: Object.freeze({ overhang: 1.5, eave: 0.28, rise: 2, tip: 0.25 }),
  finial: Object.freeze([0.1, 0.9]),
  plinth: Object.freeze({ height: 1.1, out: 0.5 }),
  sides: 8,
  wall: "wallWhite",
  holds: Object.freeze({ faces: Object.freeze([0, Math.PI / 2, Math.PI, -Math.PI / 2]), count: 110, from: 0.4, to: 12.5, margin: 0.6, proud: 0.12, size: Object.freeze([0.12, 0.3]), tall: 0.8, materials: Object.freeze(["frameRed", "blueStep", "cone", "hurdleBlack"]) }),
});

// 西端山牆照北門照片：玻璃外一層一道灰色混凝土深陽台（第 9 節第 60 條）。
export const GYM_VAULT = Object.freeze({ rise: 5.5, eave: 4.2, segments: 28, skylight: Object.freeze({ width: 1.4, share: 0.85, lift: 0.08, every: 9 }), end: "skinCurtain", endBars: Object.freeze({ from: 4.6, every: 3.6, thick: 0.9, out: 1.4, material: "skinStained" }), arch: Object.freeze({ tube: 0.35, sides: 6, material: "roofWhite" }) });

export const GYM_DRUM = Object.freeze({
  fine: QUALITY.id === "high",
  at: Object.freeze([-11, -60.5]),
  radius: 11,
  height: 17,
  ground: 4.6,
  floor: 4.1,
  recess: 1.6,
  sides: QUALITY.id === "high" ? 40 : 16,
  slab: Object.freeze({ thick: 0.38, out: 1.5, material: "roofWhite" }),
  band: Object.freeze({ height: 1.0, out: 0.12, material: "skinStained" }),
  rail: Object.freeze({ height: 1.05, thick: 0.06, back: 0.12, material: "gridRail" }),
  planter: Object.freeze({ height: 0.45, width: 0.5, material: "concrete" }),
  columns: Object.freeze({ count: QUALITY.id === "high" ? 9 : 6, sides: QUALITY.id === "high" ? 12 : 8, radius: 0.42, material: "concrete" }),
  crown: Object.freeze({ height: 1.3, out: 0.4 }),
  link: Object.freeze({ height: 12, crown: 1.2 }),
});

// 出處：docs/技術規範.md 第 9 節第 32 條（體育館戶外樓梯與植栽平台，照 Commons 照片）。
export const GYM_STAIR = Object.freeze({
  clear: 1.2,
  end: 0.4,
  off: 0.25,
  lane: 1.5,
  gap: 0.12,
  tread: 0.28,
  risers: 13,
  landing: 1.6,
  waist: 0.2,
  stringer: Object.freeze([0.16, 0.42]),
  rail: Object.freeze({ height: 1.05, cap: 0.05, post: 0.05, postEvery: 1.6, material: "gridRail", capMaterial: "roofWhite" }),
  material: "concrete",
});

export const GYM_DECK = Object.freeze({
  levels: Object.freeze([0, 1]),
  out: 1.9,
  into: 1.1,
  slab: 0.3,
  planter: Object.freeze({ height: 0.55, width: 0.55 }),
  rail: 0.6,
  slabMaterial: "skinStained",
  planterMaterial: "concrete",
});

export const GYM_GREENS = Object.freeze({ scale: 0.6, lift: 0.3, drumSides: 20, terraceShare: 0.6, shadow: false });

export const GYM_SKIN = Object.freeze({
  upper: "skinCurtain",
  inset: 0.35,
  fins: Object.freeze({ every: 1.4, thick: 0.16, out: 0.75, from: 1.2 }),
  stained: Object.freeze({
    parapet: 1.3,
    terrace: Object.freeze({ at: 0.32, share: 0.9, height: 1.15, out: 0.9, rail: 0.08 }),
    crown: Object.freeze({ height: 1.6, out: 0.6 }),
  }),
});


// 規則見 docs/技術規範.md 第 9 節第 29、30、32 條。
export const RENYAN = Object.freeze({
  floor: 3.6,
  floors: 12,
  base: 2,
  zones: Object.freeze({ end: 0.15, red: 0.14, glass: 0.16 }),
  glassStoreys: Object.freeze([2, 8]),
  proud: 0.2,
  window: Object.freeze({ pitch: 1.62, width: 1.0, height: 1.5, sill: 1.05, edge: 0.35 }),
  endWindows: Object.freeze({ pairs: 2, width: 0.7, height: 0.85, gap: 0.22, sill: 1.35 }),
  endCorner: 1.3,
  curtain: Object.freeze({ every: 1.7, mullion: 0.36, proud: 0.42, frame: 0.55 }),
  centre: Object.freeze({
    fins: 6,
    fin: 0.42,
    proud: 0.45,
    rise: 7.2,
    gable: 4.4,
    oculus: Object.freeze({ radius: 0.65, ring: 0.16, lift: 1.6, rim: "skinCream", face: "archDark", sides: 28 }),
    loggia: Object.freeze({ height: 2.5, openings: 3, pier: 0.7, proud: 0.32, rail: 1.05, railThick: 0.08, material: "archDark", railMaterial: "roofWhite" }),
    slots: Object.freeze({ height: 3, openings: 4, pier: 0.9, proud: 0.32, rail: 0, railThick: 0, gap: 0.4, material: "archDark", railMaterial: "roofWhite" }),
  }),
  jambs: Object.freeze({ width: 0.2, proud: 0.06, over: 0.15, material: "skinCream" }),
  south: Object.freeze({
    out: 1.0,
    stripTop: 10,
    strips: 8,
    mullion: 1.0,
    mullionProud: 0.18,
    band: 0.22,
    grid: Object.freeze({ columns: 6, width: 2.1, height: 2.1, sill: 0.8 }),
    entrance: Object.freeze({ share: 0.3, from: 1, to: 4, out: 2.2, frame: 0.6 }),
    towerPanes: Object.freeze({ columns: 2, width: 1.5, height: 2.0, sill: 0.9 }),
    endStrips: Object.freeze({ count: 3, width: 0.55, from: 2, inset: 0.3 }),
  }),
  endRoof: Object.freeze({ rise: 3.0, eave: 0.45, material: "frameRed" }),
  endCornice: Object.freeze({ storey: 10, height: 0.45, out: 0.18, material: "skinPodium" }),
  podium: Object.freeze({ bay: 3.5, glass: 2.6, band: 0.5, bandMaterial: "roofWhite", from: 0.4 }),
  coping: Object.freeze({ height: 0.55, out: 0.25 }),
  tanks: Object.freeze({ radius: 1.05, height: 2.3, count: 4, spacing: 2.6, at: -0.3, deep: 0.15, plinth: 0.35, material: "steel", sides: 16 }),
  stairHouse: Object.freeze({ size: Object.freeze([6, 3.2, 5]), at: 0.32 }),
  trim: Object.freeze({
    seed: Object.freeze([31, 17, 997]),
    uvShrink: 0.999,
    glassGap: 0.08,
    curtainGap: 0.2,
    mullionShare: 0.6,
    endOut: 0.05,
    paneProud: 0.12,
    corner: 0.1,
    roofTop: Object.freeze([0.3, 0.45]),
    centreOut: 0.15,
    lip: 0.1,
    cap: 0.6,
    capOver: 0.4,
    ridge: 0.3,
    oculusRing: 0.06,
    oculusFace: 0.1,
    loggiaGap: 0.03,
    podiumSkin: 0.02,
    podiumHead: 0.3,
    podiumGlass: 0.1,
    bandOut: 0.16,
    plinthWide: 2.4,
    coreInset: 0.2,
  }),
});
