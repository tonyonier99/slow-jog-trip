// 地點 meilunshan 的忠烈祠：主殿位置、殿前石板廣場、西北側與東南側水泥停車場（2026-12-18 起柏油改水泥，照參考照 C17、C18）、附屬建物外觀。規則見 docs/技術規範.md 第 9 節第 78、81、84、87、98 條。
import { LOT_SLAB, PLAZA_SLAB } from "./meilunshanWeather.js";

const point = (x, z) => Object.freeze([x, z]);
const closed = (...points) => Object.freeze([...points, points[0]].map(([x, z]) => point(x, z)));

export const SHRINE = Object.freeze({
  hall: point(-89.4, 57.5),
  front: point(-0.76, 0.65),
  plaza: closed([-99.6, 51.1], [-86.4, 71], [-103.8, 82.6], [-117, 62.7]),
  lowerLot: closed([-86.9, 84.3], [-76, 76.8], [-63.6, 94.7], [-75.2, 102.3]),
  // 見 docs/技術規範.md 第 9 節第 158 條。
  southLot: closed([-75.2, 102.3], [-63.6, 94.7], [-56, 108], [-67.8, 119.8]),
  paifang: point(-106.3, 72),
  lawn: closed([-80, 54], [-72, 68], [-76, 76.8], [-86.9, 84.3], [-93, 80], [-95.5, 77.07], [-86.4, 71]),
  // 第 150 條：南緣接到主殿台基與廣場邊（原本中間露出車道柏油、往東北收成一條尖舌）。
  parking: closed([-122, 20], [-96, 20], [-85, 38], [-90.5, 48.6], [-99.8, 51.0], [-110.6, 58.2], [-122, 46]),
  clearings: Object.freeze([
    Object.freeze({ at: point(-97, 71), radius: 15 }),
    Object.freeze({ at: point(-102, 40), radius: 18 }),
    Object.freeze({ at: point(-82, 75), radius: 8 }),
  ]),
});

export const SHRINE_LOOKS = Object.freeze({
  plaza: Object.freeze({ color: 0x9a9a96, lift: 0.07, texture: "concrete_floor_01", tile: 2.4, tint: 0xb9bcc0, slab: PLAZA_SLAB }),
  lawn: Object.freeze({ color: 0x5e7e40, lift: 0.1, dense: 0.5, variety: true, texture: "grass_006", tile: 2.4, tint: 0xa9b57e, matte: true }),
  lot: Object.freeze({ color: 0x8e8c86, lift: 0.09, texture: "brushed_concrete", tile: 3, tint: 0xd2d0c8, slab: LOT_SLAB }),
  asphalt: Object.freeze({ color: 0x5a5b5e, lift: 0.09, texture: "asphalt_02", tile: 3, tint: 0xa3a4a6 }),
});

export const SHRINE_ANNEX = Object.freeze({
  halls: Object.freeze([point(-42.4, 17.1), point(-69, 20.8), point(-48.9, 48.7)]),
  porch: Object.freeze([point(-89, -1.2)]),
  match: 4,
  hallLevels: Object.freeze([1, 1]),
  porchLevels: Object.freeze([1, 1]),
  walls: Object.freeze(["white_stucco_02"]),
  tones: Object.freeze([0xf3f1ea, 0xeeebe3]),
  roofColor: 0xc4532f,
  roofRise: 2.4,
  porchRoof: 0xdcdad2,
  windowWide: Object.freeze([0.3, 0.42]),
  windowTall: Object.freeze([0.5, 0.62]),
  // 第 150 條（推測，沒有照片）：每扇窗上方一道水泥雨遮，顏色同牆的淺灰。
  detail: Object.freeze({ hood: 1 }),
  canopies: Object.freeze([0xd6d3cb]),
});
