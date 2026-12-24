import { SESSION } from "../config.js";
import { firstVisit } from "./guide.js";
import { rememberRun } from "./lastRun.js";
import { createReadyView } from "./readyView.js";
import { saveRecord } from "./records.js";
import { openRecords } from "./recordsView.js";
import { renderHome, renderSummary, showCheer, showCountdown, showPanel, showPauseReason, showPlay } from "./screens.js";
import { begin, beginNow, cheering, countDown, countsAsRun, finish, goHome, initialSession, openMenu, pause, resume, tick, toRecord } from "./sessionState.js";

const PANEL_FOR_PHASE = Object.freeze({ home: "home", waiting: "ready", countdown: "countdown", running: null, paused: "pause", summary: "summary" });
const HOME_BUTTONS = Object.freeze(["summary-home-button", "records-home-button", "guide-close-button"]);
const byId = (id) => document.getElementById(id);
const firstAvailable = (items) => items.find((item) => item.available !== false && item.listed !== false).id;
const goalOf = (goalId) => SESSION.goals.find((goal) => goal.id === goalId);

function closeSession(session) {
  const record = toRecord(session);
  const show = (message) => renderSummary(record, session.endReason, message);
  if (record.steps === 0) return show("這一場沒有偵測到跑步，不列入紀錄。");
  if (!countsAsRun(record)) return show("不到 1 分鐘，不列入紀錄。");
  try {
    saveRecord(record);
    show("已存進跑步紀錄。");
  } catch (error) {
    show(error.message);
  }
}

function createDraft() {
  let works = true;
  return (session) => {
    const record = toRecord(session);
    if (!works || !countsAsRun(record)) return;
    try {
      saveRecord(record);
    } catch {
      works = false;
    }
  };
}

export function createSessionController({ onBegin, onRetryCamera, onPhase, onRecalibrate, onTimeChange, onMapChange, onPlayChange, onStartChange, opensLater = false, sceneId, playId, starts, startId, goalId, timeId }) {
  let session = initialSession;
  let cheered = false;
  let choice = { sceneId: sceneId ?? firstAvailable(SESSION.scenes), goalId: goalId ?? firstAvailable(SESSION.goals), timeId: timeId ?? SESSION.defaultTime, playId, startId };
  const scenic = () => choice.playId === "scenic";
  const keepDraft = createDraft();

  function changed(previous, next) {
    if (next.phase !== previous.phase) onPhase(next.phase);
    if (next.phase === "summary") closeSession(next);
    if (next.phase === "paused") {
      showPauseReason(next.autoPaused, next.goalAt !== null);
      if (!scenic()) keepDraft(next);
    }
    showPanel(PANEL_FOR_PHASE[next.phase]);
  }
  const apply = (next) => {
    const previous = session;
    session = next;
    if (next.phase === "countdown") showCountdown(next.countdownLeft);
    if (next.phase === "running" && !scenic() && next.series.length > previous.series.length) keepDraft(next);
    showCheer(cheering(next) && !cheered, next.goal);
    if (next.phase !== previous.phase || next.autoPaused !== previous.autoPaused) changed(previous, next);
  };
  const home = () => { apply(goHome()); showPanel("home"); };
  const drawReady = createReadyView({ onRetry: onRetryCamera, onSkip: () => apply(countDown(session, true)), onCancel: home });
  const drawHome = () =>
    renderHome(choice, (picked) => {
      if (picked.timeId !== choice.timeId) onTimeChange(picked.timeId);
      if (picked.startId !== choice.startId) onStartChange(picked.startId);
      choice = picked;
      drawHome();
    }, () => onMapChange(choice.playId), starts);
  const start = () => {
    cheered = false;
    onBegin();
    rememberRun(choice);
    const startedAt = new Date().toISOString();
    apply(scenic() ? beginNow(goalOf(SESSION.scenicGoal), choice.sceneId, startedAt) : begin(goalOf(choice.goalId), choice.sceneId, startedAt));
  };
  const pickPlay = (picked) => {
    choice = { ...choice, playId: picked };
    onPlayChange(picked);
    showPlay(picked);
    drawHome();
    showPanel(picked === "jog" && firstVisit() ? "guide" : "home");
  };
  const end = () => (scenic() ? home() : apply(finish(session, "manual")));

  byId("start-button").addEventListener("click", start);
  byId("guide-button").addEventListener("click", () => showPanel("guide"));
  byId("records-button").addEventListener("click", openRecords);
  byId("resume-button").addEventListener("click", () => apply(resume(session)));
  byId("menu-button").addEventListener("click", () => apply(openMenu(session)));
  byId("recalibrate-button").addEventListener("click", () => { onRecalibrate(); apply(resume(session)); });
  byId("finish-button").addEventListener("click", end);
  byId("cheer-finish-button").addEventListener("click", end);
  byId("cheer-more-button").addEventListener("click", () => { cheered = true; });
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
    start,
    phase: () => session.phase,
    stats: () => session,
    tick: (input) => {
      if (session.phase === "waiting") drawReady(input);
      apply(tick(session, input));
    },
    togglePause: () => {
      if (session.phase === "home") start();
      else apply(session.phase === "running" ? pause(session) : resume(session));
    },
    requestPause: () => apply(pause(session)),
    openMenu: () => (session.phase === "waiting" ? home() : apply(openMenu(session))),
  };
}
