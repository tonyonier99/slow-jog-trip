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

// 見 docs/技術規範.md 第 9 節第 60、74 條；第 156 條「體育館屋頂」：B74 從操場看屋頂環中間高兩端低，拱改沿長邊起拱（across），高差 6.5（推測）。
export const GYM_VAULT = Object.freeze({ across: true, rise: 6.5, eave: 7, segments: 40, skylight: Object.freeze({ width: 1.4, share: 0.85, lift: 0.08, every: 9 }), end: "skinCurtain", endBars: Object.freeze({ from: 4.6, every: 3.6, thick: 0.9, out: 1.4, material: "skinStained" }), arch: Object.freeze({ tube: 0.35, sides: 6, material: "roofWhite" }), ribs: Object.freeze({ every: 2.2, size: Object.freeze([0.28, 0.5]), drop: 0.3, material: "roofWhite" }) });

// 見 docs/技術規範.md 第 9 節第 159 條「體育館北面圓柱」：G4 北面玻璃牆前一排大圓柱（直徑約為柱距的兩成，推測 1.5 公尺、柱距 8.5）；side −1 是朝西安街那一面。
export const GYM_FRONT_COLUMNS = Object.freeze({ side: -1, radius: 0.75, every: 8.5, margin: 3, inset: 0.3, sides: 16, material: "columnGrey" });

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
  // 欄杆高度見 docs/技術規範.md 第 9 節第 149 條「欄杆高度」。
  rail: Object.freeze({ height: 1.1, thick: 0.06, back: 0.12, material: "gridRail" }),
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
  lane: 2.4,
  gap: 0.12,
  tread: 0.28,
  risers: 13,
  landing: 1.6,
  storeys: Object.freeze([0, 1]),
  waist: 0.2,
  stringer: Object.freeze([0.16, 0.42]),
  // 欄杆高度見 docs/技術規範.md 第 9 節第 149 條「欄杆高度」。
  rail: Object.freeze({ height: 0.9, cap: 0.05, post: 0.05, postEvery: 1.6, material: "gridRail", capMaterial: "roofWhite" }),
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

export const GYM_GREENS = Object.freeze({ scale: 0.6, lift: 0.3, drumSides: 20, shadow: false });

// 見 docs/技術規範.md 第 9 節第 76、77 條；高度、下垂長度、一叢的寬度與深淺是推測值（照片 r03、r04 目測）。
export const GYM_TERRACE_GREEN = Object.freeze({
  color: 0x5f8a3a,
  shadow: false,
  normal: Object.freeze([0, 1, 0]),
  hedge: Object.freeze({ height: 0.55, depth: 0.55, sink: 0.05 }),
  curtain: Object.freeze({ hang: 1.7, out: 0.05 }),
  clumps: Object.freeze({ width: Object.freeze([0.6, 2.2]), gap: Object.freeze([0.6, 1.3]), gapShare: 0.22, hang: Object.freeze([0.4, 2.6]), push: Object.freeze([0.02, 0.2]), taper: 0.3, rows: 3, droop: 0.25, ragged: 0.35, layer: Object.freeze({ shift: 0.35, size: 0.75, out: 0.12, salt: 5 }), tones: Object.freeze([1.25, 1.1, 1.0, 0.92, 1.18, 0.96]), fade: 0.12 }),
});

// 見 docs/技術規範.md 第 9 節第 74 條。
export const GYM_SKIN = Object.freeze({
  upper: "skinCurtain",
  inset: 1.4,
  minGap: 2,
  band: Object.freeze({ slab: 0.8, planter: 0.45, out: 0.7, material: "skinStained" }),
  // 欄杆高度見 docs/技術規範.md 第 9 節第 149 條「欄杆高度」。
  rail: Object.freeze({ height: 1.1, back: 0.15, material: "gridRail", capMaterial: "roofWhite", cap: 0.05 }),
  louver: Object.freeze({ at: 0.62, thick: 0.14, out: 1.1, material: "concrete" }),
  greens: Object.freeze({ share: 0.9, levels: 2, sides: Object.freeze([1, -1]) }),
  stained: Object.freeze({
    parapet: 1.3,
    crown: Object.freeze({ height: 1.6, out: 0.6 }),
  }),
});


