import { SESSION } from "../config.js";
import { firstVisit } from "./guide.js";
import { loadRecords, saveRecord, totalsOf } from "./records.js";
import { renderHome, renderRecords, renderSummary, showCountdown, showPanel, showPauseReason, showPlay, showRecordsError } from "./screens.js";
import { begin, beginNow, finish, goHome, initialSession, openMenu, pause, resume, tick, toRecord } from "./sessionState.js";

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

export function createSessionController({ onBegin, onRecalibrate, onTimeChange, onMapChange, onPlayChange, onStartChange, opensLater = false, sceneId, playId, starts, startId }) {
  let session = initialSession;
  let choice = { sceneId: sceneId ?? firstAvailable(SESSION.scenes), goalId: firstAvailable(SESSION.goals), timeId: SESSION.defaultTime, playId, startId };
  const scenic = () => choice.playId === "scenic";
  const goalOf = (goalId) => SESSION.goals.find((goal) => goal.id === goalId);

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
      if (picked.playId !== choice.playId) onPlayChange(picked.playId);
      if (picked.startId !== choice.startId) onStartChange(picked.startId);
      choice = picked;
      showPlay(choice.playId);
      drawHome();
    }, () => onMapChange(choice.playId), starts);
  const start = () => {
    onBegin();
    const startedAt = new Date().toISOString();
    apply(scenic() ? beginNow(goalOf(SESSION.scenicGoal), choice.sceneId, startedAt) : begin(goalOf(choice.goalId), choice.sceneId, startedAt));
  };
  const home = () => { apply(goHome()); showPanel("home"); };
  const pickPlay = (picked) => {
    choice = { ...choice, playId: picked };
    onPlayChange(picked);
    showPlay(picked);
    drawHome();
    showPanel(picked === "jog" && firstVisit() ? "guide" : "home");
  };

  byId("start-button").addEventListener("click", start);
  byId("guide-button").addEventListener("click", () => showPanel("guide"));
  byId("records-button").addEventListener("click", openRecords);
  byId("resume-button").addEventListener("click", () => apply(resume(session)));
  byId("menu-button").addEventListener("click", () => apply(openMenu(session)));
  byId("recalibrate-button").addEventListener("click", () => { onRecalibrate(); apply(resume(session)); });
  byId("finish-button").addEventListener("click", () => (scenic() ? home() : apply(finish(session, "manual"))));
  SESSION.plays.forEach((play) => byId(`mode-${play.id}-button`).addEventListener("click", () => pickPlay(play.id)));
  HOME_BUTTONS.forEach((id) => byId(id).addEventListener("click", home));
  byId("summary-records-button").addEventListener("click", openRecords);
  drawHome();
  showPlay(choice.playId);
  const openFirst = () => {
    if (!choice.playId) return showPanel("mode");
    return showPanel(choice.playId === "jog" && firstVisit() ? "guide" : "home");
  };
  if (!opensLater) openFirst();

  return {
    open: () => { if (opensLater) openFirst(); },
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
