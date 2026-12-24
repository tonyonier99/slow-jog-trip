import { SESSION } from "./sessionConfig.js";

const has = (list, id) => list.some((item) => item.id === id);
const isLast = (value) =>
  value !== null &&
  typeof value === "object" &&
  SESSION.scenes.some((scene) => scene.id === value.sceneId && scene.available) &&
  has(SESSION.plays, value.playId) &&
  has(SESSION.goals, value.goalId) &&
  has(SESSION.times, value.timeId);

export function lastRun() {
  try {
    const found = JSON.parse(localStorage.getItem(SESSION.lastKey));
    return isLast(found) ? found : null;
  } catch {
    return null;
  }
}

export function rememberRun({ sceneId, playId, startId, timeId, goalId }) {
  try {
    localStorage.setItem(SESSION.lastKey, JSON.stringify({ sceneId, playId, startId, timeId, goalId }));
  } catch {
  }
}

export function wordsFor({ sceneId, playId, goalId }) {
  const named = (list, id) => list.find((item) => item.id === id).label;
  const goal = playId === "jog" ? [named(SESSION.goals, goalId)] : [];
  return [named(SESSION.scenes, sceneId), named(SESSION.plays, playId), ...goal].join("・");
}
