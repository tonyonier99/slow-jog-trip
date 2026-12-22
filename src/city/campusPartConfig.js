// 規則見 docs/技術規範.md 第 9 節第 93 條「分塊量體」：外框取自政府建物圖資（授權見 footprintConfig.js 的 credit），整棟平移對齊 OSM 外框；層數在 campusMassConfig.js。
import { CAMPUS_LEVELS, recNorth } from "./campusMassConfig.js";
import { EECS_RINGS } from "./eecsHallModels.js";
import { ENG_RINGS } from "./engHallModels.js";

const ring = (points) => Object.freeze(points.map((point) => Object.freeze(point)));
const part = (name, of, points) => Object.freeze({ name, of, ring: ring(points) });
const recPart = (name, points) => part(name, "育樂館", points.map(recNorth));

export const CAMPUS_PARTS = Object.freeze([
  part("資訊電機館西北翼", "資訊電機館", EECS_RINGS.wing),
  // 見 docs/技術規範.md 第 9 節第 187 條「外框」：都縮在專屬模型的牆面裡，只管碰撞、影子範圍與倒影。
  part("忠勤樓北段", "忠勤樓", [[-257.3, 169.2], [-240.5, 169.2], [-240.5, 171], [-217.3, 171], [-217.3, 167.7], [-200.3, 167.7], [-200.3, 188.2], [-257.3, 188.2]]),
  part("忠勤樓東側", "忠勤樓", [[-200, 167.7], [-194.4, 167.7], [-194.4, 182.6], [-200, 182.6]]),
  part("忠勤樓西塔", "忠勤樓", [[-254, 188.2], [-246.2, 188.2], [-246.2, 199.2], [-257.8, 199.2], [-257.8, 195.8], [-256.8, 195.8], [-256.8, 191.2], [-254, 191.2]]),
  part("忠勤樓東塔", "忠勤樓", [[-211.5, 188.2], [-197.9, 188.2], [-197.9, 197.9], [-211.5, 197.9]]),
  part("忠勤樓東南角", "忠勤樓", [[-211.3, 197.9], [-202.7, 197.9], [-202.7, 204.2], [-211.3, 204.2]]),
  part("工學館主段", "工學館", ENG_RINGS.south),
  part("工學館西北角", "工學館", ENG_RINGS.northWest),
  part("工學館東北角", "工學館", ENG_RINGS.northEast),
  recPart("育樂館北段", [[-217.9, 81.9], [-217.9, 84.2], [-250.1, 85.5], [-250.2, 83.0], [-251.9, 32.1], [-219.8, 31.0]]),
  recPart("育樂館南段", [[-228.0, 103.2], [-238.7, 103.6], [-258.5, 104.2], [-259.3, 83.4], [-250.2, 83.0], [-250.1, 85.5], [-217.9, 84.2], [-217.9, 81.9], [-208.8, 81.6], [-208.1, 102.6]]),
]);

export const PART_ADDITIONS = Object.freeze(CAMPUS_PARTS.map(({ name, ring: outline }) => Object.freeze({ name, use: "university", levels: CAMPUS_LEVELS[name], over: true, ring: outline })));

const SHARED = Object.freeze(["wall", "walls", "tone", "tones", "window", "detail", "grille", "shop", "corridor", "spandrels", "pilasters", "roof", "clutter", "ownFaces", "drawnLevels", "cladOver"]);
const plainOf = (look, name) => Object.freeze({ ...Object.fromEntries(SHARED.filter((key) => key in look).map((key) => [key, look[key]])), name });

export function partLooks(looks) {
  return Object.freeze(CAMPUS_PARTS.map(({ name, of }) => plainOf(looks.find((look) => look.name === of), name)));
}
