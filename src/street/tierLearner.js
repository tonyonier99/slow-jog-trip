import { LEARNING } from "../config.js";
import { judgeTier, strained } from "../qualityJudge.js";
import { keepLearned, learnedNow, QUALITY, QUALITY_SOURCE, QUALITY_TIERS, TOUCH_FIRST } from "../quality.js";

// 規則見 docs/技術規範.md 第 13 節第 9 條：量到的結果只記住，下次開啟才換級。
const AUTOMATIC = Object.freeze(["learned", "guess"]);
const SOURCES = Object.freeze({ address: "網址指定", manual: "手動", learned: "自動", guess: "自動・還沒量過" });
const labelOf = (id) => QUALITY_TIERS.find(({ tier }) => tier === id).label;
const one = (value) => value.toFixed(1);

export function createTierLearner(meter) {
  const automatic = AUTOMATIC.includes(QUALITY_SOURCE);
  let seen = null;
  let wanted = null;
  let trouble = "";
  let worn = 0;

  function keep(learned) {
    wanted = learned.tier;
    if (automatic && !keepLearned(learned)) trouble = "・存不起來";
  }

  return Object.freeze({
    learning: () => seen === null,
    look() {
      if (seen !== null) return;
      seen = meter.read();
      if (seen) keep(judgeTier({ tier: QUALITY.tier, touch: TOUCH_FIRST, seen, learned: learnedNow(), nowMs: Date.now() }));
    },
    wear(dt, struggling) {
      if (worn >= LEARNING.wornSeconds) return;
      worn = struggling ? worn + dt : 0;
      if (worn >= LEARNING.wornSeconds) keep(strained(QUALITY.tier, Date.now()));
    },
    note() {
      const found = seen ? `量到 ${Math.round(seen.fps)} 張・主程式 ${one(seen.workMs)}・整張 ${one(seen.costMs)} 毫秒` : "還在量";
      const next = wanted ? `・下次 ${labelOf(wanted)}${automatic ? "" : "（不自動換）"}` : "";
      return `${QUALITY.label}（${SOURCES[QUALITY_SOURCE]}）・${found}${next}${trouble}`;
    },
  });
}
