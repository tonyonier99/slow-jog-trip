import { AUDIO, BLOW_VOICES, VOICES } from "./audioConfig.js";
import { ambientFileFor, createAmbient } from "./ambientPlayer.js";
import { beatsUntil, initialBeat } from "./beatClock.js";
import { createMusic } from "./musicPlayer.js";
import { settingsFrom } from "./soundSettings.js";
import { createTrafficSound } from "./trafficSound.js";
import { noiseBuffer, playVoice } from "./voices.js";

const STORAGE_TROUBLE = "這個瀏覽器不允許儲存設定，重新整理後聲音設定會回到預設";

function recall(report) {
  try {
    return localStorage.getItem(AUDIO.storageKey);
  } catch {
    report(STORAGE_TROUBLE);
    return null;
  }
}

function remember(settings, report) {
  try {
    localStorage.setItem(AUDIO.storageKey, JSON.stringify(settings));
  } catch {
    report(STORAGE_TROUBLE);
  }
}

const varied = (spread) => 1 + (Math.random() * 2 - 1) * spread;
const WAITING = Object.freeze({ scenic: false, phase: "home", countdownLeft: 0, blows: Object.freeze([]), bumps: 0, cars: Object.freeze([]) });
const QUIET = Object.freeze({ beat: initialBeat, flashes: Object.freeze([]), counted: null, phaseBefore: "home", reached: false });

function claimSession({ backdrop }) {
  if (navigator.audioSession) navigator.audioSession.type = backdrop !== "none" ? AUDIO.session.music : AUDIO.session.quiet;
}

function build(report) {
  const context = new AudioContext();
  const out = context.createGain();
  out.gain.value = AUDIO.master;
  out.connect(context.destination);
  return { context, out, noise: noiseBuffer(context), music: createMusic(context, out, report) };
}

const streetSounds = ({ context, out }, cityId, report) => ({ ambient: createAmbient(context, out, ambientFileFor(cityId), report), traffic: createTrafficSound(context, out, report) });

function countdownCues(cue, heard, { phase, countdownLeft, reached = false }) {
  const counted = phase === "countdown" ? Math.ceil(countdownLeft) : null;
  if (counted !== null && counted !== heard.counted) cue("count");
  if (phase === "running" && heard.phaseBefore === "countdown") cue("go");
  if (reached && !heard.reached) cue("done");
  if (phase === "summary" && heard.phaseBefore !== "summary") cue("done");
  return counted;
}

function beatCues(cue, heard, bpm, now, audible) {
  const due = beatsUntil(heard.beat, bpm, now, now + AUDIO.lookaheadSeconds);
  if (audible) due.times.forEach((when) => cue("beat", when));
  const waiting = [...heard.flashes, ...due.times];
  return { beat: due.state, flashes: waiting.filter((when) => when > now), flashed: waiting.some((when) => when <= now) };
}

export function createAudio(report) {
  let settings = settingsFrom(recall(report));
  let sound = null;
  let street = null;
  let taken = false;
  let heard = QUIET;
  let onBeat = () => {};

  function unlock() {
    try {
      sound ??= build(report);
      claimSession(settings);
      if (settings.backdrop === "music") sound.music.prime();
      if (sound.context.state !== "running") sound.context.resume().catch((error) => report(`聲音無法啟動（${error.message}）`));
    } catch (error) {
      report(`這個瀏覽器無法播放聲音（${error.message}）`);
    }
  }

  const running = () => sound?.context.state === "running";
  const play = (name) => playVoice(sound.context, sound.out, sound.noise, VOICES[name], sound.context.currentTime);
  const ring = (name) => { if (settings.effects && running()) play(name); };

  function step(input) {
    const now = sound.context.currentTime;
    const cue = (name, when = now, shape = {}) => playVoice(sound.context, sound.out, sound.noise, VOICES[name], when, shape);
    const counted = settings.effects ? countdownCues(cue, heard, input) : null;
    if (settings.effects) input.blows.forEach((kind) => cue(BLOW_VOICES[kind]));
    if (settings.effects) Array.from({ length: Math.min(input.bumps, AUDIO.bumpsPerFrame) }, () => cue("bounce", now, { level: varied(AUDIO.vary), pitch: varied(AUDIO.vary) }));
    const clicking = settings.beat && !input.scenic && input.phase === "running";
    const beats = beatCues(cue, heard, settings.bpm, now, clicking);
    if (beats.flashed && clicking) onBeat();
    const backdrop = input.scenic && settings.backdrop === "music" ? "ambient" : settings.backdrop;
    street?.ambient.frame({ on: backdrop === "ambient", now });
    street?.traffic.frame({ on: settings.effects && input.phase !== "home", cars: input.cars, now });
    sound.music.frame({ on: backdrop === "music", stepsPerMinute: settings.bpm, nextStepAt: beats.beat.nextAt, now });
    heard = { beat: beats.beat, flashes: beats.flashes, counted, phaseBefore: input.phase, reached: input.reached === true };
  }

  function frame(input, cityId) {
    taken = true;
    if (!running()) return;
    street ??= streetSounds(sound, cityId, report);
    step(input);
  }

  function hum() {
    if (!taken && running()) step(WAITING);
    return !taken;
  }

  function press(name) {
    unlock();
    if (settings.effects && sound) play(name);
  }

  return {
    unlock,
    frame,
    hum,
    press,
    ring,
    settings: () => settings,
    set(changes) {
      settings = Object.freeze({ ...settings, ...changes });
      remember(settings, report);
      if (sound) claimSession(settings);
    },
    listenBeat(handler) {
      onBeat = handler;
    },
  };
}
