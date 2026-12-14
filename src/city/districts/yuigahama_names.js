import * as THREE from "three";
import { hash } from "../planMath.js";

const shop = (title, short) => Object.freeze({ title, short });
const board = (hex, palette) => Object.freeze({ color: new THREE.Color(hex), palette });

export const SHOTENGAI_SHOPS = Object.freeze([
  shop("しらす丼 浜乃屋", "しらす丼"),
  shop("サーフショップ 波音", "サーフ"),
  shop("鎌倉野菜 八百辰", "鎌倉野菜"),
  shop("喫茶 潮騒", "喫茶"),
  shop("干物 丸十商店", "干物"),
  shop("和菓子 若松堂", "和菓子"),
  shop("酒店 由比屋", "酒"),
  shop("海苔 浜田商店", "海苔"),
  shop("豆腐 坂ノ下", "豆腐"),
  shop("雑貨 こまち", "雑貨"),
  shop("パン 麦の穂", "パン"),
  shop("鮮魚 魚よし", "鮮魚"),
  shop("茶舗 長谷園", "お茶"),
  shop("鎌倉彫 木漆堂", "鎌倉彫"),
]);

export const SEASIDE_SHOPS = Object.freeze([
  "SURF SHOP 凪",
  "サーフショップ 波乗",
  "BEACH CAFE 汐",
  "カフェ 由比ヶ浜",
  "SUP & SURF",
  "ボードレンタル",
  "シーフード 潮",
  "ハワイアン 波の音",
]);

export const SIGN_BOARDS = Object.freeze([
  board(0xefe6d0, "cream"),
  board(0xffffff, "white"),
  board(0xf2c531, "yellow"),
  board(0x1f5fa8, "blue"),
  board(0x17120e, "plaque"),
]);

export const TATE_BOARDS = Object.freeze([
  board(0x17120e, "plaque"),
  board(0x6b4a2e, "wood"),
  board(0x1c2742, "navy"),
  board(0xffffff, "white"),
  board(0x1f3a2c, "gilt"),
]);

export const NOREN_LABELS = Object.freeze(["indigo", "red", "paper", "green", "black", "ochre"]);

export function pickShop(seed, salt) {
  const index = Math.floor(hash(seed, salt) * SHOTENGAI_SHOPS.length) % SHOTENGAI_SHOPS.length;
  return { ...SHOTENGAI_SHOPS[index], index };
}

export const styleOf = (list, shop) => list[shop.index % list.length];
