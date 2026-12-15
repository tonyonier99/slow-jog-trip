import { MUSIC } from "./audioConfig.js";
import { createBufferMusic } from "./musicBuffer.js";
import { beatOffset, musicRate, startAt, trimFor } from "./musicTiming.js";

const IDLE = Object.freeze({ playing: false, checkedAt: -Infinity, pauseAt: null, failed: false });

function wire(context, out) {
  const audio = new Audio(MUSIC.file);
  const gain = context.createGain();
  audio.loop = true;
  audio.preload = "auto";
  gain.gain.value = 0;
  context.createMediaElementSource(audio).connect(gain).connect(out);
  return { audio, gain };
}

const fadeTo = ({ gain }, level, now) => gain.gain.setTargetAtTime(level, now, MUSIC.fadeSeconds / 3);

function begun(deck, state, now, rate, untilStep, report) {
  if (deck.audio.currentTime === 0) deck.audio.currentTime = startAt(untilStep, rate, MUSIC);
  deck.audio.playbackRate = rate;
  deck.audio.play().catch((error) => report(`音樂無法播放（${error.message}）`));
  fadeTo(deck, MUSIC.level, now);
  return { ...state, playing: true, pauseAt: null, checkedAt: now };
}

function followed(deck, state, now, rate, untilStep) {
  if (now - state.checkedAt < MUSIC.lock.everySeconds) return state;
  const wanted = rate * (1 + trimFor(beatOffset(deck.audio.currentTime, untilStep, rate, MUSIC), MUSIC.lock));
  if (Math.abs(wanted - deck.audio.playbackRate) >= MUSIC.lock.minChange) deck.audio.playbackRate = wanted;
  return { ...state, checkedAt: now };
}

function rested(deck, state, now) {
  if (state.playing) {
    fadeTo(deck, 0, now);
    return { ...state, playing: false, pauseAt: now + MUSIC.fadeSeconds };
  }
  if (state.pauseAt === null || now < state.pauseAt) return state;
  deck.audio.pause();
  return { ...state, pauseAt: null };
}

export function createMusic(context, out, report) {
  if (window.matchMedia(MUSIC.bufferWhen).matches) return createBufferMusic(context, out, report);
  const deck = wire(context, out);
  let state = IDLE;
  deck.audio.addEventListener("error", () => {
    if (!state.failed) report("音樂檔讀不到，這一場沒有音樂");
    state = { ...state, failed: true };
  });
  return {
    prime() {
      if (!state.playing && deck.audio.paused) deck.audio.play().then(() => (state.playing ? null : deck.audio.pause())).catch(() => null);
    },
    frame({ on, stepsPerMinute, nextStepAt, now }) {
      if (!on || state.failed || nextStepAt === null) {
        state = rested(deck, state, now);
        return;
      }
      const rate = musicRate(stepsPerMinute, MUSIC);
      const untilStep = Math.max(0, nextStepAt - now);
      state = state.playing ? followed(deck, state, now, rate, untilStep) : begun(deck, state, now, rate, untilStep, report);
    },
  };
}
