import { chosenHere, QUALITY_KEY } from "../qualityTiers.js";
import { lastRun, wordsFor } from "../session/lastRun.js";
import { screenAwake } from "../session/screenAwake.js";
import { showPanel } from "../session/screens.js";
import { SCENIC, SESSION } from "../session/sessionConfig.js";
import { calm, posterOf, showBackdrop } from "./backdrop.js";
import { COVER, MOTION, PACKS } from "./bootConfig.js";
import * as curtain from "./curtain.js";
import { openDoorSound } from "./doorSound.js";
import { openLoading, raiseCurtain } from "./loadingScreen.js";
import { openMapQuality } from "./mapQuality.js";
import { kindFor } from "./packList.js";
import { drawStorage } from "./storagePanel.js";
import { megabytes } from "./sizeText.js";

const byId = (id) => document.getElementById(id);
const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });
const kindNow = () => kindFor(chosenHere().tier);
const LISTED = SESSION.scenes.filter((scene) => scene.listed !== false && scene.available);

function textSpan(className, text) {
  const span = document.createElement("span");
  span.className = className;
  span.textContent = text;
  return span;
}

function sizeOf(packs, city, kind) {
  if (!packs?.has(city, kind)) return "";
  const left = packs.bytesOf(packs.lacking(city, kind));
  if (left === 0) return "已下載";
  return `${packs.isInstalled(city) ? "還差" : "下載"} ${megabytes(left)}`;
}

function mapPoster(scene, order, onPick) {
  const card = document.createElement("button");
  card.type = "button";
  card.className = "poster";
  card.dataset.city = scene.id;
  card.style.setProperty("--order", order);
  const image = document.createElement("img");
  image.src = posterOf(scene.id);
  image.alt = "";
  card.append(image, textSpan("name", scene.label), textSpan("size", ""));
  card.addEventListener("click", () => onPick(scene.id, image));
  return card;
}

function addressFor(city, play, start = null) {
  const asked = new URLSearchParams(window.location.search);
  const next = new URL(window.location.href);
  next.search = "";
  if (city) next.searchParams.set("city", city);
  next.searchParams.set(SCENIC.queryKey, play);
  [QUALITY_KEY, SCENIC.startKey, "at"].filter((key) => asked.has(key)).forEach((key) => next.searchParams.set(key, asked.get(key)));
  if (start) next.searchParams.set(SCENIC.startKey, start);
  return next;
}

function whyStopped(error) {
  if (error.name === "QuotaExceededError") return "裝置空間不夠，先刪掉其他地圖";
  return error instanceof TypeError ? "網路斷了，連上後再試一次" : `下載中斷：${error.message}`;
}

const askAgain = (screen, error) => new Promise((resolve) => {
  screen.trouble(whyStopped(error));
  byId("download-retry-button").onclick = () => resolve(true);
  byId("download-cancel-button").onclick = () => resolve(false);
});

async function fetchPack(packs, { city, kind, screen }) {
  const files = packs.lacking(city, kind);
  const total = packs.bytesOf(files);
  if (total === 0) return true;
  const stop = new AbortController();
  const startedAt = performance.now();
  let done = 0;
  const draw = () => screen.downloading({ done, total, startedAt });
  screen.trouble(null);
  byId("download-cancel-button").onclick = () => stop.abort();
  draw();
  const timer = setInterval(draw, PACKS.drawMs);
  try {
    await packs.download(files, (bytes) => { done = bytes; }, stop.signal);
    draw();
    return true;
  } catch (error) {
    clearInterval(timer);
    if (stop.signal.aborted) return false;
    return (await askAgain(screen, error)) ? fetchPack(packs, { city, kind, screen }) : false;
  } finally {
    clearInterval(timer);
  }
}

async function growInto(image, change) {
  if (!image || calm() || !document.startViewTransition) return change();
  image.style.viewTransitionName = "place";
  const moved = document.startViewTransition(async () => {
    image.style.viewTransitionName = "";
    byId("cover").style.viewTransitionName = "place";
    await change();
  });
  await moved.finished.catch(() => null);
  byId("cover").style.viewTransitionName = "";
}

