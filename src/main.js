import { createAppearance } from "./appearance.js";
import { createAudioPanel } from "./audio/audioPanel.js";
import { sharedAudio } from "./audio/sharedAudio.js";
import { createArmTracking, troubleWith } from "./armTracking.js";
import { createCloset } from "./closet/closet.js";
import { CLOSET } from "./closet/closetConfig.js";
import { failOn, goesOn, isDown, lift } from "./boot/curtain.js";
import { guardAgainstCrash } from "./crashGuard.js";
import { createDetector } from "./detector.js";
import { DefaultLoadingManager } from "three";
import { createEyes } from "./eyes.js";
import { createDetectMeter, createFpsCounter, setupOffsetBar, showNotice, showStats, showStatus, showTierNote } from "./hud.js";
import { createFreeInput } from "./freeInput.js";
import { stepFree } from "./freeMove.js";
import { isStepping, loggedMeters } from "./gait.js";
import { createKeyboard } from "./keyboard.js";
import { createIdentity } from "./net/identity.js";
import { createLink } from "./net/link.js";
import { createTogetherView } from "./net/togetherView.js";
import { createLocalTransport } from "./net/transportLocal.js";
import { initialPlayer, playerAt, stepPlayer } from "./motion.js";
import { followLoading, loadFailure } from "./loadingProgress.js";
import { drawLandmarks } from "./overlay.js";
import { QUALITY } from "./quality.js";
import { createQualityPanel } from "./qualityPanel.js";
import { createRecorder } from "./recorder.js";
import { createSessionController } from "./session/controller.js";
import { lastRun } from "./session/lastRun.js";
import { guideAfter, guideBend, guideFrom, guideNow } from "./session/runGuide.js";
import { screenAwake } from "./session/screenAwake.js";
import { notSeen, stanceOf, watchStance } from "./session/stance.js";
import { stepTour, tourFrom, tourLook } from "./session/tour.js";
import { watchFrames } from "./pose.js";
import { ACTIVE_SCENE, DETECTION, LOADING, SCENIC, SESSION } from "./config.js";
import { ACTIVE_CITY, CITY } from "./city/cityConfig.js";
import { loadCast, wardrobeFor } from "./people/cast.js";
import { loadPieces } from "./people/dollCast.js";
import { loadStyle } from "./city/districts/index.js";
import { turnRateFor } from "./steering.js";
import { initialTracking, modeOf, relearnFacing, stepsPerMinute, trackBody, turnOffset } from "./tracking.js";

const MAX_FRAME_SECONDS = 0.1;
const SECONDS_PER_MINUTE = 60;
const ON_THE_FIELD = Object.freeze(["waiting", "countdown", "running", "paused"]);
const NO_ONE = Object.freeze([]);
const SCENE_BUILDERS = {
  modeled: (...asked) => import("./scene.js").then(({ createStreet }) => createStreet(...asked)),
  city: (...asked) => loadStyle().then(() => import("./city/cityScene.js")).then(({ createCity }) => createCity(...asked)),
};
const query = new URLSearchParams(window.location.search);
const developing = query.has("dev");
const sceneName = query.get("scene") ?? ACTIVE_SCENE;
const detectChoice = DETECTION.choices[Object.hasOwn(DETECTION.choices, query.get(DETECTION.queryKey)) ? query.get(DETECTION.queryKey) : DETECTION.defaultChoice];

function startOverride() {
  const parts = (query.get("at") ?? "").split(",").map(Number);
  if (parts.length !== 3 || !parts.every(Number.isFinite)) return null;
  return { x: parts[0], z: parts[1], yaw: (parts[2] * Math.PI) / 180 };
}

const askedPlay = SESSION.plays.find((item) => item.id === query.get(SCENIC.queryKey))?.id ?? (query.has("dev") ? "jog" : null);

