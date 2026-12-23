import { drawCloset } from "../wardrobeView.js";
import { showPanel } from "../session/screens.js";
import { CLOSET, GEAR, PORTRAIT } from "./closetConfig.js";
import { openArea, shotAfter } from "./portrait.js";

const byId = (id) => document.getElementById(id);
const PANEL = "closet";
const BARE = Object.freeze(Object.fromEntries(Object.keys(GEAR).map((slot) => [slot, null])));

function summaryOf({ look, outfit }) {
  const gear = Object.entries(outfit.gear).filter(([, worn]) => worn).map(([slot, { item }]) => GEAR[slot].items[item]);
  return [look.label, ...gear].join("・");
}

export function createCloset(appearance, onTrouble) {
  let tab = CLOSET.tabs[0].id;
  let turn = PORTRAIT.turn;
  let shot = null;
  let dragFrom = null;
  const others = new Map();
  const isOpen = () => document.body.dataset.panel === PANEL;
  const wearing = () => appearance.current().outfit;

  function pickGender(gender) {
    const { look, outfit, colors } = appearance.current();
    if (look.gender === gender) return;
    others.set(look.gender, { outfit, colors });
    const before = others.get(gender);
    if (before) appearance.dress(before.outfit, before.colors);
    else appearance.surprise(gender);
  }

  function pickClothes(clothes) {
    const { pieces } = appearance.parts();
    const body = pieces?.bodies.find((part) => part.id === clothes);
    const { face, gear } = wearing();
    const head = body ? face ?? pieces.faces.find((part) => part.gender === body.gender).id : null;
    appearance.dress(Object.freeze({ clothes, face: head, gear }));
  }

  function pickFace(face) {
    const { pieces } = appearance.parts();
    const now = wearing();
    const { gender } = pieces.faces.find((part) => part.id === face);
    const clothes = now.face ? now.clothes : pieces.bodies.find((part) => part.gender === gender).id;
    appearance.dress(Object.freeze({ ...now, clothes, face }));
  }

  const act = Object.freeze({
    gender: pickGender,
    tab(next) {
      tab = next;
      draw(appearance.current());
    },
    face: pickFace,
    clothes: pickClothes,
    paint: appearance.paint,
    gear: (slot, worn) => appearance.dress(Object.freeze({ ...wearing(), gear: Object.freeze({ ...BARE, ...wearing().gear, [slot]: worn }) })),
  });

  function draw(state) {
    byId("closet-button").disabled = !state.look;
    if (!state.look) return;
    byId("closet-summary").textContent = summaryOf(state);
    if (isOpen()) drawCloset({ state, parts: appearance.parts(), tab, act, onTrouble });
  }

  function open() {
    showPanel(PANEL);
    [turn, shot] = [PORTRAIT.turn, null];
    byId(PANEL).scrollTop = 0;
    draw(appearance.current());
  }

  const stage = byId("stage");
  stage.addEventListener("pointerdown", (event) => {
    if (isOpen()) dragFrom = event.clientX;
  });
  window.addEventListener("pointermove", (event) => {
    if (dragFrom === null) return;
    turn += (event.clientX - dragFrom) * PORTRAIT.dragTurn;
    dragFrom = event.clientX;
  });
  ["pointerup", "pointercancel"].forEach((name) => window.addEventListener(name, () => { dragFrom = null; }));
  byId("closet-button").addEventListener("click", open);
  byId("closet-random-button").addEventListener("click", () => appearance.surprise(appearance.current().look.gender));
  byId("closet-done-button").addEventListener("click", () => showPanel("home"));
  appearance.watch(draw);

  return {
    isOpen,
    pose(dt) {
      shot = shotAfter(shot, tab, dt);
      return Object.freeze({ turn, shot, area: openArea(byId(PANEL).getBoundingClientRect(), window.innerWidth, window.innerHeight) });
    },
  };
}