async function leave(id) {
  if (calm()) return;
  byId(id).classList.add("leaving");
  await wait(MOTION.leaveMs);
  byId(id).classList.remove("leaving");
}

function drawModes(onPick) {
  SESSION.plays.forEach(({ id }, order) => {
    const button = byId(`mode-${id}-button`);
    button.style.setProperty("--order", order);
    button.querySelector("img").src = `${COVER.folder}${COVER.modePrefix}${id}.webp`;
    button.onclick = () => onPick(id);
  });
}

function openTitle(audio, onStart, onAgain) {
  const last = lastRun();
  const again = byId("title-again-button");
  const leaveFor = async (next, goesOn) => {
    audio.press("start");
    screenAwake().keep(goesOn);
    byId("title").onclick = null;
    window.removeEventListener("keydown", begin);
    await leave("title");
    next();
  };
  const begin = ({ target, key }) => {
    if (key === "Tab") return;
    if (again.contains(target)) leaveFor(() => onAgain(last), true);
    else leaveFor(onStart, false);
  };
  again.hidden = !last;
  if (last) byId("title-again-words").textContent = wordsFor(last);
  byId("title").onclick = begin;
  window.addEventListener("keydown", begin);
  showBackdrop(COVER.opening);
  showPanel("title");
}

function enter({ audio, playGame, city, kind, play, screen, last }) {
  const next = addressFor(city, play, last?.startId);
  if (next.href !== window.location.href) window.history.pushState(null, "", next);
  window.addEventListener("popstate", () => window.location.reload());
  byId("download-retry-button").onclick = () => window.location.reload();
  byId("download-cancel-button").onclick = () => window.location.assign(addressFor(null, play));
  const built = screen.building(`${city}/${kind}`);
  curtain.lower({ goesOn: Boolean(last), done: () => { built(); raiseCurtain(); audio.ring("arrive"); }, failed: screen.trouble });
  return playGame();
}

async function arrive(city, play, image) {
  let screen = null;
  await growInto(image, async () => {
    const ready = showBackdrop(city);
    screen = openLoading(city, play);
    await Promise.race([ready, wait(COVER.decodeMs)]);
  });
  return screen;
}

export function openDoor({ packsLater, query, playGame }) {
  let packs = null;
  const audio = openDoorSound();
  const askedCity = SESSION.scenes.find((scene) => scene.id === query.get("city"))?.id ?? null;
  let play = SESSION.plays.find(({ id }) => id === query.get(SCENIC.queryKey))?.id ?? null;

  function chooseMap() {
    screenAwake().keep(false);
    showBackdrop(COVER.opening);
    byId("map-cards").replaceChildren(...LISTED.map((scene, order) => mapPoster(scene, order, go)));
    openMapQuality(drawSizes);
    drawSizes();
    showPanel("maps");
  }

  function drawSizes() {
    const kind = kindNow();
    byId("map-cards").querySelectorAll(".poster").forEach((card) => { card.querySelector(".size").textContent = sizeOf(packs, card.dataset.city, kind); });
    byId("storage-button").hidden = !packs || packs.bytesKept() === 0;
  }

  const listed = packsLater.then((opened) => {
    packs = opened;
    drawSizes();
  });

  async function go(city, image = null, last = null) {
    const kind = kindNow();
    const screen = await arrive(city, play, image);
    await listed;
    if (packs?.has(city, kind)) {
      packs.markUsed(city);
      if (!(await fetchPack(packs, { city, kind, screen }))) return chooseMap();
    }
    return enter({ audio, playGame, city, kind, play, screen, last });
  }

  function goAgain(last) {
    play = last.playId;
    return go(last.sceneId, null, last);
  }

  async function pickPlay(id) {
    play = id;
    if (byId("mode").hidden === false) await leave("mode");
    if (askedCity) go(askedCity);
    else chooseMap();
  }

  drawModes(pickPlay);
  byId("maps-back-button").addEventListener("click", () => showPanel("mode"));
  byId("storage-button").addEventListener("click", () => {
    drawStorage(packs);
    showPanel("storage");
  });
  byId("storage-done-button").addEventListener("click", chooseMap);
  if (play) return pickPlay(play);
  return openTitle(audio, () => showPanel("mode"), goAgain);
}
