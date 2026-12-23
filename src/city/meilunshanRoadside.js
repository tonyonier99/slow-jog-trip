// 地點 meilunshan 順著坡的路邊設施（白底藍邊磚紅壓頂的矮花台、水泥護欄矮牆、白色雙管欄杆、水泥路緣、新興路南側木欄杆）。規則見 docs/技術規範.md 第 9 節第 73、75、78、81、87、92 條（HILL_POLE_FREE：山上車道上段與內圈、忠烈祠廣場不立電線桿，廣場見第 106 條）。
import { QUALITY } from "../quality.js";
import { HILL_LOT } from "./meilunshanLook.js";

const point = (x, z) => Object.freeze([x, z]);
const line = (...points) => Object.freeze(points.map(([x, z]) => point(x, z)));

// 新興路西段（忠烈祠下方），見 docs/技術規範.md 第 9 節第 144、158 條。
const XINXING_WEST = line([-45.5, 161.1], [-58.1, 163.3], [-68.8, 156.9], [-78.5, 144.3], [-89.4, 128.8]);

// 新興路米老鼠段南側亂石溝（照 F1、F2），由東往西、side 1 是南側；見 docs/技術規範.md 第 9 節第 161 條。
// bankLine：見 docs/技術規範.md 第 9 節第 167 條。
export const XINXING_DITCH = Object.freeze({ line: line([71.6, 75.7], [50.1, 89.9], [28.4, 106.0]), floor: Object.freeze([3.85, 4.55]), bank: 4.75, bankLine: line([42.39, 95.62], [28.4, 106.0]) });

function offsetAt(path, index, distance) {
  const [a, b] = [path[Math.max(0, index - 1)], path[Math.min(path.length - 1, index + 1)]];
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [nx, nz] = [(b[1] - a[1]) / length, -(b[0] - a[0]) / length];
  return point(path[index][0] + nx * distance, path[index][1] + nz * distance);
}

export function stripRing(path, [near, far]) {
  const inner = path.map((_, index) => offsetAt(path, index, near));
  const outer = path.map((_, index) => offsetAt(path, index, far)).reverse();
  return Object.freeze([...inner, ...outer, inner[0]]);
}

export const DITCH_LOOK = Object.freeze({ color: 0x4d4a40, lift: 0.03, dense: 0.5, texture: "river_small_rocks", tile: 1.1, tint: 0x8a8676, matte: true });
export const DITCH_AREA = Object.freeze({ kind: "ditch", name: "新興路南側亂石溝", ring: stripRing(XINXING_DITCH.line, XINXING_DITCH.floor), bare: true });

// 花台：白底、藍邊、磚紅壓頂，一段約 1.8 公尺、段間留縫（見 docs/技術規範.md 第 9 節第 92、96 條）。
// 見 docs/技術規範.md 第 9 節第 158 條。
const PLANTER_BODY = 0xc4d3e3;
const PLANTER_TRIM = Object.freeze({ cap: Object.freeze({ height: 0.1, lip: 0.1, color: 0xb8765c }), band: Object.freeze({ height: 0.07, color: PLANTER_BODY }) });
const PLANTER_LINE = line([-17, 72], [-18, 61], [-17, 48], [-16, 28], [-15.6, 14]);

