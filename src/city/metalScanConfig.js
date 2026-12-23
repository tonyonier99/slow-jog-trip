// 規則見 docs/技術規範.md 第 9 節第 215 條「鐵捲門」「屋瓦與鐵皮」。
import { CITY } from "./cityConfig.js";
import { NEAR } from "./nearSurfaceConfig.js";

const f = Object.freeze;

export const METAL_SCANNED = Boolean(CITY.metalScan) && NEAR.on;

// 貼圖疊的順序（assets/surfaces/metal_512*.webp，由上往下）；meters 是一格鋪幾公尺；gain 把色圖換算成「1＝平均」。
export const METAL = f({
  art: f({ size: 512, layers: 6, color: "assets/surfaces/metal_512.webp", mask: "assets/surfaces/metal_512_mask.webp", relief: "assets/surfaces/metal_512_relief.webp" }),
  sheets: f({
    shutter: f({ layer: 0, meters: 1.7, gain: 3.25, depth: 1.5 }),
    rust: f({ layer: 1, meters: 1.7, gain: 1.9, depth: 1 }),
    box: f({ layer: 2, meters: 1.15, gain: 3.29, depth: 1.1 }),
    wave: f({ layer: 3, meters: 1.25, gain: 3.2, depth: 1.1 }),
    rusted: f({ layer: 4, meters: 2.6, gain: 2.1, depth: 0.8 }),
    tile: f({ layer: 5, meters: 3.5, gain: 3.19, depth: 1.25 }),
  }),
  // 零件圖集的格子換成哪一種；base 是原本那格的平均顏色，上色照舊。
  kit: f({
    shutter: f({ sheet: "shutter", base: 0xc5c7c6, age: "door" }),
    tin: f({ sheet: "box", base: 0xd1d4d5, age: "tin" }),
    tinRust: f({ sheet: "wave", base: 0xa39a90, age: "tinRust" }),
    heavyRust: f({ sheet: "rusted", base: 0xffffff, age: "tin" }),
    roofTile: f({ sheet: "tile", base: 0xaaa097, age: "tile" }),
  }),
  // 舊化：foot 是門腳鏽到多高；broad 是大片褪色；run 是沿著坡往下的鏽水與雨痕。
  door: f({ foot: 0.8, rust: 1, speck: 0.24, broad: 0.22, grime: 0.35, bar: 0.07, barTone: 0.42 }),
  sticker: f({ cell: f([0.8, 0.62]), share: 0.13, size: f([0.09, 0.3]), low: 0.75, high: 1.95, color: 0xd9d4c6, amount: 0.62 }),
  tin: f({ broad: 0.45, rust: 0.7, run: 0.55 }),
  // 鐵皮一張接一張：每隔幾公尺一道搭接線。
  lap: f({ every: 3.6, wide: 0.02, depth: 0.35 }),
  tinRust: f({ broad: 0.4, rust: 1, run: 0.6 }),
  tile: f({ level: 0.8, fade: 0.28, broad: 0.55, moss: 0.34, mossColor: 0x4d4f42 }),
});
