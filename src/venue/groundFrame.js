import * as THREE from "three";
import { VENUES } from "./venueConfig.js";

const DEG = Math.PI / 180;

export const NOISE_GLSL = `
float venueHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float venueNoise(vec2 p) {
  vec2 cell = floor(p);
  vec2 blend = smoothstep(0.0, 1.0, fract(p));
  return mix(mix(venueHash(cell), venueHash(cell + vec2(1.0, 0.0)), blend.x), mix(venueHash(cell + vec2(0.0, 1.0)), venueHash(cell + vec2(1.0, 1.0)), blend.x), blend.y);
}`;

export const FRAME_GLSL = `${NOISE_GLSL}
uniform vec4 uVenueFrame;
uniform vec2 uVenueTrack;
vec2 venueLocal(vec2 p) {
  vec2 d = p - uVenueFrame.xy;
  return vec2(dot(d, uVenueFrame.zw), dot(d, vec2(uVenueFrame.w, -uVenueFrame.z)));
}
float venueRim(vec2 uw) { return length(vec2(uw.x - clamp(uw.x, -uVenueTrack.x, uVenueTrack.x), uw.y)) - uVenueTrack.y; }`;

export const BOX_GLSL = `
float venueBox(vec2 f, vec2 low, vec2 high) {
  vec2 soft = max(fwidth(f), vec2(0.0001));
  vec2 inside = smoothstep(low - soft, low + soft, f) * (1.0 - smoothstep(high - soft, high + soft, f));
  return inside.x * inside.y;
}`;

export const glsl = (value) => Number(value).toFixed(4);
export const glslVec3 = ([r, g, b]) => `vec3(${glsl(r)}, ${glsl(g)}, ${glsl(b)})`;

export function frameUniforms(track) {
  const turn = track.axisDeg * DEG;
  return {
    uVenueFrame: { value: new THREE.Vector4(track.centre[0], track.centre[1], Math.cos(turn), Math.sin(turn)) },
    uVenueTrack: { value: new THREE.Vector2(track.straight / 2, track.radius) },
  };
}

export function venueIdOf(venue) {
  const found = Object.entries(VENUES).find(([, spec]) => spec === venue);
  if (!found) throw new Error("地面外觀找不到這個場地的代號（場地設定不在 VENUES 裡）");
  return found[0];
}
