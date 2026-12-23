import { smallerPath } from "../quality.js";

// 規則見 docs/技術規範.md 第 9 節第 213 條：葉片圖集與樹幹圖的分格，跟 tools/bake_palms.json 同一套尺寸。
const FOLDER = "assets/palms/";
const sized = (name) => smallerPath(`${FOLDER}${name}`, "models");

export const PALM_TEXTURES = Object.freeze({ leaves: sized("leaves.webp"), leavesNormal: `${FOLDER}leaves_nor.webp`, bark: sized("bark.webp"), barkNormal: `${FOLDER}bark_nor.webp`, anisotropy: 8 });

// 扇葉：u、v 是葉柄接點在圖集的位置，scale 是半徑 1 的葉在圖集佔多少；羽葉只有半邊（u 是葉軸、half 是往外的寬、used 是實際貼到的比例，留邊才不會沾到隔壁格）；葉柄是一條直帶。
export const PALM_ATLAS = Object.freeze({
  fan: Object.freeze({ green: Object.freeze([0.25, 0.7291667]), dry: Object.freeze([0.25, 0.2291667]), scale: 0.5 / 2.16, spreadDeg: 306 }),
  frond: Object.freeze({ green: 0.5, dry: 0.71875, half: 0.21875, used: 0.95 }),
  stem: Object.freeze({ u: Object.freeze([0.945, 0.992]), green: Object.freeze([0.52, 0.98]), dry: Object.freeze([0.02, 0.48]) }),
});

// column：樹幹圖的左半（蒲葵 palm_bark）或右半（椰子 palm_tree_bark）；meters 是整張圖的高在樹幹上幾公尺。
export const PALM_BARKS = Object.freeze({
  fan: Object.freeze({ u: Object.freeze([0.004, 0.496]), meters: 3.72 }),
  coconut: Object.freeze({ u: Object.freeze([0.504, 0.996]), meters: 2.6 }),
  roughness: 0.95,
  relief: 1.6,
});

// 流暢版沒有影子，樹冠裡外一樣亮，整體壓暗補回來。
export const LOW_SHADE = Object.freeze({ leaves: 0.62, trunks: 0.72 });
