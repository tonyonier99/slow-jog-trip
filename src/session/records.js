import { SESSION } from "../config.js";

const MS_PER_DAY = 86400000;
const NUMBER_FIELDS = Object.freeze(["activeSeconds", "steps", "distanceMeters", "averageCadence", "maxCadence"]);

const isRecord = (value) =>
  value !== null &&
  typeof value === "object" &&
  typeof value.startedAt === "string" &&
  !Number.isNaN(Date.parse(value.startedAt)) &&
  typeof value.sceneId === "string" &&
  NUMBER_FIELDS.every((field) => Number.isFinite(value[field])) &&
  Array.isArray(value.cadenceSeries) &&
  value.cadenceSeries.every(Number.isFinite);

export function loadRecords() {
  const raw = localStorage.getItem(SESSION.storageKey);
  if (raw === null) return [];
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("這台電腦上的跑步紀錄檔損壞，無法讀取");
  }
  if (!Array.isArray(parsed) || !parsed.every(isRecord)) throw new Error("這台電腦上的跑步紀錄格式不符，無法讀取");
  return parsed;
}

export function saveRecord(record) {
  const records = [...loadRecords(), record];
  try {
    localStorage.setItem(SESSION.storageKey, JSON.stringify(records));
  } catch {
    throw new Error("瀏覽器儲存空間不足或被停用，這次的紀錄沒有存下來");
  }
  return records;
}

const dayIndex = (isoTime) => {
  const date = new Date(isoTime);
  return Math.floor(new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime() / MS_PER_DAY);
};

function streakDays(records, todayIso) {
  const days = new Set(records.map((record) => dayIndex(record.startedAt)));
  const today = dayIndex(todayIso);
  let cursor = days.has(today) ? today : today - 1;
  let streak = 0;
  while (days.has(cursor)) {
    streak += 1;
    cursor -= 1;
  }
  return streak;
}

export function totalsOf(records, todayIso) {
  return {
    runs: records.length,
    activeSeconds: records.reduce((sum, record) => sum + record.activeSeconds, 0),
    distanceMeters: records.reduce((sum, record) => sum + record.distanceMeters, 0),
    steps: records.reduce((sum, record) => sum + record.steps, 0),
    streakDays: streakDays(records, todayIso),
  };
}
