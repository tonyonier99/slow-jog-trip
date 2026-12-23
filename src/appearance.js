import { CREDITS, FIRST_PERSON, PEOPLE, VIEWS } from "./config.js";
import { CLOSET } from "./closet/closetConfig.js";
import { codeOf, outfitFrom, personaOf, randomOutfit } from "./people/persona.js";
import { randomWear } from "./people/tint.js";

const VIEW_KEY = "view";
const BODY_KEY = "firstPersonBody";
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
const NOTHING = Object.freeze({ pieces: null, wholes: Object.freeze([]) });

export function createAppearance(onChange, onTrouble) {
  const reported = new Set();
  const report = (message) => {
    if (reported.has(message)) return;
    reported.add(message);
    onTrouble(message);
  };
  let parts = NOTHING;
  let onDraw = () => {};
  let state = {
    view: recall(VIEW_KEY, report) === "third" ? "third" : "first",
    body: recall(BODY_KEY, report) === "shown" ? "shown" : "hidden",
    outfit: null,
    look: null,
    colors: recallWear(report),
  };

  const drawPauseButtons = ({ view, body }) => {
    const [viewButton, bodyButton] = [document.getElementById("pause-view-button"), document.getElementById("pause-body-button")];
    viewButton.textContent = PAUSE_LABELS.view[view];
    bodyButton.textContent = PAUSE_LABELS.body[body];
    bodyButton.hidden = view !== "first";
  };

  function draw() {
    buttons(document.getElementById("view-choices"), VIEWS, state.view, (view) => set({ ...state, view }));
    document.getElementById("body-row").hidden = state.view !== "first";
    drawPauseButtons(state);
    buttons(document.getElementById("body-choices"), FIRST_PERSON.bodies, state.body, (body) => set({ ...state, body }));
    onDraw(state);
  }

  function set(next) {
    state = next;
    remember(VIEW_KEY, state.view, report);
    remember(BODY_KEY, state.body, report);
    remember(WEAR_KEY, JSON.stringify(state.colors), report);
    if (state.outfit) remember(CLOSET.key, codeOf(state.outfit), report);
    draw();
    onChange(state);
  }

  function dress(outfit, colors) {
    const look = personaOf(outfit, parts);
    if (look) set({ ...state, outfit, look, colors: colors ?? (outfit.clothes === state.outfit?.clothes ? state.colors : {}) });
  }

  function surprise(gender) {
    const outfit = randomOutfit(parts, Math.random, gender);
    dress(outfit, randomWear(personaOf(outfit, parts), Math.random));
  }

  document.getElementById("credit-list").replaceChildren(...CREDITS.map(creditLine));
  draw();
  return {
    current: () => state,
    offer(offered) {
      parts = offered;
      const saved = outfitFrom(recall(CLOSET.key, report));
      if (personaOf(saved, parts)) dress(saved, state.colors);
      else surprise();
    },
    parts: () => parts,
    watch(listener) {
      onDraw = listener;
      draw();
    },
    dress,
    surprise,
    paint: (part, color) => set({ ...state, colors: color ? { ...state.colors, [part]: color } : without(state.colors, part) }),
    toggleView: () => set({ ...state, view: state.view === "third" ? "first" : "third" }),
    toggleBody: () => set({ ...state, body: state.body === "shown" ? "hidden" : "shown" }),
    nextOutfit: () => state.look && surprise(state.look.gender),
  };
}
