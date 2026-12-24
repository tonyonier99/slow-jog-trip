import { failOn } from "./curtain.js";
import { openPacks } from "./packStore.js";

const query = new URLSearchParams(window.location.search);
const playGame = () => import("../main.js");

async function open() {
  const packsLater = openPacks().catch(() => null);
  const { openDoor } = await import("./landing.js");
  return openDoor({ packsLater, query, playGame: () => playGame().catch(sayBroken) });
}

function sayBroken() {
  const message = "網路連線有問題，遊戲沒有載完。連上網路後重新整理頁面";
  if (failOn(message)) return;
  const status = document.getElementById("status");
  status.hidden = false;
  status.textContent = message;
}

(query.has("dev") || query.has("scene") ? playGame() : open()).catch(sayBroken);
