import { QUALITY, QUALITY_KEY, QUALITY_TIERS } from "./quality.js";

const STORAGE_TROUBLE = "這個瀏覽器不允許儲存設定，畫質沒辦法換";

export function createQualityPanel(report) {
  const choose = (tier) => {
    if (tier.id === QUALITY.id) return;
    try {
      window.localStorage.setItem(QUALITY_KEY, tier.id);
    } catch {
      report(STORAGE_TROUBLE);
      return;
    }
    window.location.reload();
  };
  document.getElementById("quality-choices").replaceChildren(
    ...QUALITY_TIERS.map((tier) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = tier.label;
      button.classList.toggle("selected", tier.id === QUALITY.id);
      button.setAttribute("aria-pressed", String(tier.id === QUALITY.id));
      button.addEventListener("click", () => choose(tier));
      return button;
    }),
  );
}
