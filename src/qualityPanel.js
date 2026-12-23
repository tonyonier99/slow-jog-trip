import { AUTO, keepChoice, QUALITY, QUALITY_KEY, QUALITY_SOURCE, QUALITY_TIERS } from "./quality.js";

const STORAGE_TROUBLE = "這個瀏覽器不允許儲存設定，畫質沒辦法換";
const AUTO_SOURCES = Object.freeze(["learned", "guess"]);
const CHOICES = Object.freeze([Object.freeze({ id: AUTO, label: "自動" }), ...QUALITY_TIERS.map(({ tier, label }) => Object.freeze({ id: tier, label }))]);

const chosenNow = () => (AUTO_SOURCES.includes(QUALITY_SOURCE) ? AUTO : QUALITY.tier);

// 網址上的畫質優先於存的選擇，所以換畫質時要一起拿掉，不然重新載入後沒有變。
function reload() {
  const next = new URL(window.location.href);
  next.searchParams.delete(QUALITY_KEY);
  if (next.href === window.location.href) window.location.reload();
  else window.location.assign(next);
}

export function createQualityPanel(report) {
  const choose = (id) => {
    if (id === chosenNow()) return;
    if (!keepChoice(id)) {
      report(STORAGE_TROUBLE);
      return;
    }
    reload();
  };
  document.getElementById("quality-choices").replaceChildren(
    ...CHOICES.map(({ id, label }) => {
      const button = document.createElement("button");
      const selected = id === chosenNow();
      button.type = "button";
      button.textContent = label;
      button.classList.toggle("selected", selected);
      button.setAttribute("aria-pressed", String(selected));
      button.addEventListener("click", () => choose(id));
      return button;
    }),
  );
}
