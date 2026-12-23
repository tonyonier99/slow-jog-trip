// 校舍零件哪些顏色是玻璃：組網格時照頂點色標記，兩種材質（牆面、零件）共用同一份。見 docs/技術規範.md 第 9 節第 207 條「校舍玻璃」。
import * as THREE from "three";
import { CITY } from "./cityConfig.js";
import { FACADE_LOOK } from "./facadeLookConfig.js";
import { TWIN_COLORS } from "./twinHallsConfig.js";
import { CIVIL_COLORS } from "./civilHallFaceConfig.js";
import { ENG_COLORS } from "./engHallConfig.js";
import { ZQ_COLORS } from "./zhongqinConfig.js";
import { EECS_COLORS } from "./eecsHallConfig.js";
import { BUSINESS_HALL } from "./businessHallConfig.js";
import { SCIENCE_COLORS } from "./scienceHallConfig.js";
import { XUESI_COLORS } from "./xuesiHallConfig.js";
import { QIU_COLORS } from "./qiuHallConfig.js";
import { SCI_COLORS } from "./sciAeroConfig.js";
import { ADMIN_COLORS, ANNEX_COLORS } from "./adminHallConfig.js";
import { ARCH_LANG_COLORS } from "./archLangConfig.js";
import { INNO_COLORS } from "./innoHallConfig.js";
import { GUEST_COLORS } from "./guestHouseConfig.js";
import { LIB_EAST_COLORS } from "./libraryEastConfig.js";

const REC_GLASS = Object.freeze([0x56656c, 0x3e484e]);
const COMMON = Object.freeze([0x5f7682, 0x55666f, 0x353d43, 0x5c6870, 0x6f8290, 0x2e383d, 0x3f494e, 0x34393d, 0x2f383d]);
const TONES = [
  COMMON, TWIN_COLORS.glass, TWIN_COLORS.green, TWIN_COLORS.vision, TWIN_COLORS.small, TWIN_COLORS.door,
  CIVIL_COLORS.glass, CIVIL_COLORS.shade, CIVIL_COLORS.top, CIVIL_COLORS.hall,
  ENG_COLORS.high, ENG_COLORS.clear, ENG_COLORS.shop, ENG_COLORS.top,
  ZQ_COLORS.pale, ZQ_COLORS.dark, ZQ_COLORS.shop, ZQ_COLORS.hallGlass, ZQ_COLORS.hallTeal,
  EECS_COLORS.low, EECS_COLORS.high, EECS_COLORS.slit,
  Object.values(BUSINESS_HALL.tints), SCIENCE_COLORS.glass, XUESI_COLORS.glass, XUESI_COLORS.northGlass, XUESI_COLORS.skyGlass,
  QIU_COLORS.glass, QIU_COLORS.topGlass, SCI_COLORS.dark, SCI_COLORS.sky, ADMIN_COLORS.glass, ADMIN_COLORS.wingGlass, ADMIN_COLORS.doorGlass, ANNEX_COLORS.glass, ANNEX_COLORS.doorGlass,
  ARCH_LANG_COLORS.glass, ARCH_LANG_COLORS.upper, ARCH_LANG_COLORS.entryGlass, INNO_COLORS.glass, INNO_COLORS.pale, GUEST_COLORS.glass,
  LIB_EAST_COLORS.sky, LIB_EAST_COLORS.sideGlass, LIB_EAST_COLORS.room, LIB_EAST_COLORS.transomGlass, REC_GLASS,
].flat(3).filter(Number.isFinite);
const STEPS = 4095;
const UPRIGHT = 0.5;
const keyOf = (r, g, b) => (Math.round(r * STEPS) * (STEPS + 1) + Math.round(g * STEPS)) * (STEPS + 1) + Math.round(b * STEPS);

const KEYS = new Set((FACADE_LOOK.rooms && CITY.campusFinishes ? TONES : []).map((hex) => {
  const { r, g, b } = new THREE.Color(hex);
  return keyOf(r, g, b);
}));

export function isGlassAt({ color, normal }, index) {
  const at = index * 3;
  return Math.abs(normal[at + 1]) < UPRIGHT && KEYS.has(keyOf(color[at], color[at + 1], color[at + 2]));
}
