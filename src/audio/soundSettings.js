import { AUDIO } from "./audioConfig.js";

const isRecord = (value) => typeof value === "object" && value !== null && !Array.isArray(value);

export function settingsFrom(raw) {
  const { defaults, tempos, switches } = AUDIO;
  let saved = null;
  try {
    saved = raw === null ? null : JSON.parse(raw);
  } catch {
    saved = null;
  }
  if (!isRecord(saved)) return defaults;
  const flags = Object.fromEntries(switches.map(({ id }) => [id, typeof saved[id] === "boolean" ? saved[id] : defaults[id]]));
  return Object.freeze({ ...flags, bpm: tempos.includes(saved.bpm) ? saved.bpm : defaults.bpm });
}
