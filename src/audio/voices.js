import { AUDIO } from "./audioConfig.js";

export function noiseBuffer(context) {
  const buffer = context.createBuffer(1, Math.round(context.sampleRate * AUDIO.noiseSeconds), context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let index = 0; index < samples.length; index += 1) samples[index] = Math.random() * 2 - 1;
  return buffer;
}

function shaped(context, out, layer, when, level) {
  const gain = context.createGain();
  gain.gain.setValueAtTime(AUDIO.silence, when);
  gain.gain.linearRampToValueAtTime(layer.gain * level, when + AUDIO.attackSeconds);
  gain.gain.exponentialRampToValueAtTime(AUDIO.silence, when + AUDIO.attackSeconds + layer.decay);
  gain.connect(out);
  return gain;
}

function noiseLayer(context, out, noise, layer, when, { level }) {
  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  source.buffer = noise;
  filter.type = layer.filter;
  filter.frequency.value = layer.hz;
  filter.Q.value = layer.q;
  source.connect(filter).connect(shaped(context, out, layer, when, level));
  source.start(when, Math.random() * (noise.duration - layer.decay - AUDIO.tailSeconds * 2));
  source.stop(when + layer.decay + AUDIO.tailSeconds);
}

function toneLayer(context, out, noise, layer, when, { level, pitch }) {
  const source = context.createOscillator();
  source.type = layer.wave;
  source.frequency.setValueAtTime(layer.from * pitch, when);
  source.frequency.exponentialRampToValueAtTime(layer.to * pitch, when + layer.decay);
  source.connect(shaped(context, out, layer, when, level));
  source.start(when);
  source.stop(when + layer.decay + AUDIO.tailSeconds);
}

const LAYERS = Object.freeze({ noise: noiseLayer, tone: toneLayer });

export function playVoice(context, out, noise, layers, when, { level = 1, pitch = 1, pan = 0 } = {}) {
  const side = context.createStereoPanner();
  side.pan.value = pan;
  side.connect(out);
  layers.forEach((layer) => LAYERS[layer.kind](context, side, noise, layer, when + layer.delay, { level, pitch }));
}
