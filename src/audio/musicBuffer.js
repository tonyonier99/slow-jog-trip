import { MUSIC } from "./audioConfig.js";
import { musicRate } from "./musicTiming.js";

const SECONDS_PER_MINUTE = 60;
const stepGap = SECONDS_PER_MINUTE / (MUSIC.bpm * MUSIC.stepsPerBeat);
const IDLE = Object.freeze({ source: null, rate: null, startedAt: 0, offset: MUSIC.firstBeat, stopAt: null });

async function decoded(context) {
  const response = await fetch(MUSIC.file);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return context.decodeAudioData(await response.arrayBuffer());
}

function positionAt(state, when, length) {
  if (state.source === null) return state.offset;
  return (state.offset + Math.max(0, when - state.startedAt) * state.rate) % length;
}

function nextBeatFrom(position, length) {
  const aligned = MUSIC.firstBeat + Math.ceil((position - MUSIC.firstBeat) / stepGap - 1e-6) * stepGap;
  return aligned >= length ? MUSIC.firstBeat : aligned;
}

function halted(state, when, length) {
  if (state.source === null) return state;
  state.source.stop(when);
  return { ...IDLE, offset: positionAt(state, when, length) };
}

function started(context, gain, buffer, state, rate, when) {
  const before = halted(state, when, buffer.duration);
  const source = context.createBufferSource();
  const offset = nextBeatFrom(before.offset, buffer.duration);
  source.buffer = buffer;
  source.loop = true;
  source.playbackRate.value = rate;
  source.connect(gain);
  source.start(when, offset);
  return { source, rate, startedAt: when, offset, stopAt: null };
}

function rested(gain, state, now, length) {
  if (state.source === null) return state;
  if (state.stopAt === null) {
    gain.gain.setTargetAtTime(0, now, MUSIC.fadeSeconds / 3);
    return { ...state, stopAt: now + MUSIC.fadeSeconds };
  }
  return now < state.stopAt ? state : halted(state, now, length);
}

// iOS 的 WebKit：<audio> 接進 Web Audio 再改播放速度會斷斷續續、幾乎沒聲音；節拍器走的 AudioBufferSourceNode 正常（技術規範第 12 節）。
export function createBufferMusic(context, out, report) {
  const gain = context.createGain();
  let buffer = null;
  let failed = false;
  let asked = false;
  let state = IDLE;
  gain.gain.value = 0;
  gain.connect(out);
  const load = () => {
    if (asked) return;
    asked = true;
    decoded(context).then(
      (ready) => (buffer = ready),
      () => {
        failed = true;
        report("音樂檔讀不到，這一場沒有音樂");
      },
    );
  };
  return {
    prime: load,
    frame({ on, stepsPerMinute, nextStepAt, now }) {
      if (on) load();
      if (!on || failed || buffer === null || nextStepAt === null) {
        state = rested(gain, state, now, buffer?.duration ?? 1);
        return;
      }
      const rate = musicRate(stepsPerMinute, MUSIC);
      if (state.source !== null && state.rate === rate && state.stopAt === null) return;
      state = started(context, gain, buffer, state, rate, Math.max(now, nextStepAt));
      gain.gain.setTargetAtTime(MUSIC.level, now, MUSIC.fadeSeconds / 3);
    },
  };
}
