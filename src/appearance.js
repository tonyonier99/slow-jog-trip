import { CREDITS, FIRST_PERSON, PEOPLE, VIEWS } from "./config.js";
import { drawWardrobe } from "./wardrobeView.js";

const VIEW_KEY = "view";
const BODY_KEY = "firstPersonBody";
const LOOK_KEY = "look";
const WEAR_KEY = "wear";

const STORAGE_TROUBLE = "這個瀏覽器不允許儲存設定，重新整理後視角與服裝會回到預設";
const WEAR_TROUBLE = "先前存的服裝顏色讀不出來，已改用原色";
const PAUSE_LABELS = Object.freeze({ view: Object.freeze({ third: "換成第一人稱", first: "換成第三人稱" }), body: Object.freeze({ shown: "收起身體", hidden: "露出身體" }) });

function recall(key, report) {
  try {
    return localStorage.getItem(key);
  } catch {
    report(STORAGE_TROUBLE);
    return null;
  }
}

function remember(key, value, report) {
  try {
    localStorage.setItem(key, value);
  } catch {
    report(STORAGE_TROUBLE);
  }
}

function buttons(container, items, selectedId, onPick) {
  container.replaceChildren(
    ...items.map((item) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = item.label;
      button.classList.toggle("selected", item.id === selectedId);
      button.addEventListener("click", () => onPick(item.id));
      return button;
    }),
  );
}

function creditLine({ item, author, license, url }) {
  const line = document.createElement("li");
  const link = document.createElement("a");
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = item;
  line.append(link, `｜${author}｜${license}`);
  return line;
}

function parsedWear(raw, report) {
  try {
    return JSON.parse(raw);
  } catch {
    report(WEAR_TROUBLE);
    return null;
  }
}

function recallWear(report) {
  const { parts, colors } = PEOPLE.tint;
  const raw = recall(WEAR_KEY, report);
  const saved = raw === null ? null : parsedWear(raw, report);
  return Object.fromEntries(parts.filter((part) => colors[part].includes(saved?.[part])).map((part) => [part, saved[part]]));
}

const without = (colors, part) => Object.fromEntries(Object.entries(colors).filter(([key]) => key !== part));

export function createAppearance(onChange, onTrouble) {
  const reported = new Set();
  const report = (message) => {
    if (reported.has(message)) return;
    reported.add(message);
    onTrouble(message);
  };
  let wardrobe = [];
  let state = {
    view: recall(VIEW_KEY, report) === "third" ? "third" : "first",
    body: recall(BODY_KEY, report) === "shown" ? "shown" : "hidden",
    look: null,
    colors: recallWear(report),
  };

  const drawPauseButtons = ({ view, body }) => {
    const [viewButton, bodyButton] = [document.getElementById("pause-view-button"), document.getElementById("pause-body-button")];
    viewButton.textContent = PAUSE_LABELS.view[view];
    bodyButton.textContent = PAUSE_LABELS.body[body];
    bodyButton.hidden = view !== "first";
  };

  const wearing = (look) => ({ ...state, look, colors: look === state.look ? state.colors : {} });

  function draw() {
    buttons(document.getElementById("view-choices"), VIEWS, state.view, (view) => set({ ...state, view }));
    document.getElementById("body-row").hidden = state.view !== "first";
    drawPauseButtons(state);
    buttons(document.getElementById("body-choices"), FIRST_PERSON.bodies, state.body, (body) => set({ ...state, body }));
    drawWardrobe({
      wardrobe,
      look: state.look,
      colors: state.colors,
      onLook: (id) => set(wearing(wardrobe.find((entry) => entry.id === id))),
      onColor: (part, color) => set({ ...state, colors: color ? { ...state.colors, [part]: color } : without(state.colors, part) }),
      onTrouble: report,
    });
  }

  function set(next) {
    state = next;
    remember(VIEW_KEY, state.view, report);
    remember(BODY_KEY, state.body, report);
    remember(WEAR_KEY, JSON.stringify(state.colors), report);
    if (state.look) remember(LOOK_KEY, state.look.id, report);
    draw();
    onChange(state);
  }

  function step() {
    if (wardrobe.length === 0) return;
    set(wearing(wardrobe[(wardrobe.indexOf(state.look) + 1) % wardrobe.length]));
  }

  document.getElementById("credit-list").replaceChildren(...CREDITS.map(creditLine));
  draw();
  return {
    current: () => state,
    offer(entries) {
      wardrobe = entries;
      const saved = entries.find((entry) => entry.id === recall(LOOK_KEY, report));
      set({ ...state, look: saved ?? entries[0] ?? null, colors: saved ? state.colors : {} });
    },
    toggleView: () => set({ ...state, view: state.view === "third" ? "first" : "third" }),
    toggleBody: () => set({ ...state, body: state.body === "shown" ? "hidden" : "shown" }),
    nextOutfit: step,
  };
}
