import * as THREE from "three";
import { QUALITY } from "../quality.js";
import { CITY } from "./cityConfig.js";
import { frameOf, pushBox } from "./detailBuffers.js";
import { labelOf } from "./nightMarketSigns.js";
import { hash } from "./planMath.js";

// 規則見 docs/技術規範.md 第 9 節第 60 條：夜市街上每一戶二樓一塊橫式燈箱、多數掛一塊直立招牌（店名虛構）。
const FRAME_COLOR = new THREE.Color(0x2b2d30);
const UNIT_WIDTH = 4.5;
const FULL = QUALITY.id === "high";

const unitsOf = (edge) => Math.max(1, edge.rowUnits ?? Math.round(edge.length / UNIT_WIDTH));

function pushBand(parts, frame, [from, to], base, { band }, salt, look) {
  const y = [base + band.low, base + band.high];
  const s = [from + band.margin, to - band.margin];
  if (FULL) pushBox(parts.body, frame, [s[0] - 0.04, s[1] + 0.04], [y[0] - 0.04, y[1] + 0.04], [0, band.proud], FRAME_COLOR);
  parts.write({ frame, s, y, t: band.proud + 0.01, ...labelOf(look, salt, "flat") });
}

function pushUpper(parts, frame, [from, to], base, { upper }, salt, look) {
  if (hash(salt, 273) >= upper.share) return;
  const y = [base + upper.lift + upper.low, base + upper.lift + upper.high];
  parts.write({ frame, s: [from + upper.margin, to - upper.margin], y, t: upper.proud, ...labelOf(look, salt + 31, "flat") });
}

function pushBlade(parts, frame, at, top, { blade }, salt, look) {
  const tall = blade.tall[0] + hash(salt, 271) * (blade.tall[1] - blade.tall[0]);
  const y = [blade.low, Math.min(top, blade.low + tall)];
  if (y[1] - y[0] < blade.tall[0] * 0.6) return;
  if (FULL) pushBox(parts.body, frame, [at - 0.04, at + 0.04], [y[0] - 0.05, y[1] + 0.05], [blade.out[0] - 0.05, blade.out[1] + 0.03], FRAME_COLOR);
  parts.write({ frame, s: at, y, t: [blade.out[0], blade.out[1]], thick: 0.08, ...labelOf(look, salt + 7, "upright") });
}

function pushEdgeSigns(parts, building, edge, edgeIndex, look, arcade) {
  const frame = frameOf(edge);
  const units = unitsOf(edge);
  const width = edge.length / units;
  const base = arcade ? arcade.clear : CITY.levelHeight * 0.9;
  const top = building.levels * CITY.levelHeight - 0.4;
  for (let unit = 0; unit < units; unit += 1) {
    const salt = building.index * 97 + edgeIndex * 13 + unit;
    if (building.levels >= 2) pushBand(parts, frame, [unit * width, (unit + 1) * width], base, look.signs, salt, look);
    if (building.levels >= 3) pushUpper(parts, frame, [unit * width, (unit + 1) * width], base, look.signs, salt, look);
    if (building.levels >= 2 && hash(salt, 272) < look.signs.blade.share) pushBlade(parts, frame, (unit + 0.62) * width, top, look.signs, salt, look);
  }
}

export function pushShopSigns(parts, fronts, look, arcade) {
  fronts.forEach(({ building, edge, edgeIndex }) => pushEdgeSigns(parts, building, edge, edgeIndex, look, arcade));
}
