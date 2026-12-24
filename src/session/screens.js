import { SESSION } from "./sessionConfig.js";

const PANELS = Object.freeze(["title", "mode", "maps", "download", "storage", "home", "closet", "guide", "ready", "countdown", "pause", "summary", "records", "record"]);
const CHART = Object.freeze({ width: 480, height: 110, floor: 90, ceiling: 240 });
const SVG_NS = "http://www.w3.org/2000/svg";
const END_TITLES = Object.freeze({ goal: "達標了！", idle: "這一場結束了", manual: "這一場結束了" });
const END_REASONS = Object.freeze({ goal: "", idle: "停下太久，自動結束", manual: "" });

const byId = (id) => document.getElementById(id);
const labelOf = (list, id) => list.find((item) => item.id === id)?.label ?? id;

export function formatDuration(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.floor(totalSeconds % 60);
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

const METRES_PER_KM = 1000;
const SECONDS_PER_HOUR = 3600;
export const formatDistance = (meters) => (meters >= METRES_PER_KM ? `${(meters / METRES_PER_KM).toFixed(2)} 公里` : `${Math.round(meters)} 公尺`);

export function distanceCell(name, meters) {
  const [amount, unit] = formatDistance(meters).split(" ");
  return [`${name}（${unit}）`, amount];
}

export function showPanel(name) {
  PANELS.forEach((id) => {
    byId(id).hidden = id !== name;
  });
  document.body.dataset.panel = name ?? "none";
}

function choiceButtons(container, items, selectedId, onPick) {
  container.replaceChildren(
    ...items.map((item) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = item.label;
      button.classList.toggle("selected", item.id === selectedId);
      button.addEventListener("click", () => onPick(item.id));
      return button;
    }),
  );
}

export function showPlay(playId) {
  document.body.dataset.play = playId ?? "none";
  const play = SESSION.plays.find((item) => item.id === playId);
  if (play) byId("start-button").textContent = play.startLabel;
}

export function renderHome(choice, onChange, onMapChange, starts) {
  byId("start-row").hidden = starts.length === 0;
  choiceButtons(byId("start-choices"), starts, choice.startId, (startId) => onChange({ ...choice, startId }));
  byId("place-name").textContent = labelOf(SESSION.scenes, choice.sceneId);
  byId("place-play").textContent = choice.playId ? labelOf(SESSION.plays, choice.playId) : "";
  byId("place-button").onclick = onMapChange;
  choiceButtons(byId("time-choices"), SESSION.times, choice.timeId, (timeId) => onChange({ ...choice, timeId }));
  choiceButtons(byId("goal-choices"), SESSION.goals, choice.goalId, (goalId) => onChange({ ...choice, goalId }));
}

export const showCountdown = (secondsLeft) => {
  byId("countdown-number").textContent = Math.ceil(secondsLeft);
};

export function showCheer(visible, goal) {
  const box = byId("cheer");
  if (box.hidden === !visible) return;
  box.hidden = !visible;
  if (visible) byId("cheer-title").textContent = `達標了！${goal.label}`;
}

export const showPauseReason = (autoPaused, reached) => {
  document.body.dataset.autoPause = String(autoPaused);
  byId("pause-title").textContent = autoPaused ? `${reached ? "達標了！" : ""}先停一下，計時暫停中` : "已暫停";
  byId("pause-note").textContent = autoPaused ? "畫面照常跟著你動，繼續跑就會自動接著計時" : "";
};

export function cadenceChart(series) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", `0 0 ${CHART.width} ${CHART.height}`);
  if (series.length < 2) return svg;
  const points = series.map((value, index) => {
    const x = (index / (series.length - 1)) * CHART.width;
    const share = (Math.min(CHART.ceiling, Math.max(CHART.floor, value)) - CHART.floor) / (CHART.ceiling - CHART.floor);
    return `${x.toFixed(1)},${(CHART.height - share * CHART.height).toFixed(1)}`;
  });
  const line = document.createElementNS(SVG_NS, "polyline");
  line.setAttribute("points", points.join(" "));
  svg.append(line);
  return svg;
}

export function statCells(container, pairs) {
  container.replaceChildren(
    ...pairs.map(([label, value]) => {
      const cell = document.createElement("div");
      const strong = document.createElement("strong");
      const small = document.createElement("small");
      strong.textContent = value;
      small.textContent = label;
      cell.append(strong, small);
      return cell;
    }),
  );
}

const averageSpeed = ({ distanceMeters, activeSeconds }) => (activeSeconds > 0 ? (distanceMeters / METRES_PER_KM / activeSeconds) * SECONDS_PER_HOUR : 0);

export const cellsOf = (record) => [
  ["時間", formatDuration(record.activeSeconds)],
  ["步數", record.steps.toLocaleString("zh-TW")],
  distanceCell("距離", record.distanceMeters),
  ["平均步頻", `${record.averageCadence}`],
  ["最高步頻", `${record.maxCadence}`],
  ["平均時速（公里）", averageSpeed(record).toFixed(1)],
];

export function renderSummary(record, endReason, saveMessage) {
  byId("summary-title").textContent = END_TITLES[endReason];
  byId("summary-reason").textContent = END_REASONS[endReason];
  statCells(byId("summary-stats"), cellsOf(record));
  byId("summary-chart").replaceChildren(cadenceChart(record.cadenceSeries));
  byId("summary-saved").textContent = saveMessage;
}
