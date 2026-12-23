import { LOADING } from "./config.js";
import { QUALITY } from "./quality.js";

const MEGABYTE = 1024 * 1024;

function countBytes() {
  let bytes = 0;
  if (typeof PerformanceObserver === "undefined") return () => null;
  try {
    new PerformanceObserver((list) => {
      bytes += list.getEntries().reduce((sum, entry) => sum + (entry.transferSize || 0), 0);
    }).observe({ type: "resource", buffered: true });
  } catch {
    return () => null;
  }
  return () => bytes;
}

function secondsLeft(bytes, expected, elapsedSeconds) {
  if (bytes < expected * LOADING.estimateFromShare || elapsedSeconds < LOADING.estimateAfterSeconds) return null;
  const left = Math.max(0, expected - bytes) / (bytes / elapsedSeconds);
  if (left < 1) return null;
  return left < LOADING.roundAbove ? Math.ceil(left) : Math.ceil(left / LOADING.roundTo) * LOADING.roundTo;
}

export function describeProgress({ label, bytes, expectedMB, elapsedSeconds }) {
  if (!bytes) return `${label}…`;
  const expected = expectedMB * MEGABYTE;
  const percent = Math.min(LOADING.maxPercent, Math.floor((bytes / expected) * 100));
  const left = secondsLeft(bytes, expected, elapsedSeconds);
  return [`${label}… ${percent}%`, `${(bytes / MEGABYTE).toFixed(1)} MB`, ...(left === null ? [] : [`約剩 ${left} 秒`])].join("・");
}

export function followLoading(label, show) {
  const bytes = countBytes();
  const startedAt = performance.now();
  const expectedMB = LOADING.expectedMB[QUALITY.id];
  const draw = () => show(describeProgress({ label, bytes: bytes(), expectedMB, elapsedSeconds: (performance.now() - startedAt) / 1000 }));
  draw();
  const timer = setInterval(draw, LOADING.refreshMs);
  return () => clearInterval(timer);
}

export function loadFailure(error) {
  const offline = typeof navigator !== "undefined" && navigator.onLine === false;
  const network = /failed to fetch|networkerror|load failed|network|module script failed/i.test(String(error?.message ?? error));
  if (offline || network) return "網路連線中斷，場景沒有載完。連上網路後重新整理頁面";
  return `場景載入失敗：${error.message}`;
}
