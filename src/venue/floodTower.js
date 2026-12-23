import { beam, box, post, posed } from "../city/landmarkParts.js";
import { FLOOD_TOWER } from "./standDetailConfig.js";
import { KIT } from "./venueKitConfig.js";
import { paintKey } from "./venueMaterials.js";

const DEG = Math.PI / 180;

function lampBank() {
  const { lamps, frame } = FLOOD_TOWER;
  const [width, height, glass] = lamps.size;
  const [pitchX, pitchY] = [width + lamps.gap, height + lamps.gap];
  const [spanX, spanY] = [lamps.columns * pitchX, lamps.rows * pitchY];
  const cells = Array.from({ length: lamps.columns * lamps.rows }, (_, index) => {
    const [column, row] = [index % lamps.columns, Math.floor(index / lamps.columns)];
    const [x, y] = [(column - (lamps.columns - 1) / 2) * pitchX, (row - lamps.rows / 2) * pitchY + lamps.gap / 2];
    return [box(paintKey(lamps.color), [width + lamps.gap / 2, height + lamps.gap / 2, lamps.housing], [x, y - lamps.gap / 4, -lamps.housing / 2]), box("lamp", [width, height, glass], [x, y, glass / 2])];
  });
  return [...cells.flat(), box("steel", [spanX + frame, spanY + frame, frame], [0, -spanY / 2 - frame / 2, -lamps.housing - frame / 2])];
}

// 見 docs/技術規範.md 第 9 節第 198 條「燈柱」：girth 是桿子粗細的倍數，沒給照舊。
// 燈桿高度可由場地的 kit 項目自己給（height），沒給照 KIT.lightPole.height（規則見 docs/技術規範.md 第 9 節第 103 條）。
export function floodTowerPieces(item = {}) {
  const height = item.height ?? KIT.lightPole.height;
  const { pole, arm, lamps, tipDeg } = FLOOD_TOWER;
  const girth = item.girth ?? 1;
  const spanX = lamps.columns * (lamps.size[0] + lamps.gap);
  const armLevel = height - (lamps.rows * (lamps.size[1] + lamps.gap)) / 2 - arm.drop;
  const [footing, rise] = FLOOD_TOWER.plinth;
  const { size, lift, color } = FLOOD_TOWER.cabinet;
  return [
    box("concrete", [footing * girth, rise, footing * girth], [0, 0, 0]),
    box(paintKey(color), size, [0, lift, -(pole.base + size[2] / 2)]),
    post("steel", pole.base * girth, armLevel, [0, 0, 0], pole.sides, pole.top * girth),
    beam("steel", [-spanX / 2, armLevel, 0], [spanX / 2, armLevel, 0], [arm.thick, arm.thick]),
    beam("steel", [0, armLevel, 0], [0, armLevel, arm.reach], [arm.thick, arm.thick]),
    ...lampBank().map((item) => posed(item, { tip: tipDeg * DEG, at: [0, height, arm.reach] })),
  ];
}
