import { SESSION } from "../session/sessionConfig.js";
import { megabytes } from "./sizeText.js";

const byId = (id) => document.getElementById(id);
const labelOf = (city) => SESSION.scenes.find((scene) => scene.id === city)?.label ?? city;
const dayOf = (ms) => new Date(ms).toLocaleDateString("zh-TW", { month: "numeric", day: "numeric" });

function armedButton(button, label, onConfirm) {
  button.type = "button";
  button.textContent = label;
  button.classList.remove("armed");
  button.onclick = () => {
    if (!button.classList.contains("armed")) {
      button.classList.add("armed");
      button.textContent = "確定刪除";
      return;
    }
    button.disabled = true;
    onConfirm().finally(() => { button.disabled = false; });
  };
  return button;
}

function row(packs, { city, usedAt, releases }) {
  const line = document.createElement("div");
  line.className = "ticket kept";
  const name = Object.assign(document.createElement("span"), { className: "name", textContent: labelOf(city) });
  const caption = Object.assign(document.createElement("span"), { className: "caption", textContent: `${megabytes(releases)}・上次玩 ${dayOf(usedAt)}` });
  const button = armedButton(document.createElement("button"), "刪除", () => packs.remove(city).then(() => drawStorage(packs)));
  line.append(name, caption, button);
  return line;
}

export function drawStorage(packs) {
  byId("storage-total").textContent = packs.bytesKept() === 0 ? "沒有下載的地圖" : `共 ${megabytes(packs.bytesKept())}`;
  byId("storage-list").replaceChildren(...packs.installed().map((entry) => row(packs, entry)));
  const clear = armedButton(byId("storage-clear-button"), "全部刪除", () => packs.clear().then(() => drawStorage(packs)));
  clear.hidden = packs.bytesKept() === 0;
}
