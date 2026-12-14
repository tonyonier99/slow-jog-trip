import { SESSION } from "../config.js";

export function firstVisit(storage = localStorage, nowIso = new Date().toISOString()) {
  try {
    const seen = storage.getItem(SESSION.guideKey) !== null;
    if (!seen) storage.setItem(SESSION.guideKey, nowIso);
    return !seen;
  } catch {
    return true;
  }
}
