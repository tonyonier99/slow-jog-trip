import { ACTIVITY, SESSION } from "../config.js";
import { loggedMeters } from "../gait.js";
import { countsAsRun } from "./sessionState.js";

const MS_PER_DAY = 86400000;
const DAYS_PER_WEEK = 7;
const MONDAY = 1;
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

function readEntries() {
  let raw;
  try {
    raw = localStorage.getItem(SESSION.storageKey);
  } catch {
    throw new Error("這個瀏覽器不讓網頁存資料，讀不到跑步紀錄");
  }
  if (raw === null) return [];
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("跑步紀錄檔損壞，無法讀取");
  }
  if (!Array.isArray(parsed)) throw new Error("跑步紀錄格式不符，無法讀取");
  return parsed;
}

function writeEntries(entries, trouble) {
  try {
    localStorage.setItem(SESSION.storageKey, JSON.stringify(entries));
  } catch {
    throw new Error(trouble);
  }
}

const without = (entries, startedAt) => entries.filter((entry) => entry?.startedAt !== startedAt);

function withRealDistance(record) {
  if (record.version === SESSION.recordVersion) return record;
  const mode = record.averageCadence >= ACTIVITY.pace.jogFrom ? "jog" : "walk";
  return { ...record, distanceMeters: Math.round(loggedMeters(mode, record.steps)) };
}

export function loadRecords() {
  const entries = readEntries();
  const readable = entries.filter(isRecord);
  const records = readable.filter(countsAsRun).map(withRealDistance);
  return { records: records.toSorted((a, b) => Date.parse(a.startedAt) - Date.parse(b.startedAt)), spoiled: entries.length - readable.length };
}

export const saveRecord = (record) => writeEntries([...without(readEntries(), record.startedAt), record], "瀏覽器儲存空間不足或被停用，這次的紀錄沒有存下來");
export const removeRecord = (startedAt) => writeEntries(without(readEntries(), startedAt), "瀏覽器不讓網頁改資料，這一筆沒有刪掉");

const dayIndex = (isoTime) => {
  const date = new Date(isoTime);
  return Math.round((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())) / MS_PER_DAY);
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

const sumOf = (records, field) => records.reduce((sum, record) => sum + record[field], 0);

export function totalsOf(records, todayIso) {
  return {
    runs: records.length,
    activeSeconds: sumOf(records, "activeSeconds"),
    distanceMeters: sumOf(records, "distanceMeters"),
    steps: sumOf(records, "steps"),
    streakDays: streakDays(records, todayIso),
  };
}

export function weekOf(records, todayIso) {
  const today = dayIndex(todayIso);
  const monday = today - ((new Date(todayIso).getDay() - MONDAY + DAYS_PER_WEEK) % DAYS_PER_WEEK);
  const mine = records.filter((record) => dayIndex(record.startedAt) >= monday && dayIndex(record.startedAt) <= today);
  return { runs: mine.length, activeSeconds: sumOf(mine, "activeSeconds") };
}
