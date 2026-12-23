// 規則見 docs/技術規範.md 第 9 節第 69、201 條（一般房子的招牌放在哪裡、多大）。
import { SHEET } from "./signs/signArtConfig.js";

const list = (...items) => Object.freeze(items);
const spec = (value) => Object.freeze(value);

export const SIGN_ATLAS = spec({ size: SHEET.size });

export const SIGN_PLACE = spec({
  board: spec({ lift: list(0.06, 0.34), height: list(0.72, 1.12), proud: list(0.34, 0.5), lean: list(0, 0.16), inset: list(0.02, 0.34), maxWidth: 5.2, roll: 0.018 }),
  blade: spec({ from: list(3.3, 4.6), width: list(0.5, 1.05), thick: 0.18, standoff: list(0.18, 1.0), aspect: list(3.6, 4.3), roofGap: 0.3, least: 1.7, trussFrom: 0.45, second: 0.22 }),
  hanging: spec({ width: 1.1, height: 0.28, bottom: 2.5, rod: 0.02, fromBack: 0.45, thick: 0.1 }),
  banner: spec({ width: list(2.2, 3.4), lift: 1.3, proud: 0.03, minEdge: 4.5, ratio: 4, place: list(0.25, 0.5), roofGap: 0.3, drop: 1 }),
  home: spec({ width: list(1.2, 1.8), pad: 0.4, above: list(0.25, 0.6), casing: 0.06, face: 0.07 }),
  roller: spec({ share: 0.7, spray: 0.5, size: list(0.44, 0.66), low: list(0.8, 1.5), proud: 0.035 }),
  bracket: spec({ inset: 0.1, rod: 0.02, drop: 0.03, gap: 0.01 }),
  fade: list(0.72, 1.04),
  zones: spec({
    fengchia: spec({ dense: spec({ streets: list("文華路", "逢甲路", "西安街", "文華路138巷", "文華路162巷"), near: list(-280, 150), within: 140 }), board: list(0.95, 0.7), blade: list(0.7, 0.35), banner: list(0.12, 0.06), home: 0.06 }),
    meilun: spec({ dense: spec({ streets: list("民權路", "中美路", "府前路"), near: list(-60, -110), within: 0 }), board: list(0.85, 0.6), blade: list(0.5, 0.25), banner: list(0.1, 0.05), home: 0.04 }),
    qijiaochuan: spec({ dense: spec({ streets: list("南濱路", "南濱路一段", "和平路", "中原路"), near: list(0, 0), within: 0 }), board: list(0.5, 0.3), blade: list(0.15, 0.05), banner: list(0.04, 0.02), home: 0.05 }),
  }),
  salts: spec({ board: 1501, blade: 1502, banner: 1503, pick: 1504, height: 1505, lit: 1506, hang: 1507, width: 1508, home: 1509, lift: 1510, proud: 1511, lean: 1512, inset: 1513, roll: 1514, from: 1515, wide: 1516, off: 1517, fade: 1518, paper: 1519, second: 1520 }),
  lit: 0.85,
});
