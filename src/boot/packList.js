const DAY_MS = 86400000;

export function indexesOf(text) {
  return text.split(",").filter(Boolean).flatMap((part) => {
    const [from, to = from] = part.split("-").map(Number);
    return Array.from({ length: to - from + 1 }, (_, step) => from + step);
  });
}

export function listFrom(raw) {
  if (!Array.isArray(raw?.files) || typeof raw.packs !== "object" || raw.packs === null) throw new Error("資源清單的格式不對");
  const files = raw.files.map(([path, hash, bytes]) => Object.freeze({ path, bytes, hash, key: `${encodeURI(path)}?v=${hash}` }));
  const packs = Object.fromEntries(Object.entries(raw.packs).map(([city, kinds]) => [city, Object.fromEntries(Object.entries(kinds).map(([kind, text]) => [kind, indexesOf(text).map((index) => files[index])]))]));
  return Object.freeze({ files, packs });
}

export const kindFor = ({ tier, lean = false }) => {
  if (tier === "eco" || tier === "low") return "low";
  return lean ? `${tier}-lean` : tier;
};

export const bytesOf = (files) => files.reduce((sum, { bytes }) => sum + bytes, 0);
export const packOf = (list, city, kind) => list.packs[city]?.[kind] ?? null;
export const missing = (files, kept) => files.filter(({ key }) => !kept.has(key));
export const outdated = (list, kept) => {
  const current = new Set(list.files.map(({ key }) => key));
  return [...kept].filter((key) => key.includes("?v=") && !current.has(key));
};

const keysOfCity = (list, city) => new Set(Object.values(list.packs[city] ?? {}).flatMap((files) => files.map(({ key }) => key)));

export function releasedBy(list, kept, city, installed) {
  const rest = Object.keys(installed).filter((other) => other !== city);
  if (rest.length === 0) return [...kept].filter((key) => key.includes("?v="));
  const needed = new Set(rest.flatMap((other) => [...keysOfCity(list, other)]));
  return [...keysOfCity(list, city)].filter((key) => kept.has(key) && !needed.has(key));
}

export const expired = (installed, nowMs, keepDays) => Object.entries(installed).filter(([, { usedAt }]) => nowMs - usedAt > keepDays * DAY_MS).map(([city]) => city);

export function keptBytes(list, kept) {
  return bytesOf(list.files.filter(({ key }) => kept.has(key)));
}

export const bytesOfKeys = (list, keys) => {
  const wanted = new Set(keys);
  return bytesOf(list.files.filter(({ key }) => wanted.has(key)));
};
