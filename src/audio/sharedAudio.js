import { showNotice } from "../notices.js";
import { AUDIO } from "./audioConfig.js";
import { createAudio } from "./audioEngine.js";

const voiceOf = (button) => button.dataset.sound ?? (button.classList.contains("poster") ? "pick" : "tap");

function openAudio() {
  const audio = createAudio(showNotice);
  AUDIO.unlockOn.forEach((type) => window.addEventListener(type, audio.unlock));
  document.addEventListener("click", ({ target }) => {
    const button = target.closest?.("button, a");
    if (button && voiceOf(button) !== "none") audio.press(voiceOf(button));
  }, true);
  return audio;
}

let shared = null;
export const sharedAudio = () => (shared ??= openAudio());
