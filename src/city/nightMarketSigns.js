import { hash } from "./planMath.js";
import { createSignMaterial, createSignPanels, writerOf } from "./signs/signPanels.js";
import { PLACED_ONLY } from "./signs/signPlaces.js";
import { signSheet } from "./signs/signSheet.js";

// 規則見 docs/技術規範.md 第 9 節第 60、201 條：店名全是虛構的；一種圖集一個材質，輪流取用讓同一塊不會連著出現。
const lerp = ([low, high], share) => low + (high - low) * share;

export function createMarketSigns({ fade, lit }) {
  const { texture, cells } = signSheet();
  const material = createSignMaterial(texture);
  const free = ({ title }) => !PLACED_ONLY.includes(title);
  const picks = {
    boards: cells.boards.filter(free),
    long: cells.long.filter(free),
    blades: cells.blades.filter(free),
    small: cells.small.filter(({ make }) => make === "lightbox"),
    cloths: cells.small.filter(({ make }) => make === "cloth"),
    menus: cells.posters.filter(({ make }) => make === "board" || make === "chalk"),
    notes: cells.posters.filter(({ make }) => make === "paper" || make === "glass"),
    valances: cells.strips.filter(({ make }) => make === "cloth"),
    leds: cells.strips.filter(({ make }) => make === "led"),
  };
  const looks = (salt) => {
    const shade = lerp(fade, hash(salt, 281));
    const warm = 1 + (hash(salt, 282) - 0.5) * 0.06;
    return { tone: [shade * warm, shade, shade / warm], lit: hash(salt, 283) < lit.dead ? 0 : lerp(lit.level, hash(salt, 284)) };
  };
  const pick = (name, salt) => ({ cell: picks[name][Math.floor(hash(salt, 263) * picks[name].length)], ...looks(salt) });
  const turn = (name, count, salt) => ({ cell: picks[name][(count * 7) % picks[name].length], ...looks(salt) });
  const all = Object.values(cells).flat();
  const named = (title, salt) => ({ cell: all.find((cell) => cell.title === title), ...looks(salt) });
  const road = (name) => cells.plates.find(({ art, title }) => art === "road" && title === name);
  return Object.freeze({ material, truss: cells.truss, pick, turn, named, road });
}

export function createSignParts(signs) {
  const panels = createSignPanels();
  return Object.freeze({ write: writerOf(panels), panels, signs });
}
