const CACHE = new URL(self.location.href).searchParams.get("cache");
const LIST = "packs.json";
const UNTOUCHED = "src/boot/";
const scope = self.registration.scope;
const scopePath = new URL(scope).pathname;
let opened = null;
let known = null;

const openCache = () => (opened ??= caches.open(CACHE));

async function readHashes() {
  const kept = await (await openCache()).match(scope + LIST);
  if (!kept) return new Map();
  const { files } = await kept.json();
  return new Map(files.map(([path, hash]) => [path, hash]));
}

const hashes = () => (known ??= readHashes());

async function freshHashes() {
  try {
    const latest = await fetch(scope + LIST, { cache: "no-store" });
    if (latest.ok) await (await openCache()).put(scope + LIST, latest);
  } catch {
  }
  return readHashes();
}

function forget() {
  opened = null;
  known = null;
}

const hexOf = (buffer) => [...new Uint8Array(buffer)].map((byte) => byte.toString(16).padStart(2, "0")).join("");

async function keep(cache, address, hash, body, headers) {
  const digest = hexOf(await crypto.subtle.digest("SHA-256", body));
  if (digest.startsWith(hash)) await cache.put(address, new Response(body, { headers }));
}

async function answer(event, path) {
  const hash = (await hashes()).get(path);
  if (!hash) return fetch(event.request);
  const address = `${scope}${encodeURI(path)}?v=${hash}`;
  const cache = await openCache();
  const kept = await cache.match(address);
  if (kept) return kept;
  const response = await fetch(address, { cache: "no-store" });
  if (!response.ok) return response;
  const body = await response.arrayBuffer();
  const headers = { "Content-Type": response.headers.get("Content-Type") ?? "application/octet-stream" };
  event.waitUntil(keep(cache, address, hash, body.slice(0), headers).catch(() => null));
  return new Response(body, { headers });
}

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
self.addEventListener("message", (event) => {
  if (event.data !== "refresh") return;
  forget();
  event.waitUntil(self.clients.claim().then(() => event.ports[0].postMessage("ready")));
});
self.addEventListener("fetch", (event) => {
  const { method, mode, headers, url } = event.request;
  const { pathname, search } = new URL(url);
  if (mode === "navigate" && url.startsWith(scope)) {
    known = freshHashes();
    event.waitUntil(known);
    return;
  }
  if (method !== "GET" || search || headers.has("range") || !url.startsWith(scope)) return;
  const path = decodeURI(pathname.slice(scopePath.length));
  if (!path || path === LIST || path.startsWith(UNTOUCHED)) return;
  event.respondWith(answer(event, path));
});
