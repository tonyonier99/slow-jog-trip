import { SESSION } from "../config.js";
import { firstVisit } from "./guide.js";
import { loadRecords, saveRecord, totalsOf } from "./records.js";
import { renderHome, renderRecords, renderSummary, showCountdown, showPanel, showPauseReason, showRecordsError } from "./screens.js";
import { begin, finish, goHome, initialSession, openMenu, pause, resume, tick, toRecord } from "./sessionState.js";

const PANEL_FOR_PHASE = Object.freeze({ home: "home", countdown: "countdown", running: null, paused: "pause", summary: "summary" });
const HOME_BUTTONS = Object.freeze(["summary-home-button", "records-home-button", "guide-close-button"]);
const byId = (id) => document.getElementById(id);
const firstAvailable = (items) => items.find((item) => item.available !== false && item.listed !== false).id;

function openRecords() {
  showRecordsError("");
  try {
    const records = loadRecords();
    renderRecords(records, totalsOf(records, new Date().toISOString()));
  } catch (error) {
    renderRecords([], totalsOf([], new Date().toISOString()));
    showRecordsError(error.message);
  }
  showPanel("records");
}

function closeSession(session) {
  const record = toRecord(session);
  if (record.steps < SESSION.minSavedSteps) return renderSummary(record, session.endReason, "這一場沒有偵測到跑步，所以沒有存檔。");
  try {
    saveRecord(record);
    renderSummary(record, session.endReason, "已存進這台電腦的跑步紀錄。");
  } catch (error) {
    renderSummary(record, session.endReason, error.message);
  }
}

export function createSessionController({ onBegin, onRecalibrate, onTimeChange, onSceneChange, sceneId }) {
  let session = initialSession;
  let choice = { sceneId: sceneId ?? firstAvailable(SESSION.scenes), goalId: firstAvailable(SESSION.goals), timeId: SESSION.defaultTime };

  const apply = (next) => {
    const previous = session;
    session = next;
    if (next.phase === "countdown") showCountdown(next.countdownLeft);
    if (next.phase === previous.phase && next.autoPaused === previous.autoPaused) return;
    if (next.phase === "summary") closeSession(next);
    if (next.phase === "paused") showPauseReason(next.autoPaused);
    showPanel(PANEL_FOR_PHASE[next.phase]);
  };
  const drawHome = () =>
    renderHome(choice, (picked) => {
      if (picked.timeId !== choice.timeId) onTimeChange(picked.timeId);
      if (picked.sceneId !== choice.sceneId) onSceneChange(picked.sceneId);
      choice = picked;
      drawHome();
    });
  const start = () => {
    onBegin();
    apply(begin(SESSION.goals.find((goal) => goal.id === choice.goalId), choice.sceneId, new Date().toISOString()));
  };
  const home = () => { apply(goHome()); showPanel("home"); };

  byId("start-button").addEventListener("click", start);
  byId("guide-button").addEventListener("click", () => showPanel("guide"));
  byId("records-button").addEventListener("click", openRecords);
  byId("resume-button").addEventListener("click", () => apply(resume(session)));
  byId("menu-button").addEventListener("click", () => apply(openMenu(session)));
  byId("recalibrate-button").addEventListener("click", () => { onRecalibrate(); apply(resume(session)); });
  byId("finish-button").addEventListener("click", () => apply(finish(session, "manual")));
  HOME_BUTTONS.forEach((id) => byId(id).addEventListener("click", home));
  byId("summary-records-button").addEventListener("click", openRecords);
  drawHome();
  showPanel(firstVisit() ? "guide" : "home");

  return {
    phase: () => session.phase,
    stats: () => session,
    tick: (input) => apply(tick(session, input)),
    togglePause: () => {
      if (session.phase === "home") start();
      else apply(session.phase === "running" ? pause(session) : resume(session));
    },
    requestPause: () => apply(pause(session)),
    openMenu: () => apply(openMenu(session)),
  };
}
