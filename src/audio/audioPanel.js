import { AUDIO } from "./audioConfig.js";

function chips(container, items, isOn, onPick) {
  container.replaceChildren(
    ...items.map((item) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = item.label;
      button.dataset.id = item.id;
      button.classList.toggle("selected", isOn(item));
      button.setAttribute("aria-pressed", String(isOn(item)));
      button.addEventListener("click", () => onPick(item));
      return button;
    }),
  );
}

export function createAudioPanel(audio, startScenic) {
  let scenic = startScenic;
  const dot = document.getElementById("beat-dot");
  const tempos = AUDIO.tempos.map((bpm) => ({ id: bpm, label: String(bpm) }));

  function draw() {
    const settings = audio.settings();
    chips(document.getElementById("sound-choices"), AUDIO.switches, (item) => settings[item.id], (item) => change({ [item.id]: !settings[item.id] }));
    chips(document.getElementById("backdrop-choices"), AUDIO.backdrops, (item) => item.id === (scenic && settings.backdrop === "music" ? "ambient" : settings.backdrop), (item) => change({ backdrop: item.id }));
    chips(document.getElementById("tempo-choices"), tempos, (item) => item.id === settings.bpm, (item) => change({ bpm: item.id }));
    document.getElementById("tempo-row").hidden = !settings.beat;
    dot.hidden = !settings.beat;
  }

  function change(changes) {
    audio.set(changes);
    audio.unlock();
    draw();
  }

  AUDIO.unlockOn.forEach((type) => window.addEventListener(type, () => audio.unlock()));
  audio.listenBeat(() => dot.animate([{ opacity: 1, transform: "scale(1.5)" }, { opacity: 0.25, transform: "scale(1)" }], { duration: AUDIO.flashMs, easing: "ease-out" }));
  draw();
  return (nowScenic) => {
    scenic = nowScenic;
    draw();
  };
}
