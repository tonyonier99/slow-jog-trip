import { PACKS } from "./bootConfig.js";
import { bytesOf, bytesOfKeys, expired, jobsFor, keptBytes, listFrom, missing, outdated, packOf, releasedBy } from "./packList.js";

const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });
const listName = () => document.querySelector('meta[name="packs"]')?.content ?? "";
const supported = () => "serviceWorker" in navigator && "caches" in window && Boolean(window.crypto?.subtle);
const hexOf = (buffer) => [...new Uint8Array(buffer)].map((byte) => byte.toString(16).padStart(2, "0")).join("");

function readInstalled() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(PACKS.installedKey)) ?? {};
    return Object.fromEntries(Object.entries(saved).filter(([, entry]) => Number.isFinite(entry?.usedAt)));
  } catch {
    return {};
  }
}

function writeInstalled(installed) {
  try {
    window.localStorage.setItem(PACKS.installedKey, JSON.stringify(installed));
  } catch {
  }
}

async function takeControl() {
  const registration = await navigator.serviceWorker.register(`${PACKS.worker}?cache=${PACKS.cache}`);
  await navigator.serviceWorker.ready;
  const { port1, port2 } = new MessageChannel();
  const answered = new Promise((resolve) => { port1.onmessage = resolve; });
  registration.active.postMessage("refresh", [port2]);
  await Promise.race([answered, wait(PACKS.controlMs)]);
  if (!navigator.serviceWorker.controller) throw new Error("背景下載沒有啟動");
}

async function fetchList(name) {
  const response = await fetch(name, { cache: "no-store" });
  if (!response.ok) throw new Error(`資源清單下載失敗（${response.status}）`);
  return response.text();
}

const nameOf = ({ path }) => path.split("/").pop();

async function bytesFrom(base, source, signal) {
  const response = await fetch(base + source.key, { cache: "no-store", signal });
  if (!response.ok) throw new Error(`${nameOf(source)} 下載失敗（${response.status}）`);
  return { body: await response.arrayBuffer(), type: response.headers.get("Content-Type") ?? "application/octet-stream" };
}

async function keepFile(cache, base, file, body, type) {
  if (!hexOf(await window.crypto.subtle.digest("SHA-256", body)).startsWith(file.hash)) throw new Error(`${nameOf(file)} 內容不完整`);
  await cache.put(base + file.key, new Response(body, { headers: { "Content-Type": type } }));
}

async function fetchJob(cache, base, { bundle, files }, signal) {
  const { body, type } = await bytesFrom(base, bundle ?? files[0], signal);
  const partOf = (file) => (bundle ? body.slice(bundle.places.get(file), bundle.places.get(file) + file.bytes) : body);
  await Promise.all(files.map((file) => keepFile(cache, base, file, partOf(file), bundle?.type ?? type)));
}

const hopeless = (error) => error.name === "AbortError" || error.name === "QuotaExceededError";

async function fetchPatiently(cache, base, job, signal, attempt = 1) {
  try {
    await fetchJob(cache, base, job, signal);
  } catch (error) {
    if (hopeless(error) || attempt >= PACKS.tries) throw error;
    await wait(PACKS.retryMs * attempt);
    await fetchPatiently(cache, base, job, signal, attempt + 1);
  }
}

async function removeKeys(cache, base, keys) {
  await Promise.all(keys.map((key) => cache.delete(base + key)));
}

export async function openPacks() {
  const name = listName();
  if (!name || !supported()) return null;
  const base = new URL("./", document.baseURI).href;
  const text = await fetchList(name);
  const list = listFrom(JSON.parse(text));
  const cache = await caches.open(PACKS.cache);
  await cache.put(base + name, new Response(text, { headers: { "Content-Type": "application/json" } }));
  await takeControl();
  const keysNow = async () => new Set((await cache.keys()).map(({ url }) => url.slice(base.length)));
  let kept = await keysNow();
  let installed = readInstalled();

  async function release(keys, next) {
    installed = next;
    writeInstalled(installed);
    await removeKeys(cache, base, keys);
    kept = await keysNow();
  }
  const without = (city) => Object.fromEntries(Object.entries(installed).filter(([other]) => other !== city));
  const remove = (city) => release(releasedBy(list, kept, city, installed), without(city));

  async function download(files, onProgress, signal) {
    const queue = jobsFor(list, files, PACKS.bundleAtLeast);
    const stop = new AbortController();
    signal.addEventListener("abort", () => stop.abort());
    let done = 0;
    const worker = async () => {
      for (let job = queue.shift(); job; job = queue.shift()) {
        await fetchPatiently(cache, base, job, stop.signal);
        done += bytesOf(job.files);
        onProgress(done);
      }
    };
    const lines = window.matchMedia("(pointer: coarse)").matches ? PACKS.connections.touch : PACKS.connections.wide;
    try {
      await Promise.all(Array.from({ length: lines }, worker));
    } finally {
      stop.abort();
      kept = await keysNow();
    }
  }

  await removeKeys(cache, base, outdated(list, kept));
  kept = await keysNow();
  for (const city of expired(installed, Date.now(), PACKS.keepDays)) await remove(city);

  return Object.freeze({
    has: (city, kind) => packOf(list, city, kind) !== null,
    lacking: (city, kind) => missing(packOf(list, city, kind), kept),
    bytesOf,
    download,
    remove,
    clear: () => release([...kept].filter((key) => key !== name), {}),
    markUsed: (city) => {
      installed = { ...installed, [city]: Object.freeze({ usedAt: Date.now() }) };
      writeInstalled(installed);
    },
    installed: () => Object.entries(installed).map(([city, { usedAt }]) => ({ city, usedAt, releases: bytesOfKeys(list, releasedBy(list, kept, city, installed)) })),
    isInstalled: (city) => Object.hasOwn(installed, city),
    bytesKept: () => keptBytes(list, kept),
  });
}
