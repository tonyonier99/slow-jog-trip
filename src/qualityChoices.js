import { AUTO, QUALITY_TIERS } from "./qualityTiers.js";

const AUTO_SOURCES = Object.freeze(["learned", "guess"]);
const CHOICES = Object.freeze([Object.freeze({ id: AUTO, label: "自動" }), ...QUALITY_TIERS.map(({ tier, label }) => Object.freeze({ id: tier, label }))]);

export const choiceOf = ({ source, tier }) => (AUTO_SOURCES.includes(source) ? AUTO : tier.tier);

export function drawQualityChoices(container, picked, onPick) {
  container.replaceChildren(
    ...CHOICES.map(({ id, label }) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = label;
      button.classList.toggle("selected", id === picked);
      button.setAttribute("aria-pressed", String(id === picked));
      button.addEventListener("click", () => onPick(id));
      return button;
    }),
  );
}
