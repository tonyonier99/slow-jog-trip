const WORDS = Object.freeze({
  asking: "請允許使用鏡頭",
  loading: "準備鏡頭中",
  unseen: "退後到看得到雙肩",
  close: "再退後一點",
  moving: "站好，馬上開始",
  ready: "站好，馬上開始",
});

const byId = (id) => document.getElementById(id);
const hasKeys = () => window.matchMedia("(pointer: fine)").matches;

export function createReadyView({ onRetry, onSkip, onCancel }) {
  let shown = null;
  byId("ready-retry-button").addEventListener("click", onRetry);
  byId("ready-skip-button").addEventListener("click", onSkip);
  byId("ready-cancel-button").addEventListener("click", onCancel);

  return function draw({ camera, trouble, stance }) {
    const failed = camera === "failed";
    const words = failed ? trouble.title : WORDS[camera === "on" ? stance : camera];
    if (words === shown) return;
    shown = words;
    byId("ready").dataset.near = String(camera !== "on");
    byId("ready-title").textContent = words;
    byId("ready-hint").textContent = failed ? trouble.hint : "";
    byId("ready-retry-button").hidden = !failed;
    byId("ready-skip-button").hidden = failed ? !hasKeys() : camera !== "on";
    byId("ready-skip-button").textContent = failed ? "用方向鍵跑" : "直接開始";
  };
}
