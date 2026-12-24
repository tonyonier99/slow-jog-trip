import { openLoading } from "./boot/loadingScreen.js";
import { showBackdrop } from "./boot/backdrop.js";
import { keepChoice, QUALITY, QUALITY_KEY, QUALITY_SOURCE } from "./quality.js";
import { choiceOf, drawQualityChoices } from "./qualityChoices.js";

const STORAGE_TROUBLE = "這個瀏覽器不允許儲存設定，畫質沒辦法換";
const byId = (id) => document.getElementById(id);

function reload() {
  const next = new URL(window.location.href);
  next.searchParams.delete(QUALITY_KEY);
  if (next.href === window.location.href) window.location.reload();
  else window.location.assign(next);
}

export function createQualityPanel(report, city) {
  const now = choiceOf({ source: QUALITY_SOURCE, tier: QUALITY });

  function pick(id) {
    drawQualityChoices(byId("quality-choices"), id, pick);
    byId("start-button").hidden = id !== now;
    byId("quality-apply-button").hidden = id === now;
    byId("quality-apply-button").onclick = () => apply(id);
  }

  async function apply(id) {
    if (!keepChoice(id)) return report(STORAGE_TROUBLE);
    await showBackdrop(city);
    openLoading(city).building(null);
    return reload();
  }

  pick(now);
}
