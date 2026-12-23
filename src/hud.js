import { ACTIVITY, HUD, STEERING } from "./config.js";

const KMH_PER_METER_PER_SECOND = 3.6;
const byId = (id) => document.getElementById(id);
const percent = (offsetDeg) => 50 - (offsetDeg / HUD.offsetBarRangeDeg) * 50;

export function setupOffsetBar() {
  const zone = byId("dead-zone");
  zone.style.left = `${percent(STEERING.deadZoneDeg)}%`;
  zone.style.width = `${percent(-STEERING.deadZoneDeg) - percent(STEERING.deadZoneDeg)}%`;
}

export function showStatus(message) {
  byId("status").textContent = message;
  byId("status").hidden = message === "";
}

export function showTierNote(text) {
  if (byId("tier-note").textContent !== text) byId("tier-note").textContent = text;
}

export function showNotice(message) {
  const list = byId("notices");
  if ([...list.children].some((item) => item.dataset.message === message)) return;
  const item = document.createElement("button");
  const text = document.createElement("span");
  const close = document.createElement("span");
  item.type = "button";
  item.className = "notice";
  item.dataset.message = message;
  text.textContent = message;
  close.className = "notice-close";
  close.textContent = "關閉";
  item.append(text, close);
  item.addEventListener("click", () => item.remove());
  list.append(item);
  while (list.children.length > HUD.maxNotices) list.firstElementChild.remove();
}

export function showStats({ cadence, mode, speed, steps, distance, elapsedSeconds, fps, detect, offset }) {
  byId("cadence").textContent = Math.round(cadence);
  byId("speed").textContent = (speed * KMH_PER_METER_PER_SECOND).toFixed(1);
  const label = ACTIVITY.labels[mode] ? `${ACTIVITY.labels[mode]}・步／分` : "步／分";
  if (byId("cadence-mode").textContent !== label) byId("cadence-mode").textContent = label;
  byId("steps").textContent = Math.floor(steps);
  byId("distance").textContent = distance.toFixed(1);
  byId("time").textContent = formatTime(elapsedSeconds);
  byId("fps").textContent = Math.round(fps);
  byId("detect").textContent = `${Math.round(detect.ms)}×${Math.round(detect.perSecond)}${HUD.detectWhere[detect.where]}`;
  const clamped = Math.max(-HUD.offsetBarRangeDeg, Math.min(HUD.offsetBarRangeDeg, offset));
  byId("offset-dot").style.left = `${percent(clamped)}%`;
}

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.floor(totalSeconds % 60);
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export function createDetectMeter() {
  let spent = 0;
  let count = 0;
  let windowStart = performance.now();
  let shown = Object.freeze({ ms: 0, perSecond: 0 });
  return {
    add(ms) {
      spent += ms;
      count += 1;
    },
    read(nowMs) {
      if (nowMs - windowStart < HUD.fpsWindowMs) return shown;
      shown = Object.freeze({ ms: count > 0 ? spent / count : 0, perSecond: (count * 1000) / (nowMs - windowStart) });
      spent = 0;
      count = 0;
      windowStart = nowMs;
      return shown;
    },
  };
}

export function createFpsCounter() {
  let frames = 0;
  let windowStart = performance.now();
  let fps = 0;
  return (nowMs) => {
    frames += 1;
    if (nowMs - windowStart >= HUD.fpsWindowMs) {
      fps = (frames * 1000) / (nowMs - windowStart);
      frames = 0;
      windowStart = nowMs;
    }
    return fps;
  };
}
