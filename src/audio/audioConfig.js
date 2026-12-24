const noise = (filter, hz, gain, decay, q = 0.7) => Object.freeze({ kind: "noise", filter, hz, q, gain, decay, delay: 0 });
const tone = (wave, from, to, gain, decay, delay = 0) => Object.freeze({ kind: "tone", wave, from, to, gain, decay, delay });

export const AUDIO = Object.freeze({
  storageKey: "sound",
  defaults: Object.freeze({ beat: true, effects: true, backdrop: "music", bpm: 150 }),
  switches: Object.freeze([Object.freeze({ id: "beat", label: "節拍器" }), Object.freeze({ id: "effects", label: "音效" })]),
  backdrops: Object.freeze([Object.freeze({ id: "music", label: "音樂" }), Object.freeze({ id: "ambient", label: "環境音" }), Object.freeze({ id: "none", label: "都不要" })]),
  tempos: Object.freeze([150, 160, 170, 180, 190]),
  master: 0.8,
  lookaheadSeconds: 0.12,
  attackSeconds: 0.004,
  tailSeconds: 0.05,
  silence: 0.0001,
  noiseSeconds: 1,
  vary: 0.12,
  bumpsPerFrame: 2,
  flashMs: 170,
  unlockOn: Object.freeze(["pointerup", "touchend", "click", "keydown"]),
  session: Object.freeze({ music: "playback", quiet: "auto" }),
  waitingMs: 60,
});

export const MUSIC = Object.freeze({
  file: "assets/audio/music/surf_shimmy.mp3",
  bpm: 85,
  firstBeat: 0.374,
  stepsPerBeat: 2,
  level: 0.5,
  fadeSeconds: 0.5,
  bufferWhen: "(pointer: coarse)",
  lock: Object.freeze({ everySeconds: 0.25, lockSeconds: 1.5, maxTrim: 0.06, deadSeconds: 0.025, minChange: 0.01 }),
});

export const AMBIENT = Object.freeze({
  folder: "assets/audio/ambient/",
  byCity: Object.freeze({ fengchia: "campus", meilun: "field", qijiaochuan: "stream", meilunshan: "forest", kamogawa: "stream", yuigahama: "beach", chishang: "farm" }),
  fallback: "town",
  level: 0.6,
  fadeSeconds: 0.8,
  overlapSeconds: 4,
  padSeconds: 0.15,
  aheadSeconds: 1,
  curveSteps: 32,
});

export const TRAFFIC_SOUND = Object.freeze({
  kinds: Object.freeze({
    car: Object.freeze({ file: "assets/audio/traffic/car.mp3", loop: 2.9, voices: 2, level: 0.9, pitch: Object.freeze([0.7, 1.05]) }),
    scooter: Object.freeze({ file: "assets/audio/traffic/scooter.mp3", loop: 1.1, voices: 3, level: 0.8, pitch: Object.freeze([0.62, 1.05]) }),
  }),
  pad: 0.1,
  near: 3,
  far: 45,
  idle: 0.16,
  full: 11,
  spread: 0.8,
  ease: 0.12,
});

export const VOICES = Object.freeze({
  beat: Object.freeze([tone("triangle", 1100, 1100, 0.22, 0.035), tone("sine", 130, 55, 0.42, 0.09)]),
  hit: Object.freeze([noise("lowpass", 1300, 0.55, 0.08), tone("sine", 190, 60, 0.65, 0.13)]),
  fall: Object.freeze([noise("lowpass", 500, 0.5, 0.22), tone("sine", 110, 40, 0.7, 0.25)]),
  bounce: Object.freeze([noise("lowpass", 700, 0.3, 0.05), tone("sine", 170, 95, 0.36, 0.07)]),
  count: Object.freeze([tone("sine", 660, 660, 0.32, 0.14)]),
  go: Object.freeze([tone("sine", 990, 990, 0.36, 0.32)]),
  done: Object.freeze([tone("sine", 784, 784, 0.28, 0.25), tone("sine", 1047, 1047, 0.28, 0.5, 0.18)]),
  tap: Object.freeze([noise("bandpass", 2600, 0.16, 0.018, 1.2), tone("sine", 587, 880, 0.16, 0.055)]),
  back: Object.freeze([noise("bandpass", 1500, 0.14, 0.02, 1.2), tone("sine", 659, 440, 0.16, 0.08)]),
  pick: Object.freeze([noise("bandpass", 2600, 0.14, 0.02, 1.2), tone("triangle", 587, 587, 0.15, 0.09), tone("triangle", 880, 880, 0.17, 0.2, 0.07)]),
  start: Object.freeze([noise("bandpass", 2200, 0.14, 0.03, 0.9), tone("triangle", 440, 440, 0.15, 0.12), tone("triangle", 587, 587, 0.15, 0.14, 0.08), tone("triangle", 659, 659, 0.15, 0.16, 0.16), tone("triangle", 880, 880, 0.18, 0.5, 0.24)]),
  arrive: Object.freeze([noise("bandpass", 900, 0.22, 0.5, 0.5), tone("sine", 440, 440, 0.12, 0.5), tone("sine", 659, 659, 0.12, 0.6, 0.1), tone("sine", 880, 880, 0.14, 0.9, 0.2)]),
});

export const BLOW_VOICES = Object.freeze({ chest: "hit", head: "hit", down: "fall" });
