import { CRASHED_TIER, keepChoice, keepLearned, QUALITY, QUALITY_SOURCE, QUALITY_TIERS, RUNNING_KEY, tierBelow } from "./quality.js";
import { strained } from "./qualityJudge.js";

const labelOf = (id) => QUALITY_TIERS.find(({ tier }) => tier === id).label;

function mark(running) {
  try {
    if (running) window.sessionStorage.setItem(RUNNING_KEY, QUALITY.tier);
    else window.sessionStorage.removeItem(RUNNING_KEY);
  } catch {
  }
}

function keepLower() {
  if (QUALITY_SOURCE === "manual") keepChoice(QUALITY.tier);
  else if (QUALITY_SOURCE !== "address") keepLearned(strained(CRASHED_TIER, Date.now()));
}

function tellLower(report) {
  const from = labelOf(CRASHED_TIER);
  if (CRASHED_TIER === QUALITY.tier) report(`剛才網頁撐不住重開了，現在已經是最省的「${from}」畫質`);
  else report(`剛才「${from}」畫質讓網頁撐不住，已經自動換成「${QUALITY.label}」`);
}

export function guardAgainstCrash(stage, report) {
  if (CRASHED_TIER !== null) {
    keepLower();
    tellLower(report);
  }
  const lowest = tierBelow(QUALITY.tier) === QUALITY.tier;
  let falling = false;
  const onScreen = () => mark(falling || !document.hidden);
  onScreen();
  document.addEventListener("visibilitychange", onScreen);
  window.addEventListener("pageshow", onScreen);
  window.addEventListener("pagehide", () => mark(falling));
  stage.addEventListener("webglcontextlost", () => {
    if (document.hidden || falling) return;
    if (lowest) {
      report("這台裝置的顯示記憶體不夠，畫面停住了，請關掉其他分頁再重新整理");
      return;
    }
    falling = true;
    window.location.reload();
  }, true);
}
