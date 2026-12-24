import { armedButton } from "../armedButton.js";
import { loadRecords, removeRecord, totalsOf, weekOf } from "./records.js";
import { downloadRecords } from "./recordsFile.js";
import { cadenceChart, cellsOf, distanceCell, formatDistance, formatDuration, showPanel, statCells } from "./screens.js";
import { SESSION } from "./sessionConfig.js";

const SECONDS_PER_MINUTE = 60;
const NOTHING = Object.freeze({ records: Object.freeze([]), spoiled: 0 });
const byId = (id) => document.getElementById(id);
const placeOf = (sceneId) => SESSION.scenes.find((scene) => scene.id === sceneId)?.label ?? sceneId;

const momentOf = (startedAt) => {
  const at = new Date(startedAt);
  return `${at.toLocaleDateString("zh-TW", { month: "numeric", day: "numeric", weekday: "short" })} ${at.toLocaleTimeString("zh-TW", { hour: "2-digit", minute: "2-digit", hour12: false })}`;
};

const weekText = ({ runs, activeSeconds }) => (runs === 0 ? "這週還沒跑" : `這週跑了 ${runs} 次，共 ${Math.round(activeSeconds / SECONDS_PER_MINUTE)} 分鐘`);

function sayTrouble(message) {
  byId("records-error").textContent = message;
  byId("records-error").hidden = message === "";
}

function read() {
  try {
    const found = loadRecords();
    sayTrouble(found.spoiled === 0 ? "" : `有 ${found.spoiled} 筆讀不出來，先略過`);
    return found;
  } catch (error) {
    sayTrouble(error.message);
    return NOTHING;
  }
}

function drawRecord(record) {
  byId("record-title").textContent = momentOf(record.startedAt);
  byId("record-place").textContent = placeOf(record.sceneId);
  statCells(byId("record-stats"), cellsOf(record));
  byId("record-chart").replaceChildren(cadenceChart(record.cadenceSeries));
  armedButton(byId("record-delete-button"), "刪除這一筆", () => {
    try {
      removeRecord(record.startedAt);
      openRecords();
    } catch (error) {
      openRecords();
      sayTrouble(error.message);
    }
  });
  showPanel("record");
}

function rowOf(record) {
  const row = Object.assign(document.createElement("button"), { type: "button", className: "ticket opens" });
  const name = Object.assign(document.createElement("span"), { className: "name", textContent: momentOf(record.startedAt) });
  const details = [placeOf(record.sceneId), formatDuration(record.activeSeconds), formatDistance(record.distanceMeters)];
  row.append(name, Object.assign(document.createElement("span"), { className: "caption", textContent: details.join("・") }));
  row.addEventListener("click", () => drawRecord(record));
  return row;
}

export function openRecords() {
  const { records } = read();
  const now = new Date().toISOString();
  const totals = totalsOf(records, now);
  const none = records.length === 0;
  byId("records-week").textContent = none ? "還沒有紀錄，跑滿 1 分鐘就會出現在這裡。" : weekText(weekOf(records, now));
  statCells(byId("records-totals"), [
    ["總場數", `${totals.runs}`],
    ["連續天數", `${totals.streakDays}`],
    ["總時間", formatDuration(totals.activeSeconds)],
    ["總步數", totals.steps.toLocaleString("zh-TW")],
    distanceCell("總距離", totals.distanceMeters),
  ]);
  ["records-totals", "records-list", "records-export-button"].forEach((id) => { byId(id).hidden = none; });
  byId("records-list").replaceChildren(...records.toReversed().map(rowOf));
  byId("records-export-button").onclick = () => downloadRecords(records);
  byId("record-back-button").onclick = openRecords;
  showPanel("records");
}
