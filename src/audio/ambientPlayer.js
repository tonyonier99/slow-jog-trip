import { AMBIENT } from "./audioConfig.js";

const curve = (from, to) => Float32Array.from({ length: AMBIENT.curveSteps }, (_, step) => Math.sin(((from + ((to - from) * step) / (AMBIENT.curveSteps - 1)) * Math.PI) / 2));
const FADE_IN = curve(0, 1);
const FADE_OUT = curve(1, 0);

export const ambientFileFor = (cityId) => `${AMBIENT.folder}${AMBIENT.byCity[cityId] ?? AMBIENT.fallback}.mp3`;

async function loadBuffer(context, file) {
  const response = await fetch(file);
  if (!response.ok) throw new Error(`下載失敗（${response.status}）`);
  return context.decodeAudioData(await response.arrayBuffer());
}

function playOnce(context, out, buffer, startAt) {
  const { overlapSeconds: lap, padSeconds: pad } = AMBIENT;
  const length = buffer.duration - pad * 2;
  const source = context.createBufferSource();
  const fade = context.createGain();
  source.buffer = buffer;
  fade.gain.setValueCurveAtTime(FADE_IN, startAt, lap);
  fade.gain.setValueCurveAtTime(FADE_OUT, startAt + length - lap, lap);
  source.connect(fade).connect(out);
  source.start(startAt, pad, length);
  return startAt + length - lap;
}

export function createAmbient(context, out, file, report) {
  const gain = context.createGain();
  gain.gain.value = 0;
  gain.connect(out);
  let state = Object.freeze({ buffer: null, asked: false, failed: false, nextAt: 0, on: false });

  function ask() {
    state = { ...state, asked: true };
    loadBuffer(context, file)
      .then((buffer) => { state = { ...state, buffer }; })
      .catch((error) => {
        state = { ...state, failed: true };
        report(`環境音讀不到（${error.message}），這一場沒有環境音`);
      });
  }

  return {
    frame({ on, now }) {
      if (state.failed) return;
      if (on && !state.asked) ask();
      if (on !== state.on) gain.gain.setTargetAtTime(on ? AMBIENT.level : 0, now, AMBIENT.fadeSeconds / 3);
      state = { ...state, on };
      if (!on || !state.buffer || state.nextAt > now + AMBIENT.aheadSeconds) return;
      state = { ...state, nextAt: playOnce(context, gain, state.buffer, Math.max(state.nextAt, now)) };
    },
  };
}
