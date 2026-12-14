import { TOGETHER } from "./netConfig.js";

export function createTogetherView() {
  const box = document.getElementById("together");
  let shown = "";
  return (names) => {
    const more = names.length > TOGETHER.namesShown ? "…" : "";
    const text = names.length === 0 ? "" : `同場真人 ${names.length} 位：${names.slice(0, TOGETHER.namesShown).join("、")}${more}`;
    if (text === shown) return;
    shown = text;
    box.textContent = text;
    box.hidden = text === "";
  };
}
