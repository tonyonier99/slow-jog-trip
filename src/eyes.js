import { startCamera } from "./pose.js";

const TROUBLES = Object.freeze({
  NotAllowedError: { title: "鏡頭沒有開放", hint: "到瀏覽器設定允許之後再試一次" },
  NotFoundError: { title: "找不到鏡頭", hint: "檢查有沒有接好" },
  NotReadableError: { title: "鏡頭正在被別的程式使用", hint: "關掉它再試一次" },
});
const UNKNOWN = Object.freeze({ title: "鏡頭打不開", hint: "檢查有沒有接好或被關掉" });
const NEEDS_HTTPS = Object.freeze({ title: "這個網址不能用鏡頭", hint: "要用 https 開頭的網址" });
const NEEDS_NETWORK = Object.freeze({ title: "人體偵測沒有載完", hint: "連上網路後再試一次" });

function troubleOf(error) {
  if (!navigator.mediaDevices) return NEEDS_HTTPS;
  return TROUBLES[error.name] ?? UNKNOWN;
}

const stopTracks = (video) => {
  video.srcObject?.getTracks().forEach((track) => track.stop());
  video.srcObject = null;
};

export function createEyes({ video, loadDetector }) {
  let camera = "off";
  let trouble = null;
  let detector = null;
  let loading = null;
  let missing = null;

  function become(next, why = null) {
    camera = next;
    trouble = why;
    document.body.dataset.camera = next;
  }

  function prepare() {
    if (detector || loading) return;
    missing = null;
    loading = loadDetector().then((made) => { detector = made; }, () => { missing = NEEDS_NETWORK; }).finally(() => { loading = null; });
  }

  async function open() {
    prepare();
    if (camera === "asking" || camera === "on") return;
    become("asking");
    try {
      await startCamera(video);
      if (camera === "asking") become("on");
      else stopTracks(video);
    } catch (error) {
      if (camera === "asking") become("failed", troubleOf(error));
    }
  }

  return {
    prepare,
    open,
    close() {
      stopTracks(video);
      become("off");
    },
    detector: () => (camera === "on" ? detector : null),
    state() {
      if (camera === "on" && missing) return { camera: "failed", trouble: missing };
      return { camera: camera === "on" && !detector ? "loading" : camera, trouble };
    },
  };
}
