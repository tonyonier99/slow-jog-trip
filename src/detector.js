import { HANDS, POSE } from "./config.js";
import { loadLandmarker, readBody, seenFrom } from "./pose.js";

const VISION_MODULE = "@mediapipe/tasks-vision";

function mainDetector(landmarker) {
  let arrived = null;
  return {
    where: "main",
    idle: () => true,
    handsReady: () => false,
    send(video, timeMs) {
      const began = performance.now();
      const seen = readBody(landmarker, video, timeMs);
      arrived = { timeMs, seen, hand: null, ms: performance.now() - began };
    },
    take() {
      const found = arrived;
      arrived = null;
      return found;
    },
    stop() {},
  };
}

// import.meta.resolve 在 iOS Safari 16.4 以前沒有，改從首頁的模組對照表讀網址
function moduleUrl(name) {
  const found = JSON.parse(document.querySelector('script[type="importmap"]').textContent).imports[name];
  if (!found) throw new Error(`首頁的模組對照表沒有 ${name}`);
  return found;
}

function bootWorker(fingers, delegate) {
  return new Promise((resolve, reject) => {
    const bundleUrl = moduleUrl(VISION_MODULE);
    const worker = new Worker(new URL("./detectWorker.js", import.meta.url), { type: "module" });
    const fail = (message) => {
      worker.terminate();
      reject(new Error(message));
    };
    worker.onerror = (event) => fail(`載入：${event.message || "背景偵測的程式載入失敗"}`);
    worker.onmessage = ({ data }) => {
      if (data.type === "ready") resolve(worker);
      else if (data.type === "failed") fail(`準備模型：${data.message}`);
    };
    worker.postMessage({ type: "init", bundleUrl, wasmUrl: POSE.wasmUrl, poseModelUrl: POSE.modelUrl, handModelUrl: fingers ? HANDS.modelUrl : null, delegate });
  });
}

// iOS 的 WebKit 有些版本不能直接從 <video> 做 ImageBitmap；失敗一次就改成先畫到畫布再轉（技術規範 §13 第 1b 條）
function frameGrabber() {
  const canvas = document.createElement("canvas");
  let direct = true;
  const drawn = (video) => {
    if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) Object.assign(canvas, { width: video.videoWidth, height: video.videoHeight });
    canvas.getContext("2d").drawImage(video, 0, 0);
    return createImageBitmap(canvas);
  };
  const viaCanvas = (video) => {
    direct = false;
    return drawn(video);
  };
  return (video) => (direct ? createImageBitmap(video).catch(() => viaCanvas(video)) : drawn(video));
}

function postFrame(worker, grab, video, message, onBroken) {
  grab(video).then(
    (bitmap) => worker.postMessage({ ...message, type: "frame", bitmap }, [bitmap]),
    (error) => onBroken(`取鏡頭畫面：${error.name} ${error.message}`),
  );
}

function workerDetector(worker, where, { onHands, onBroken }) {
  let sentAt = null;
  let arrived = null;
  let handsReady = false;
  const grab = frameGrabber();
  worker.onmessage = ({ data }) => {
    if (data.type === "result") {
      arrived = { timeMs: data.timeMs, seen: seenFrom(data.body), hand: data.hand, ms: performance.now() - sentAt };
      sentAt = null;
    } else if (data.type === "hands") {
      handsReady = data.ok;
      onHands(data);
    } else if (data.type === "failed") onBroken(`辨識：${data.message}`);
  };
  worker.onerror = (event) => onBroken(event.message || "背景偵測中斷");
  return {
    where,
    idle: () => sentAt === null,
    handsReady: () => handsReady,
    send(video, timeMs, job) {
      sentAt = performance.now();
      postFrame(worker, grab, video, { timeMs, job }, onBroken);
    },
    take() {
      const found = arrived;
      arrived = null;
      return found;
    },
    stop: () => worker.terminate(),
  };
}

async function startMain() {
  return mainDetector(await loadLandmarker());
}

async function startFirst(choice, fingers, events) {
  if (!choice.inWorker) {
    events.onSwitch("main", "");
    return startMain();
  }
  try {
    const detector = workerDetector(await bootWorker(fingers, choice.delegate), choice.where, events);
    events.onSwitch(choice.where, "");
    return detector;
  } catch (error) {
    events.onSwitch("main", error.message);
    return startMain();
  }
}

export async function createDetector({ choice, fingers, onHands, onSwitch }) {
  let current = null;
  const fallBack = (reason) => {
    if (current === null || current.where === "main") return;
    current.stop();
    current = null;
    onSwitch("main", reason);
    startMain().then((detector) => {
      current = detector;
    }, (error) => onSwitch("none", error.message));
  };
  current = await startFirst(choice, fingers, { onHands, onSwitch, onBroken: fallBack });
  return {
    where: () => current?.where ?? "none",
    idle: () => current !== null && current.idle(),
    handsReady: () => current?.handsReady() ?? false,
    send: (video, timeMs, job) => current.send(video, timeMs, job),
    take: () => current?.take() ?? null,
  };
}