// 規則見 docs/技術規範.md 第 9 節第 29、30、32 條。
export const RENYAN = Object.freeze({
  floor: 3.6,
  floors: 12,
  base: 2,
  // 見 docs/技術規範.md 第 9 節第 175 條「人言立面分段」：B73 端塔約佔一成、紅磚翼約兩成（原本 0.15／0.14）。
  zones: Object.freeze({ end: 0.11, red: 0.18, glass: 0.16 }),
  glassStoreys: Object.freeze([2, 8]),
  proud: 0.2,
  window: Object.freeze({ pitch: 1.62, width: 1.0, height: 1.5, sill: 1.05, edge: 0.35 }),
  endWindows: Object.freeze({ pairs: 2, width: 0.7, height: 0.85, gap: 0.22, sill: 1.35 }),
  endCorner: 1.3,
  // 見 docs/技術規範.md 第 9 節第 121 條「人言側牆」：側牆底下兩層（base）中段原本整片無窗，補一排落地窗；角落成對小窗從一樓開始。
  endFace: Object.freeze({ brickShare: 0.42, strip: 0.9, stripProud: 0.14, stripInset: 0.4, pairsFrom: 0, low: Object.freeze({ columns: 3, width: 1.8, height: 2.3, sill: 0.6 }) }),
  curtain: Object.freeze({ every: 1.7, mullion: 0.36, proud: 0.42, frame: 0.55 }),
  centre: Object.freeze({
    fins: 6,
    fin: 0.42,
    proud: 0.45,
    rise: 9,
    gable: 3,
    crownShare: 0.16,
    oculus: Object.freeze({ radius: 0.55, ring: 0.14, lift: 1.25, rim: "skinCream", face: "archDark", sides: 28 }),
    loggia: Object.freeze({ height: 2.5, openings: 3, pier: 0.7, proud: 0.32, rail: 1.1, railThick: 0.08, material: "archDark", railMaterial: "roofWhite" }),
    slots: Object.freeze({ height: 3, openings: 4, pier: 0.9, proud: 0.32, rail: 0, railThick: 0, gap: 0.4, material: "archDark", railMaterial: "roofWhite" }),
  }),
  jambs: Object.freeze({ width: 0.2, proud: 0.06, over: 0.15, material: "skinCream" }),
  // 見 docs/技術規範.md 第 9 節第 156 條「人言南面」：B73 中段是米白直條夾窄窗（直條約占六成），原本 8 道 1.0 公尺直條、玻璃占三分之二，遠看是一片藍玻璃。
  south: Object.freeze({
    out: 1.0,
    // 見 docs/技術規範.md 第 9 節第 175 條「人言南面中段」：B73 米白中段頂在第 10 層、直條到第 8 層、上面兩層是素面加一道橫線；中段上方露出後面的紅磚。
    stripTop: 8,
    bayTop: 10,
    cornice: Object.freeze({ height: 0.35, out: 0.15, lines: Object.freeze([0, 1]) }),
    strips: 12,
    mullion: 1.25,
    mullionProud: 0.18,
    band: 0.22,
    grid: Object.freeze({ columns: 0, width: 2.1, height: 2.1, sill: 0.8 }),
    entrance: Object.freeze({ share: 0.3, from: 1, to: 4, out: 2.2, frame: 0.6 }),
    towerPanes: Object.freeze({ columns: 2, width: 1.5, height: 2.0, sill: 0.9 }),
    // 見 docs/技術規範.md 第 9 節第 175 條「人言端塔」：B73 端塔直條玻璃比牆深（material 沒設照舊用 curtain）。
    endStrips: Object.freeze({ count: 3, width: 0.55, from: 2, inset: 0.3, material: "skinPane" }),
  }),
  endRoof: Object.freeze({ rise: 3.0, eave: 0.45, material: "frameRed" }),
  // 見 docs/技術規範.md 第 9 節第 175 條「人言端塔」：B73 端塔頂比紅磚翼低約一層（沒設照舊同高）。
  endDrop: 1,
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
