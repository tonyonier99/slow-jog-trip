import { SESSION } from "../session/sessionConfig.js";
import { showPanel } from "../session/screens.js";
import { clearBackdrop } from "./backdrop.js";
import { LOADING_BAR, MOTION, PACKS, SETUP_WORDS } from "./bootConfig.js";
import { keepPace, paceOf } from "./buildPace.js";
import { progressText } from "./sizeText.js";

const byId = (id) => document.getElementById(id);
const touch = () => window.matchMedia("(pointer: coarse)").matches;

export function openLoading(city, play) {
  const scene = SESSION.scenes.find(({ id }) => id === city);
  let shown = 0;
  const reach = (share) => {
    shown = Math.max(shown, Math.min(LOADING_BAR.most, share));
    byId("download-bar").style.transform = `scaleX(${shown})`;
  };
  const trouble = (message) => {
    byId("download-error").textContent = message ?? "";
    ["download-error", "download-retry-button"].forEach((id) => { byId(id).hidden = !message; });
    byId("download-note").hidden = Boolean(message);
    byId("download").classList.toggle("stopped", Boolean(message));
  };
  byId("download-name").textContent = scene?.label ?? city;
  byId("download-caption").textContent = scene?.caption ?? "";
  byId("download-note").textContent = "";
  byId("setup-steps").hidden = play !== "jog";
  byId("setup-place").textContent = SETUP_WORDS[touch() ? "touch" : "wide"];
  byId("download-bar").style.transitionDuration = "";
  trouble(null);
  reach(0);
  showPanel("download");

  function downloading({ done, total, startedAt }) {
    reach((done / total) * LOADING_BAR.download);
    byId("download-note").textContent = `下載中 ${progressText({ done, total, elapsedMs: performance.now() - startedAt, afterMs: PACKS.estimateAfterMs })}`;
  }

  function building(place) {
    const startedAt = performance.now();
    byId("download-note").textContent = "載入街景中";
    byId("download-bar").style.transitionDuration = `${Math.round(paceOf(place))}ms`;
    reach(LOADING_BAR.most);
    return () => keepPace(place, performance.now() - startedAt);
  }

  return Object.freeze({ downloading, building, trouble });
}

export function raiseCurtain() {
  document.body.dataset.curtain = "up";
  setTimeout(clearBackdrop, MOTION.liftMs);
}