const STARTS = CITY.starts ?? Object.freeze([]);
const askedStart = STARTS.find((item) => item.id === query.get(SCENIC.startKey))?.id ?? STARTS[0]?.id ?? null;
const last = lastRun();
const again = goesOn() ? last : null;

const video = document.getElementById("camera");
const landmarkCanvas = document.getElementById("landmarks");
const keyboard = createKeyboard();
const countFps = createFpsCounter();
const detectMeter = createDetectMeter();
const recorder = createRecorder(video);
const newFrameArrived = watchFrames(video);

let tracking = initialTracking;
let player = initialPlayer;
let startPlayer = initialPlayer;
let widths = notSeen;
let frameUnsent = false;
let mainSentAt = -Infinity;
let activeStreet = null;
let activeStreetForLook = null;
let wornKey = "";
let handsOnScreen = null;
let link = null;
let chooseStart = () => startPlayer;
let tour = null;
let guide = null;
let play = askedPlay;
let streetReady = false;
let pickedStart = null;
let posed = null;

function placeStart(startId) {
  const at = STARTS.find((item) => item.id === startId)?.at;
  pickedStart = at ? playerAt({ x: at[0], z: at[1], yaw: (at[2] * Math.PI) / 180 }) : null;
  if (!streetReady) return;
  player = pickedStart ?? startPlayer;
  tour = null;
}

function wear({ look, colors }) {
  if (!look || !activeStreetForLook?.setLook) return;
  const key = JSON.stringify([look.code, colors]);
  if (key === wornKey) return;
  wornKey = key;
  activeStreetForLook.setLook(look, colors).catch((error) => {
    wornKey = "";
    showNotice(`換裝失敗：${error.message}`);
  });
}

const appearance = createAppearance(wear, showNotice);
const closet = createCloset(appearance, showNotice);
const armTracking = createArmTracking(showNotice, { fingers: QUALITY.fingers });
const eyes = createEyes({ video, loadDetector: () => createDetector({ choice: detectChoice, fingers: QUALITY.fingers, onHands, onSwitch: noteDetector }) });
const awake = screenAwake();
const identity = createIdentity(showNotice);
const audio = sharedAudio();
const showSoundFor = createAudioPanel(audio, askedPlay === "scenic");
createQualityPanel(showNotice, ACTIVE_CITY);
const showTogether = createTogetherView();
document.getElementById("pause-view-button").addEventListener("click", () => appearance.toggleView());
document.getElementById("pause-body-button").addEventListener("click", () => appearance.toggleBody());

const session = createSessionController({
  onBegin: () => {
    audio.unlock();
    player = pickedStart ?? chooseStart();
    guide = guideFrom(activeStreet?.tourRoute, player);
    tracking = relearnFacing(tracking);
    widths = notSeen;
    if (play === "jog") eyes.open();
  },
  onRetryCamera: () => eyes.open(),
  onPhase: (phase) => awake.keep(ON_THE_FIELD.includes(phase)),
  onRecalibrate: () => {
    tracking = relearnFacing(tracking);
  },
  sceneId: ACTIVE_CITY,
  playId: askedPlay,
  starts: STARTS,
  startId: askedStart,
  goalId: last?.goalId,
  timeId: again?.timeId,
  onStartChange: placeStart,
  opensLater: isDown(),
  onPlayChange: (playId) => {
    play = playId;
    showSoundFor(playId === "scenic");
    if (streetReady) readyToPlay();
  },
  onMapChange: (playId) => {
    const next = new URL(window.location.href);
    next.search = "";
    if (playId) next.searchParams.set(SCENIC.queryKey, playId);
    window.location.assign(next);
  },
  onTimeChange: (timeId) => {
    activeStreet?.setTime?.(timeId).catch((error) => showNotice(`切換時段失敗：${error.message}`));
  },
});

const freeInput = createFreeInput(
  keyboard,
  { stage: document.getElementById("stage"), moveStick: document.getElementById("move-stick"), lookStick: document.getElementById("look-stick"), paceButton: document.getElementById("pace-button"), paceLabel: document.getElementById("pace-label") },
  () => play === "scenic" && session.phase() === "running",
  () => session.openMenu(),
);

