import { KEYBOARD } from "./config.js";

export function createKeyboard() {
  const held = new Set();
  const pressed = new Set();
  window.addEventListener("keydown", (event) => {
    if (event.repeat || event.target instanceof HTMLInputElement) return;
    held.add(event.code);
    pressed.add(event.code);
  });
  window.addEventListener("keyup", (event) => held.delete(event.code));
  window.addEventListener("blur", () => held.clear());

  const strolling = () => held.has("ShiftLeft") || held.has("ShiftRight");

  return {
    isActive: () => held.has("ArrowUp") || held.has("ArrowLeft") || held.has("ArrowRight"),
    cadence: () => (!held.has("ArrowUp") ? 0 : strolling() ? KEYBOARD.simulatedWalkCadence : KEYBOARD.simulatedCadence),
    mode: () => (strolling() ? "walk" : "jog"),
    offset: () =>
      (held.has("ArrowLeft") ? KEYBOARD.simulatedOffsetDeg : 0) -
      (held.has("ArrowRight") ? KEYBOARD.simulatedOffsetDeg : 0),
    consume: (code) => pressed.delete(code),
    isHeld: (code) => held.has(code),
  };
}
