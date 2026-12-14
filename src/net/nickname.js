import { NICKNAME } from "./netConfig.js";

const ALLOWED = /[\p{L}\p{N}\p{M} _.\-・]/u;

export function cleanNickname(raw) {
  if (typeof raw !== "string") return "";
  const kept = Array.from(raw.normalize("NFKC")).filter((char) => ALLOWED.test(char)).join("");
  return Array.from(kept.replace(/ +/g, " ").trim()).slice(0, NICKNAME.longest).join("").trim();
}

export const nicknameFor = (raw, id) => cleanNickname(raw) || `${NICKNAME.fallback} ${id.slice(-NICKNAME.tail).toUpperCase()}`;