function seeArms(detector, { seen, hand, timeMs }) {
  if (detector.where() === "main") armTracking.look(seen, video, timeMs, handsOnScreen);
  else armTracking.see(seen, handsOnScreen, hand, detector.handsReady());
}

function sendFrame(detector, nowMs, embodied) {
  const job = embodied && handsOnScreen && detector.where() !== "main" ? armTracking.takeJob() : null;
  detector.send(video, nowMs, job);
}

function readCamera(nowMs, embodied) {
  const detector = eyes.detector();
  if (!detector) return;
  const fresh = newFrameArrived();
  frameUnsent = frameUnsent || fresh;
  if (frameUnsent && detector.idle() && (detector.where() !== "main" || nowMs - mainSentAt >= DETECTION.mainGapMs)) {
    frameUnsent = false;
    mainSentAt = nowMs;
    sendFrame(detector, nowMs, embodied);
  } else if (!fresh && embodied && detector.where() === "main") armTracking.spare(video, nowMs);
  const found = detector.take();
  if (!found) return;
  const { seen, timeMs } = found;
  detectMeter.add(found.ms);
  if (embodied && handsOnScreen) seeArms(detector, found);
  drawLandmarks(landmarkCanvas, seen?.points ?? null);
  recorder.capture(timeMs, seen);
  tracking = trackBody(tracking, seen?.body ?? null, timeMs);
  widths = watchStance(widths, seen?.body, timeMs);
  showStatus(tracking.seen || !ON_THE_FIELD.includes(session.phase()) ? "" : "鏡頭裡看不到你的雙肩，請退後一點");
  if (!tracking.pauseAsked) return;
  if (session.phase() === "running") session.requestPause();
  else if (session.phase() === "paused") session.togglePause();
}

function meetOthers(nowMs, { arms, mode, cadence }) {
  if (!link) return NO_ONE;
  const { look, colors } = appearance.current();
  if (look && ON_THE_FIELD.includes(session.phase())) {
    link.share(nowMs, { name: identity.name(), lookId: look.code, colors, x: player.x, z: player.z, yaw: player.yaw, speed: player.speed, cadence, mode, arms });
  } else {
    link.leave();
  }
  const others = link.others(nowMs);
  showTogether(others.map((other) => other.name));
  return others;
}

function joinOthers() {
  try {
    link = createLink(createLocalTransport(ACTIVE_CITY), identity.id, () => performance.now());
    window.addEventListener("pagehide", () => link.leave());
  } catch (error) {
    showNotice(`一起跑的功能無法啟動（${error.message}），這一場只有你自己`);
  }
}

function onTheSpot() {
  const unwatched = developing || keyboard.isActive();
  return { ...eyes.state(), stance: unwatched ? "ready" : stanceOf(widths), seen: tracking.seen, unwatched };
}

function driveByBody(street, live, nowMs, dt, embodied) {
  readCamera(nowMs, embodied);
  const usingKeys = keyboard.isActive();
  const cadence = usingKeys ? keyboard.cadence() : stepsPerMinute(tracking, nowMs);
  const offset = usingKeys ? keyboard.offset() : turnOffset(tracking, nowMs);
  const mode = usingKeys ? keyboard.mode() : modeOf(tracking, nowMs);
  const targetTurnRate = live ? turnRateFor(offset) : 0;
  guide = guideNow(street.tourRoute, guide, player, targetTurnRate !== 0);
  player = stepPlayer(player, { cadence: live ? cadence : 0, mode, targetTurnRate }, dt, street.resolveMove, guideBend(street.tourRoute, guide, street.bendOf));
  guide = guideAfter(street.tourRoute, guide, player);
  const counted = live && isStepping(mode) ? cadence : 0;
  const pace = loggedMeters(mode, counted / SECONDS_PER_MINUTE);
  return { cadence, mode, offset, counted, pace, metres: pace * dt, moving: cadence > 0 || targetTurnRate !== 0, lookPitch: 0, face: 0 };
}

