import { CLOSET, GEAR } from "./closet/closetConfig.js";
import { PEOPLE } from "./config.js";
import { tonesOf } from "./people/carryConfig.js";
import { wearable } from "./people/tint.js";

const { labels, colors: palette, names, original } = PEOPLE.tint;
const THUMB_TROUBLE = "有造型縮圖載入失敗，仍可點選";
const hexOf = (tone) => `#${tone.toString(16).padStart(6, "0")}`;

function thumbCard({ file, label, shown }, selected, onPick, onTrouble) {
  const button = document.createElement("button");
  button.type = "button";
  button.classList.toggle("selected", selected);
  button.setAttribute("aria-label", label);
  button.setAttribute("aria-pressed", String(selected));
  const picture = document.createElement("img");
  picture.src = PEOPLE.folder + file;
  picture.alt = "";
  picture.loading = "lazy";
  picture.addEventListener("error", () => {
    picture.hidden = true;
    onTrouble(THUMB_TROUBLE);
  });
  button.append(picture);
  if (shown) {
    const name = document.createElement("span");
    name.textContent = label;
    button.append(name);
  }
  button.addEventListener("click", onPick);
  return button;
}

function grid(cards, className) {
  const box = document.createElement("div");
  box.className = className;
  box.replaceChildren(...cards);
  return box;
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

function swatchRow(label, swatches) {
  const row = document.createElement("div");
  row.className = "wear-row";
  const name = document.createElement("span");
  name.textContent = label;
  const box = document.createElement("div");
  box.append(...swatches);
  row.append(name, box);
  return row;
}

function wearRow(part, look, chosen, onPaint) {
  const keep = swatch(look.tint[part], original, !chosen, () => onPaint(part, null));
  keep.classList.add("original");
  return swatchRow(labels[part], [keep, ...palette[part].map((color) => swatch(color, names[color], color === chosen, () => onPaint(part, color)))]);
}

function choiceRow(items, selected, onPick) {
  return grid(items.map(({ id, label }) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.classList.toggle("selected", id === selected);
    button.setAttribute("aria-pressed", String(id === selected));
    button.addEventListener("click", () => onPick(id));
    return button;
  }), "choices");
}

function heading(text) {
  const title = document.createElement("h2");
  title.textContent = text;
  return title;
}

const views = Object.freeze({
  face({ state, parts, act, onTrouble }) {
    const faces = (parts.pieces?.faces ?? []).filter((face) => face.gender === state.look.gender);
    return [grid(faces.map((face, index) => thumbCard({ file: `${CLOSET.faceThumb}${face.id}.jpg`, label: `第 ${index + 1} 款` }, face.id === state.outfit.face, () => act.face(face.id), onTrouble)), "looks faces")];
  },
  clothes({ state, parts, act, onTrouble }) {
    const { gender } = state.look;
    const mine = [...(parts.pieces?.bodies ?? []), ...parts.wholes].filter((entry) => entry.gender === gender);
    const cards = mine.map((entry) => thumbCard({ file: entry.thumb ?? `${CLOSET.bodyThumb}${entry.id}.jpg`, label: entry.label, shown: true }, entry.id === state.outfit.clothes, () => act.clothes(entry.id), onTrouble));
    const rows = wearable(state.look).map((part) => wearRow(part, state.look, state.colors[part], act.paint));
    return [grid(cards, "looks"), grid(rows, "wear")];
  },
  gear({ state, act }) {
    return Object.entries(GEAR).flatMap(([slot, { label, sayNone, items }]) => {
      const worn = state.outfit.gear[slot];
      const choices = [{ id: null, label: sayNone }, ...Object.entries(items).map(([id, name]) => ({ id, label: name }))];
      const tones = worn ? tonesOf(worn.item) : [];
      const colours = [...new Set(tones)].map((tone) => swatch(hexOf(tone), `第 ${tones.indexOf(tone) + 1} 色`, tone === tones[worn.tone], () => act.gear(slot, { item: worn.item, tone: tones.indexOf(tone) })));
      return [heading(label), choiceRow(choices, worn?.item ?? null, (item) => act.gear(slot, item ? { item, tone: 0 } : null)), ...(colours.length > 1 ? [grid([swatchRow("顏色", colours)], "wear")] : [])];
    });
  },
});

export function drawCloset({ state, parts, tab, act, onTrouble }) {
  document.getElementById("closet-genders").replaceChildren(...choiceRow(CLOSET.genders, state.look.gender, act.gender).childNodes);
  document.getElementById("closet-tabs").replaceChildren(...choiceRow(CLOSET.tabs, tab, act.tab).childNodes);
  const page = document.getElementById("closet-page");
  const strips = () => [...page.querySelectorAll(".looks")];
  const scrolled = page.dataset.tab === tab ? strips().map((strip) => strip.scrollLeft) : [];
  page.dataset.tab = tab;
  page.replaceChildren(...views[tab]({ state, parts, act, onTrouble }));
  strips().forEach((strip, index) => { strip.scrollLeft = scrolled[index] ?? 0; });
}
