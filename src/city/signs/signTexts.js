// 規則見 docs/技術規範.md 第 9 節第 201 條：每種字型要收哪些字（下載字型的工具與畫招牌的程式共用同一份內容）。
import { LONG_BOARDS, STRIPS, WIDE_BOARDS } from "./signBoardNames.js";
import { PLATE_WORDS } from "./signPlateNames.js";
import { BLADES, POSTERS, SMALL_BOARDS } from "./signSmallNames.js";

const ALL = Object.freeze([...WIDE_BOARDS, ...LONG_BOARDS, ...STRIPS, ...SMALL_BOARDS, ...BLADES, ...POSTERS]);
const PLAIN_ALWAYS = "0123456789$元NT- ";
const headText = (item) => [item.title, item.seal, item.head, item.price ? `$${item.price}` : ""].filter(Boolean).join("");
const smallText = (item) => [item.sub, item.foot, item.strip, item.script ? "" : item.en, ...(item.side ?? []), ...(item.items ?? []), ...(item.lines ?? []), ...(item.rows ?? []).flat()].filter(Boolean).join("");
const unique = (text) => [...new Set(text)].sort().join("");

export function textsByFont() {
  const heads = ALL.reduce((map, item) => ({ ...map, [item.font]: (map[item.font] ?? "") + headText(item) }), {});
  const plain = ALL.map(smallText).join("") + PLAIN_ALWAYS + PLATE_WORDS + (heads.pixel ?? "");
  const latin = ALL.filter((item) => item.en && !item.script).map((item) => item.en.replace(/[^\x20-\x7e]/g, "")).join("") + PLAIN_ALWAYS.replace("元", "");
  const script = ALL.filter((item) => item.script).map((item) => item.en).join("");
  const { pixel: _shared, ...own } = heads;
  const spray = ALL.filter((item) => item.make === "spray" || item.lay === "menu" || item.lay === "notice").reduce((map, item) => ({ ...map, [item.font]: (map[item.font] ?? "") + smallText(item) }), {});
  const merged = Object.fromEntries(Object.entries(own).map(([key, text]) => [key, text + (spray[key] ?? "")]));
  return Object.fromEntries(Object.entries({ ...merged, plain, latin, script }).map(([key, text]) => [key, unique(text)]));
}
