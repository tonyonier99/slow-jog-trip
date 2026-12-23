// 規則見 docs/技術規範.md 第 4 節第 12、13 條。
import { QUALITY } from "../quality.js";

export const FACADE_LOOK = Object.freeze({
  rooms: QUALITY.id === "high",
  // 窗裡的實拍房間（圖集由 tools/build_room_atlas.py 產生）。見 docs/技術規範.md 第 9 節第 207 條。
  // picks 是店面會用到的格子：有壁爐、紡車、草原落地窗的三間不像台灣店面，不用。
  // 圖集版面要跟 tools/room_atlas.json 一致：從上往下先住家教室、再店面；band 是佔整張高度的範圍。
  photo: Object.freeze({
    url: "assets/rooms/rooms.webp",
    homes: Object.freeze({ count: 12, columns: 4, lines: 3, band: Object.freeze([1, 2560 / 3520]), pixels: 512 }),
    shops: Object.freeze({ count: 8, picks: Object.freeze([1, 2, 3, 5, 7]), columns: 2, lines: 4, band: Object.freeze([2560 / 3520, 0]), pixels: 1024 }),
    pitch: Object.freeze([-80, 70]),
    eye: 1.45,
    centre: 0.06,
    day: 0.3,
    night: 1.25,
    glassTone: 0.35,
    blurriest: 5,
    // 地板與天花板：全景圖裡的桌腳攤在平面上會變成碎片，改用糊掉的底色加拋光地磚的倒影與磚縫。
    ground: Object.freeze({ lod: 5, edge: 0.35, ceiling: 3, mirror: 0.3, mirrorLod: 2.5, tile: 0.6, joint: 0.006, jointShade: 0.72 }),
    front: Object.freeze({ depth: 5, day: Object.freeze([0.22, 0.75]), night: Object.freeze([0.03, 1.5]), tone: 0.03, rough: 0.05 }),
    // 場地建物的玻璃（roomGlass.js）：窗簾隔著有色玻璃看，只透一部分；反射也留住玻璃本身的顏色。
    venue: Object.freeze({ blind: 0.3, mirror: 0.55 }),
    campus: Object.freeze({ level: 0.9, wide: 4.2, depth: 6, see: 0.9, mirror: 0.85, blind: 0.4, drop: Object.freeze([0.15, 0.85]), blindTone: 0xb9b6ab, awake: 0.45 }),
  }),
  room: Object.freeze({
    depth: 4.2,
    spill: 0.9,
    ceiling: 2.75,
    dayLight: 0.07,
    nightLight: 1.5,
    backFade: 0.45,
    sideShade: 0.72,
    floorShade: 0.55,
    ceilingTone: 0.85,
    furnitureTone: 0x3a342d,
    furnitureHeight: Object.freeze([0.75, 1.9]),
    furnitureHalfWidth: Object.freeze([0.35, 1.3]),
    tubeEvery: 1.6,
    tubeHalf: 0.05,
    tubeGlow: 3,
    walls: Object.freeze([0xe8e4da, 0xd9d4c6, 0xcfd5d6, 0xe9dcc4, 0xc7c2b6, 0xf0eee8]),
    floors: Object.freeze([0x8d8478, 0x6e5a45, 0xa7a39a, 0x5c5f61]),
  }),
  glass: Object.freeze({
    clear: Object.freeze([0x3c4246, 0x3a4040, 0x40454a]),
    coated: Object.freeze([0x6f8a94, 0x7d8a80, 0x8a9098]),
    coatedShare: 0.3,
    coatedRoom: 0.35,
    roughness: Object.freeze([0.02, 0.14]),
    tilt: 0.04,
    frameRoughness: 0.45,
  }),
  recess: Object.freeze({
    on: QUALITY.id === "high",
    home: 0.25,
    shop: 0.2,
    door: 0.3,
    soffit: 0.5,
    sill: 1.08,
    side: 0.74,
    sunShadow: 0.55,
    glassShadow: 0.5,
    slab: Object.freeze({ share: 0.045, lift: 1.1, shadow: 0.05, shadowDepth: 0.35 }),
    spill: Object.freeze({ reach: 0.55, strength: 0.6 }),
  }),
  weather: Object.freeze({
    dripDepth: 0.32,
    dripReach: 1.6,
    dripColumns: 7,
    topDepth: 0.28,
    topReach: 2.4,
    patchDepth: 0.09,
    patchMeters: 11,
    soffitShade: 0.68,
    ledgeDirt: 0.25,
    streakDepth: 0.22,
    // 見 docs/技術規範.md 第 9 節第 154 條「牆面條紋」：每公尺幾道直條水痕（原本寫死 4.0）。
    streakColumns: 4,
    seamShade: 0.82,
    seamHeight: 0.025,
  }),
});
