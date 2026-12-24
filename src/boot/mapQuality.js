import { choiceOf, drawQualityChoices } from "../qualityChoices.js";
import { chosenHere, forgetCrash, keepChoice, QUALITY_KEY } from "../qualityTiers.js";

function keep(id) {
  const next = new URL(window.location.href);
  if (keepChoice(id)) next.searchParams.delete(QUALITY_KEY);
  else next.searchParams.set(QUALITY_KEY, id);
  window.history.replaceState(null, "", next);
  forgetCrash();
}

export function openMapQuality(onChange) {
  function draw() {
    drawQualityChoices(document.getElementById("map-quality"), choiceOf(chosenHere()), (id) => {
      keep(id);
      draw();
      onChange();
    });
  }
  draw();
}
