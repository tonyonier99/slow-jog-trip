import { NICKNAME } from "./netConfig.js";
import { cleanNickname, nicknameFor } from "./nickname.js";

const STORAGE_TROUBLE = "這個瀏覽器不允許儲存設定，重新整理後暱稱要重填";
const ID_LENGTH = 16;

function recall(report) {
  try {
    return localStorage.getItem(NICKNAME.storageKey);
  } catch {
    report(STORAGE_TROUBLE);
    return null;
  }
}

function remember(value, report) {
  try {
    localStorage.setItem(NICKNAME.storageKey, value);
  } catch {
    report(STORAGE_TROUBLE);
  }
}

export function createIdentity(report) {
  const field = document.getElementById("nickname-field");
  const id = crypto.randomUUID().replaceAll("-", "").slice(0, ID_LENGTH);
  let typed = cleanNickname(recall(report));
  field.value = typed;
  field.placeholder = nicknameFor("", id);
  field.addEventListener("input", () => {
    typed = cleanNickname(field.value);
    remember(typed, report);
  });
  field.addEventListener("change", () => {
    field.value = typed;
  });
  field.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.isComposing) field.blur();
  });
  return { id, name: () => nicknameFor(typed, id) };
}