export const ROADSIDE = Object.freeze({
  batch: true,
  step: 1.5,
  sink: 0.25,
  kinds: Object.freeze({
    planter: Object.freeze({ shape: "box", width: 0.7, height: 0.55, color: PLANTER_BODY, roughness: 0.9, soil: 0x3b2f22, trim: PLANTER_TRIM, segment: Object.freeze({ step: 0.45, on: 4, off: 2 }) }),
    // 見 docs/技術規範.md 第 9 節第 158 條。
    brickBed: Object.freeze({ shape: "box", width: 0.9, height: 0.45, color: 0x9b4e3c, roughness: 0.9, soil: 0x3b2f22 }),
    rubbleWall: Object.freeze({ shape: "box", width: 0.45, height: 0.5, color: 0x8f8a7e, roughness: 0.92, skin: "stone" }),
    // 見 docs/技術規範.md 第 9 節第 161 條。
    ditchBank: Object.freeze({ shape: "box", width: 0.4, height: 0.6, color: 0x6f6c63, roughness: 0.95, skin: "stone" }),
    parapet: Object.freeze({ shape: "box", width: 0.22, height: 0.75, color: 0x8f8b80, roughness: 0.85, ...(QUALITY.id === "high" ? { skin: "parapet" } : {}) }),
    curb: Object.freeze({ shape: "box", width: 0.18, height: 0.14, color: 0xb1aea6, roughness: 0.9 }),
    islandCurb: Object.freeze({ shape: "box", width: 0.2, height: 0.35, color: 0xa9a69e, roughness: 0.9 }),
    pipeRail: Object.freeze({ shape: "rail", skin: "metal", post: Object.freeze({ size: 0.07, height: 0.95, spacing: 2.2 }), bars: Object.freeze([0.5, 0.9]), radius: 0.03, sides: 6, color: 0xe6e6e2, roughness: 0.4 }),
    woodRail: Object.freeze({ shape: "rail", skin: "wood", post: Object.freeze({ size: 0.1, height: 0.95, spacing: 2.0 }), bars: Object.freeze([0.45, 0.85]), radius: 0.045, sides: 4, color: 0x8a7660, roughness: 0.85 }),
  }),
  runs: Object.freeze([
    // 新興路改 7.5 公尺寬後，兩段木欄杆跟著貼近路面：見 docs/技術規範.md 第 9 節第 144 條。
    Object.freeze({ kind: "woodRail", side: 1, offset: 4.15, line: line([28.4, 106.0], [5.1, 123.3]) }),
    Object.freeze({ kind: "woodRail", side: 1, offset: 4.15, line: XINXING_WEST }),
    Object.freeze({ kind: "planter", side: 1, offset: 3.2, line: PLANTER_LINE }),
    // C01／C03／C04：花台後一道木欄杆（見 docs/技術規範.md 第 9 節第 137 條）。
    Object.freeze({ kind: "woodRail", side: 1, offset: 4.4, line: PLANTER_LINE }),
    // 見 docs/技術規範.md 第 9 節第 158 條。
    Object.freeze({ kind: "curb", side: 1, offset: 2.65, line: line([-16.5, 72], [-11.7, 81.5], [-7.3, 89.5]) }),
    // 第 161 條：島邊照 C01 是約 0.35 公尺的水泥矮牆。
    Object.freeze({ kind: "islandCurb", side: 1, offset: 0, line: HILL_LOT.island }),
    // 見 docs/技術規範.md 第 9 節第 170 條。
    Object.freeze({ kind: "brickBed", side: -1, offset: 0.7, line: line([-84.4, 79.2], [-86.9, 84.3]) }),
    Object.freeze({ kind: "brickBed", side: -1, offset: 0.7, line: line([-86.9, 84.3], [-81.5, 92.6]) }),
    Object.freeze({ kind: "rubbleWall", side: -1, offset: 4.3, line: line([-45.5, 161.1], [-52.5, 162.3]) }),
    Object.freeze({ kind: "ditchBank", side: 1, offset: XINXING_DITCH.bank, line: XINXING_DITCH.bankLine }),
    Object.freeze({ kind: "rubbleWall", side: -1, offset: 4.3, line: line([-63.9, 159.8], [-68.8, 156.9], [-78.5, 144.3], [-89.4, 128.8]) }),
    Object.freeze({ kind: "parapet", side: 1, offset: 3.0, line: line([-15.6, 12], [-12, -30], [-11, -36], [-7, -58], [-2, -66], [1, -74], [9, -112], [14.9, -142.9], [14.4, -155]) }),
    Object.freeze({ kind: "curb", side: -1, offset: 2.65, line: line([-18.3, 61.3], [-16.8, 47.6], [-16, 27.9], [-13.5, 0], [-11.8, -29.7]) }),
    Object.freeze({ kind: "curb", side: -1, offset: 1.95, line: line([-75, -80.1], [-74.1, -72.5], [-74.6, -61.8], [-76, -48]) }),
    // 第 147 條：忠烈祠東南草坡跟殿前石板、下停車場交界補水泥路緣（線就是 SHRINE.lawn 的邊）。
    Object.freeze({ kind: "curb", side: 1, offset: 0, line: line([-86.4, 71], [-95.5, 77.07]) }),
    // 見 docs/技術規範.md 第 9 節第 174 條「第四輪」。
    Object.freeze({ kind: "curb", side: 1, offset: 0, line: line([-75.9, 68.7], [-81, 72.6], [-84.4, 79.2]) }),
    Object.freeze({ kind: "islandCurb", side: 1, offset: 0, line: line([-75.9, 68.7], [-65.6, 75.9], [-61.5, 83.5], [-63.6, 94.7]) }),
    Object.freeze({ kind: "curb", side: -1, offset: 2.75, line: line([-86.1, 92.5], [-64.9, 130]) }),
    Object.freeze({ kind: "pipeRail", side: -1, offset: 2.2, line: line([14, -162], [-1, -153], [-17, -140], [-30, -113]) }),
  ]),
});

// 見 docs/技術規範.md 第 9 節第 174 條。
const SHRINE_LOT_POLE_FREE = Object.freeze([-92, 92, -50, 138]);
// C05、C09～C12、T01：上山車道這段沒有電線桿，見 docs/技術規範.md 第 9 節第 217 條。
const UPPER_LANE_POLE_FREE = Object.freeze([Object.freeze([-30, 58, 4, 102]), Object.freeze([-25, -42, -2, 27])]);
// 第一個方框見 docs/技術規範.md 第 9 節第 158 條。
export const HILL_POLE_FREE = Object.freeze([Object.freeze([-25, 25, -5, 60]), Object.freeze([0, 88, 16, 99]), Object.freeze([38, 67, 48, 77]), Object.freeze([-60, -185, 40, -40]), Object.freeze([-90, -95, -40, -20]), Object.freeze([-117, 51, -86.4, 82.6]), SHRINE_LOT_POLE_FREE, ...UPPER_LANE_POLE_FREE]);

export const NARROW_LANES = Object.freeze([Object.freeze({ start: point(-92.9, -88.9), next: point(-79.9, -88.5), width: 3.6 }), Object.freeze({ start: point(-98.9, -44.6), next: point(-93.3, -78.7), width: 3.6 })]);
