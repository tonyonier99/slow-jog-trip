import { AUDIO } from "../audio/audioConfig.js";
import { sharedAudio } from "../audio/sharedAudio.js";

export function openDoorSound() {
  const audio = sharedAudio();
  const switches = [...document.querySelectorAll(".music-switch")];
  const isOn = () => audio.settings().backdrop === "music";
  const draw = () => switches.forEach((button) => {
    button.textContent = isOn() ? "關掉音樂" : "打開音樂";
    button.setAttribute("aria-pressed", String(isOn()));
  });
  switches.forEach((button) => button.addEventListener("click", () => {
    audio.set({ backdrop: isOn() ? "none" : "music" });
    audio.unlock();
    draw();
  }));
  const timer = setInterval(() => { if (!audio.hum()) clearInterval(timer); }, AUDIO.waitingMs);
  draw();
  return audio;
}
