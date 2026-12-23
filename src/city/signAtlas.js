// 規則見 docs/技術規範.md 第 9 節第 69、201 條（一般房子的招牌跟夜市共用同一張圖集）。
import { signSheet } from "./signs/signSheet.js";

const only = (cells, makes) => Object.freeze(cells.filter(({ make }) => makes.includes(make)));

export function createSignAtlas() {
  const { texture, cells } = signSheet();
  return Object.freeze({
    texture,
    cells: Object.freeze({ boards: cells.boards, blades: cells.blades, small: only(cells.small, ["lightbox", "metal"]), banners: only(cells.small, ["cloth"]), papers: only(cells.posters, ["paper"]), sprays: only(cells.posters, ["spray"]), doors: Object.freeze(cells.plates.filter(({ art }) => art === "door")), truss: cells.truss }),
  });
}