function driveByHand(street, live, dt, view) {
  const input = freeInput.read(dt, live);
  const before = player.distance;
  player = stepFree(player, input, dt, street.resolveMove);
  const moving = input.forward !== 0 || input.strafe !== 0;
  const face = view === "third" ? player.face : 0;
  return { cadence: moving ? input.pace.cadence : 0, mode: input.pace.mode, offset: 0, counted: 0, pace: player.speed, metres: player.distance - before, moving: true, lookPitch: input.pitch, face };
}

function standing(street, dt) {
  const at = pickedStart ?? startPlayer;
  posed ??= Object.freeze({ facing: street.facingAt?.(at) ?? at.yaw });
  const pose = closet.pose(dt);
  return { player: { ...at, yaw: posed.facing + pose.turn }, mode: "idle", cadence: 0, swivel: 0, portrait: { ...pose, facing: posed.facing } };
}

const strolling = (street, view) => ({ ...tourLook(tour, view, street), portrait: null });

function frame(street, previousMs, nowMs) {
  if (nowMs - previousMs < QUALITY.minFrameMs) {
    requestAnimationFrame((next) => frame(street, previousMs, next));
    return;
  }
  const dt = Math.min(MAX_FRAME_SECONDS, (nowMs - previousMs) / 1000);
  if (keyboard.consume("KeyC")) tracking = relearnFacing(tracking);
  if (keyboard.consume("Space")) session.togglePause();
  if (keyboard.consume("Escape")) session.openMenu();
  if (keyboard.consume("KeyV")) appearance.toggleView();
  if (keyboard.consume("KeyB")) appearance.toggleBody();
  if (keyboard.consume("KeyO")) appearance.nextOutfit();
  if (keyboard.consume("KeyR") && eyes.detector() && !recorder.isRecording()) recorder.start(nowMs);
  const { view, body } = appearance.current();
  const embodied = view === "third" || body === "shown";
  if (recorder.isRecording()) showStatus(`錄製樣本中，剩 ${recorder.secondsLeft(nowMs)} 秒`);

  const live = session.phase() === "running" || (session.phase() === "paused" && session.stats().autoPaused);
  const { cadence, mode, offset, counted, pace, metres, moving, lookPitch, face } = play === "scenic" ? driveByHand(street, live, dt, view) : driveByBody(street, live, nowMs, dt, embodied);
  session.tick({ cadence: counted, distanceDelta: metres, dt, moving, ...onTheSpot() });

  const posing = closet.isOpen() && Boolean(street.facingAt);
  if (!posing) posed = null;
  if (!posing) tour = session.phase() === "home" ? stepTour(tour ?? tourFrom(pickedStart ?? startPlayer, street, pickedStart !== null), dt, street) : null;
  const shown = posing ? standing(street, dt) : tour ? strolling(street, view) : { player: face === 0 ? player : { ...player, yaw: player.yaw + face }, mode, cadence: live ? cadence : 0, swivel: -face, portrait: null };
  const arms = embodied ? armTracking.follow(dt) : armTracking.rest();
  const others = meetOthers(nowMs, { arms, mode, cadence: live ? cadence : 0 });
  const drawn = street.render(shown.player, { dt, view: posing ? "third" : view, body, portrait: shown.portrait, arms, mode: shown.mode, cadence: shown.cadence, swivel: shown.swivel, lookPitch: tour ? 0 : lookPitch, live, others, name: posing ? "" : identity.name() });
  handsOnScreen = drawn?.handsOnScreen ?? null;
  const stats = session.stats();
  if (drawn) audio.frame({ scenic: play === "scenic", phase: session.phase(), countdownLeft: stats.countdownLeft, reached: stats.goalAt !== null, blows: drawn.blows, bumps: drawn.bumps, cars: drawn.cars }, ACTIVE_CITY);
  showStats({
    cadence: play === "scenic" ? cadence : counted,
    mode,
    speed: pace,
    steps: stats.steps,
    distance: stats.distance,
    elapsedSeconds: stats.activeSeconds,
    fps: countFps(nowMs),
    detect: { ...detectMeter.read(nowMs), where: eyes.detector()?.where() ?? "none" },
    offset,
  });
  if (developing && street.qualityNote) showTierNote(street.qualityNote());
  requestAnimationFrame((next) => frame(street, nowMs, next));
}

