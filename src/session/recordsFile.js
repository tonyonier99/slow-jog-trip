import { SESSION } from "./sessionConfig.js";

const COLUMNS = Object.freeze(["日期", "開始", "地點", "秒數", "步數", "平均步頻", "最高步頻", "距離（公尺，照步幅估）", "每 10 秒的步頻"]);
const NEW_LINE = "\r\n";
const BYTE_ORDER_MARK = "\uFEFF";
const two = (number) => String(number).padStart(2, "0");
const placeOf = (sceneId) => SESSION.scenes.find((scene) => scene.id === sceneId)?.label ?? sceneId;
const quoted = (value) => `"${String(value).replaceAll('"', '""')}"`;

function rowOf(record) {
  const at = new Date(record.startedAt);
  return [
    `${at.getFullYear()}-${two(at.getMonth() + 1)}-${two(at.getDate())}`,
    `${two(at.getHours())}:${two(at.getMinutes())}`,
    placeOf(record.sceneId),
    record.activeSeconds,
    record.steps,
    record.averageCadence,
    record.maxCadence,
    record.distanceMeters,
    record.cadenceSeries.join(" "),
  ];
}

export const recordsText = (records) => BYTE_ORDER_MARK + [COLUMNS, ...records.map(rowOf)].map((row) => row.map(quoted).join(",")).join(NEW_LINE) + NEW_LINE;

export function downloadRecords(records) {
  const url = URL.createObjectURL(new Blob([recordsText(records)], { type: "text/csv;charset=utf-8" }));
  Object.assign(document.createElement("a"), { href: url, download: `${SESSION.exportName}.csv` }).click();
  setTimeout(() => URL.revokeObjectURL(url), SESSION.exportKeepMs);
}
