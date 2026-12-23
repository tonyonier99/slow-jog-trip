import { TRAFFIC_SOUND } from "./audioConfig.js";

const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

async function loadBuffer(context, file) {
  const response = await fetch(file);
  if (!response.ok) throw new Error(`下載失敗（${response.status}）`);
  return context.decodeAudioData(await response.arrayBuffer());
}

function voiceFor(context, out, { buffer, loop }, turn) {
  const [gain, pan, source] = [context.createGain(), context.createStereoPanner(), context.createBufferSource()];
  gain.gain.value = 0;
  Object.assign(source, { buffer, loop: true, loopStart: TRAFFIC_SOUND.pad, loopEnd: TRAFFIC_SOUND.pad + loop });
  source.connect(gain).connect(pan).connect(out);
  source.start(0, TRAFFIC_SOUND.pad + loop * turn);
  return { gain, pan, source };
}

export function heardAs({ away, side, speed }, { level, pitch }) {
  const { near, far, idle, full, spread } = TRAFFIC_SOUND;
  const pace = clamp(speed / full, 0, 1);
  const reach = (near / Math.max(near, away)) * clamp((far - away) / (far * 0.4), 0, 1);
  return { gain: level * reach * (idle + (1 - idle) * pace), rate: pitch[0] + (pitch[1] - pitch[0]) * pace, pan: side * spread * clamp(away / near, 0, 1) };
}

export function createTrafficSound(context, out, report) {
  let voices = null;
  let asked = false;

  function ask() {
    asked = true;
    Promise.all(Object.entries(TRAFFIC_SOUND.kinds).map(async ([kind, spec]) => [kind, { ...spec, buffer: await loadBuffer(context, spec.file) }]))
      .then((loaded) => { voices = loaded.map(([kind, spec]) => ({ kind, spec, list: Array.from({ length: spec.voices }, (_, index) => voiceFor(context, out, spec, index / spec.voices)) })); })
      .catch((error) => report(`車聲讀不到（${error.message}），街上的車沒有聲音`));
  }

  return {
    frame({ on, cars, now }) {
      if (on && cars.length > 0 && !asked) ask();
      if (!voices) return;
      voices.forEach(({ kind, spec, list }) => {
        const near = on ? cars.filter((car) => car.kind === kind) : [];
        list.forEach(({ gain, pan, source }, index) => {
          const { gain: level, rate, pan: side } = near[index] ? heardAs(near[index], spec) : { gain: 0, rate: spec.pitch[0], pan: 0 };
          gain.gain.setTargetAtTime(level, now, TRAFFIC_SOUND.ease);
          source.playbackRate.setTargetAtTime(rate, now, TRAFFIC_SOUND.ease);
          pan.pan.setTargetAtTime(side, now, TRAFFIC_SOUND.ease);
        });
      });
    },
  };
}
