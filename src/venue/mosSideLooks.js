import { MOS_TILES } from "./mosShopLooksConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 164 條「第三輪」：兩側臨街面的顏色（照 A13～A24、G1 目測）。粗糙度一致，沒有貼圖的會併成一次繪製。
const flat = (tint) => Object.freeze({ tint, roughness: 0.8, metalness: 0, weather: null });
const smooth = (tint) => Object.freeze({ tint, roughness: 0.85, metalness: 0, weather: null, texture: "brushed_concrete", meters: 3.2, gain: 5 });

const SIDES = Object.freeze({
  mosPier: smooth(0xced6e2),
  mosBridge: smooth(0xaeaaaf),
  mosTile: smooth(0x908a8a),
  // 見 docs/技術規範.md 第 9 節第 196 條「顏色」。
  mosCampusWall: smooth(0x868fa4),
  mosOldWall: smooth(0x808282),
  mosSteelPale: smooth(0xdef2ff),
  mosStair: smooth(0x9ca1a9),
  mosSoffit: flat(0x85786a),
  mosJoint: flat(0x8f8e8c),
  mosInk: flat(0x24292b),
  mosHole: flat(0x3a3d40),
  mosShopRed: flat(0xc4252b),
  mosTeal: flat(0x20404a),
  mosWood: flat(0x9c6c42),
  mosCream: flat(0xe7e1d3),
  mosStone: flat(0x8d857b),
  mosForest: flat(0x1f4d38),
  mosSoil: flat(0x3d3a2c),
  mosAmber: flat(0xd98f3a),
  mosPink: flat(0xe3a7ab),
  mosSteel: flat(0x9aa0a3),
  mosPaveBase: flat(0x89847a),
  mosPaveLight: flat(0xaba497),
  mosBandFlat: flat(0x6a665f),
  // 見 docs/技術規範.md 第 9 節第 224 條「顏色」。
  mosWashed: Object.freeze({ tint: 0x968e84, roughness: 0.85, metalness: 0, weather: null, texture: "brushed_concrete", meters: 3.2, gain: 5 }),
  mosGalv: flat(0x8b9194),
  mosSiding: Object.freeze({ tint: 0x9f9997, roughness: 0.85, metalness: 0, weather: null, texture: "brushed_concrete", meters: 3.2, gain: 5 }),
  mosGroove: flat(0x625b56),
  mosNavy: flat(0x1c3a49),
  mosSlate: flat(0x33363a),
  mosTaupe: flat(0xa79b8d),
  mosDarkWood: flat(0x4a3527),
  mosToyRed: flat(0xbd1f26),
  mosBronze: flat(0x6d5a45),
});

// 見 docs/技術規範.md 第 9 節第 164 條「第三輪」的「南北分塊」。
const NORTH_ROUGHNESS = 1;
const northKey = (key) => `${key}North`;
const plain = ([, look]) => !look.texture;
const NORTH_SIDES = Object.fromEntries(Object.entries(SIDES).filter(plain).map(([key, look]) => [northKey(key), Object.freeze({ ...look, roughness: NORTH_ROUGHNESS })]));

export const MOS_SIDE_LOOK = Object.freeze({ ...SIDES, ...NORTH_SIDES });
export const northLook = (key) => (Object.hasOwn(NORTH_SIDES, northKey(key)) ? northKey(key) : key);

// 見 docs/技術規範.md 第 9 節第 164 條「第三輪」的「店面亮度」。
export const MOS_LIT = Object.freeze({ tint: 0xffecd0, roughness: 0.8, glow: 0.42, aimedGlow: 0.22 });

// 見 docs/技術規範.md 第 9 節第 196 條「玻璃棚」。
export const MOS_CAMPUS_GLASS = Object.freeze({ color: 0x9fcabd, opacity: 0.6, roughness: 0.35, metalness: 0 });

export const MOS_SIDE_SHADELESS = Object.freeze([...Object.keys(MOS_SIDE_LOOK), "mosLit", "mosCampusGlass", "mosShopArt", "mosShopGlass", ...Object.keys(MOS_TILES)].filter((key) => !["mosPier", "mosWashed", "mosSiding", "mosCampusWall", "mosBridge", "mosTile", "mosOldWall", "mosSteelPale", "mosStair"].includes(key)));
