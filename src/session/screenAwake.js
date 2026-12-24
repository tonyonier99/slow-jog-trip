import { showNotice } from "../notices.js";

const touch = () => window.matchMedia("(pointer: coarse)").matches;

function createScreenAwake(report) {
  let wanted = false;
  let held = null;
  let asking = false;
  let told = false;

  function complain() {
    if (told || !touch()) return;
    told = true;
    report("這台裝置沒辦法讓螢幕一直亮著，跑步時螢幕可能會自己關掉");
  }

  async function hold() {
    if (!wanted || held || asking || document.visibilityState !== "visible") return;
    asking = true;
    try {
      const lock = await navigator.wakeLock.request("screen");
      lock.addEventListener("release", () => { held = null; });
      held = lock;
      if (!wanted) await lock.release();
    } catch {
      complain();
    } finally {
      asking = false;
    }
  }

  document.addEventListener("visibilitychange", hold);
  return {
    keep(on) {
      wanted = on;
      if (on) hold();
      else held?.release();
    },
  };
}

let shared = null;
export function screenAwake() {
  shared ??= createScreenAwake(showNotice);
  return shared;
}
