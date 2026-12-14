import { PEOPLE } from "./config.js";
import { wearable } from "./people/tint.js";

const { labels, colors: palette, names, original } = PEOPLE.tint;
const THUMB_TROUBLE = "有服裝縮圖載入失敗，仍可用名稱選擇";

function lookCard(entry, selected, onPick, onTrouble) {
  const button = document.createElement("button");
  button.type = "button";
  button.classList.toggle("selected", selected);
  const picture = document.createElement("img");
  picture.src = PEOPLE.folder + entry.thumb;
  picture.alt = "";
  picture.loading = "lazy";
  picture.addEventListener("error", () => {
    picture.hidden = true;
    onTrouble(THUMB_TROUBLE);
  });
  const name = document.createElement("span");
  name.textContent = entry.label;
  button.append(picture, name);
  button.addEventListener("click", () => onPick(entry.id));
  return button;
}

function swatch(color, label, selected, onPick) {
  const button = document.createElement("button");
  button.type = "button";
  button.title = label;
  button.setAttribute("aria-label", label);
  button.setAttribute("aria-pressed", String(selected));
  button.style.background = color;
  button.classList.toggle("selected", selected);
  button.addEventListener("click", onPick);
  return button;
}

function wearRow(part, entry, chosen, onPick) {
  const row = document.createElement("div");
  row.className = "wear-row";
  const name = document.createElement("span");
  name.textContent = labels[part];
  const keep = swatch(entry.tint[part], original, !chosen, () => onPick(part, null));
  keep.classList.add("original");
  const swatches = document.createElement("div");
  swatches.append(keep, ...palette[part].map((color) => swatch(color, names[color], color === chosen, () => onPick(part, color))));
  row.append(name, swatches);
  return row;
}

export function drawWardrobe({ wardrobe, look, colors, onLook, onColor, onTrouble }) {
  document.getElementById("outfit-choices").replaceChildren(...wardrobe.map((entry) => lookCard(entry, entry.id === look?.id, onLook, onTrouble)));
  const rows = look ? wearable(look).map((part) => wearRow(part, look, colors[part], onColor)) : [];
  document.getElementById("wear-choices").replaceChildren(...rows);
}