function noteDetector(where, reason) {
  document.body.dataset.detector = where;
  document.body.dataset.detectorNote = reason;
  if (reason && where === "main" && query.has("dev")) showNotice(`背景偵測沒啟動：${reason}`);
  armTracking.takeJob();
  if (where === "none") showStatus("人體偵測中斷了，重新整理頁面再試一次");
}

const onHands = ({ ok, message }) => {
  if (!ok) showNotice(troubleWith({ message }));
};

function readyToPlay() {
  if (play === "jog") return eyes.prepare();
  eyes.close();
  return showStatus("");
}

async function offerCloset() {
  const pieces = loadPieces().catch((error) => {
    showNotice(`造型先用原本整套的（${error.message}）`);
    return null;
  });
  const [list, parts] = await Promise.all([loadCast(), pieces]);
  const own = wardrobeFor(list, ACTIVE_CITY, CITY.people);
  appearance.offer({ pieces: parts, wholes: parts ? own.filter((entry) => CLOSET.wholes.includes(entry.look)) : own });
}

async function settled(frames) {
  for (let left = frames; left > 0; left -= 1) await new Promise((resolve) => { requestAnimationFrame(resolve); });
}

async function start() {
  guardAgainstCrash(document.getElementById("stage"), showNotice);
  document.body.classList.toggle("dev", query.has("dev"));
  DefaultLoadingManager.onError = (url) => showNotice(`有素材載入失敗：${String(url).split("/").pop()}`);
  setupOffsetBar();
  const stopFollowing = isDown() ? () => {} : followLoading("載入街景中", showStatus);
  let street;
  try {
    if (!Object.hasOwn(SCENE_BUILDERS, sceneName)) throw new Error(`沒有「${sceneName}」這個場景`);
    street = await SCENE_BUILDERS[sceneName](document.getElementById("stage"), showNotice, startOverride());
  } catch (error) {
    stopFollowing();
    if (!failOn(loadFailure(error))) showStatus(loadFailure(error));
    return;
  }
  stopFollowing();
  showStatus("");
  activeStreet = street;
  document.body.dataset.scene = "ready";
  const requestedStart = startOverride();
  activeStreetForLook = street;
  street.peopleReady?.catch((error) => showNotice(`路人載入有狀況：${error.message}`));
  street.sceneryReady?.catch((error) => showNotice(error.message));
  try {
    await offerCloset();
  } catch (error) {
    showNotice(`人物載入失敗：${error.message}`);
  }
  const startAt = requestedStart && (street.isWalkable?.(requestedStart) ?? true) ? requestedStart : street.start;
  if (startAt) startPlayer = playerAt(startAt);
  player = startPlayer;
  joinOthers();
  if (startAt === street.start && street.freeStart) chooseStart = () => playerAt(street.freeStart(link ? link.others(performance.now()) : NO_ONE));
  streetReady = true;
  if (!requestedStart) placeStart(askedStart);
  requestAnimationFrame((nowMs) => frame(street, nowMs, nowMs));
  if (again && again.timeId !== SESSION.defaultTime) await street.setTime?.(again.timeId).catch((error) => showNotice(`切換時段失敗：${error.message}`));
  if (isDown()) await settled(LOADING.settleFrames);
  if (again) session.start();
  else session.open();
  lift();
  readyToPlay();
}

start();
