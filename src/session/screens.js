import { SESSION } from "../config.js";

const PANELS = Object.freeze(["mode", "home", "closet", "guide", "countdown", "pause", "summary", "records"]);
const CHART = Object.freeze({ width: 480, height: 110, floor: 90, ceiling: 240 });
const SVG_NS = "http://www.w3.org/2000/svg";
const END_REASONS = Object.freeze({ goal: "達成目標", idle: "停下太久，自動結束", manual: "" });

const byId = (id) => document.getElementById(id);
const labelOf = (list, id) => list.find((item) => item.id === id)?.label ?? id;

export function formatDuration(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.floor(totalSeconds % 60);
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

const formatDistance = (meters) => (meters >= 1000 ? `${(meters / 1000).toFixed(2)} 公里` : `${Math.round(meters)} 公尺`);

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

function sceneCard(scene, selected, onPick) {
  const card = document.createElement("button");
  card.type = "button";
  card.className = "ticket";
  card.disabled = !scene.available;
  card.classList.toggle("selected", selected);
  const parts = [["code", scene.code], ["name", scene.label], ["caption", scene.available ? scene.caption : "製作中"]];
  card.append(
    ...parts.map(([className, text]) => {
      const span = document.createElement("span");
      span.className = className;
      span.textContent = text;
      return span;
    }),
  );
  card.addEventListener("click", () => onPick(scene.id));
  return card;
}

export function showPlay(playId) {
  document.body.dataset.play = playId ?? "none";
  const play = SESSION.plays.find((item) => item.id === playId);
  if (play) byId("start-button").textContent = play.startLabel;
}

export function renderHome(choice, onChange, starts) {
  byId("start-row").hidden = starts.length === 0;
  choiceButtons(byId("start-choices"), starts, choice.startId, (startId) => onChange({ ...choice, startId }));
  choiceButtons(byId("play-choices"), SESSION.plays, choice.playId, (playId) => onChange({ ...choice, playId }));
  const pickScene = (sceneId) => onChange({ ...choice, sceneId });
  byId("scene-choices").replaceChildren(...SESSION.scenes.filter((scene) => scene.listed !== false).map((scene) => sceneCard(scene, scene.id === choice.sceneId, pickScene)));
  choiceButtons(byId("time-choices"), SESSION.times, choice.timeId, (timeId) => onChange({ ...choice, timeId }));
  choiceButtons(byId("goal-choices"), SESSION.goals, choice.goalId, (goalId) => onChange({ ...choice, goalId }));
}

export const showCountdown = (secondsLeft) => {
  byId("countdown-number").textContent = Math.ceil(secondsLeft);
};

export const showPauseReason = (autoPaused) => {
  document.body.dataset.autoPause = String(autoPaused);
  byId("pause-title").textContent = autoPaused ? "先停一下，計時暫停中" : "已暫停";
  byId("pause-note").textContent = autoPaused ? "畫面照常跟著你動，繼續跑就會自動接著計時" : "";
};

function cadenceChart(series) {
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

function statCells(container, pairs) {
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

export function renderSummary(record, endReason, saveMessage) {
  byId("summary-reason").textContent = END_REASONS[endReason];
  statCells(byId("summary-stats"), [
    ["時間", formatDuration(record.activeSeconds)],
    ["步數", `${record.steps}`],
    ["平均步頻", `${record.averageCadence}`],
    ["最高步頻", `${record.maxCadence}`],
    ["虛擬距離", formatDistance(record.distanceMeters)],
  ]);
  byId("summary-chart").replaceChildren(cadenceChart(record.cadenceSeries));
  byId("summary-saved").textContent = saveMessage;
}

function recordRow(record) {
  const row = document.createElement("tr");
  const started = new Date(record.startedAt);
  const cells = [
    started.toLocaleDateString("zh-TW", { month: "numeric", day: "numeric" }),
    started.toLocaleTimeString("zh-TW", { hour: "2-digit", minute: "2-digit" }),
    labelOf(SESSION.scenes, record.sceneId),
    formatDuration(record.activeSeconds),
    `${record.steps}`,
    `${record.averageCadence}`,
    formatDistance(record.distanceMeters),
  ];
  row.append(
    ...cells.map((text) => {
      const cell = document.createElement("td");
      cell.textContent = text;
      return cell;
    }),
  );
  return row;
}

export function renderRecords(records, totals) {
  statCells(byId("records-totals"), [
    ["總場數", `${totals.runs}`],
    ["連續天數", `${totals.streakDays}`],
    ["總時間", formatDuration(totals.activeSeconds)],
    ["總步數", `${totals.steps}`],
    ["累計虛擬距離", formatDistance(totals.distanceMeters)],
  ]);
  byId("records-empty").hidden = records.length > 0;
  byId("records-table").hidden = records.length === 0;
  byId("records-rows").replaceChildren(...[...records].reverse().map(recordRow));
}

export const showRecordsError = (message) => {
  byId("records-error").textContent = message;
  byId("records-error").hidden = message === "";
};
