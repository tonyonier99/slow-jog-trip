const SECONDS_PER_MINUTE = 60;

export const initialBeat = Object.freeze({ nextAt: null });

export function beatsUntil(state, bpm, nowSeconds, untilSeconds) {
  const gap = SECONDS_PER_MINUTE / bpm;
  const late = state.nextAt !== null && state.nextAt < nowSeconds - gap;
  const first = state.nextAt === null || late ? nowSeconds : state.nextAt;
  const count = Math.max(0, Math.ceil((untilSeconds - first) / gap));
  return { times: Array.from({ length: count }, (_, index) => first + index * gap), state: { nextAt: first + count * gap } };
}
