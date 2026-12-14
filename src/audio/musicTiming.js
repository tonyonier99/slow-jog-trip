const SECONDS_PER_MINUTE = 60;

const stepGapOf = (track) => SECONDS_PER_MINUTE / (track.bpm * track.stepsPerBeat);
const wrapped = (value, size) => ((value % size) + size) % size;

export const musicRate = (stepsPerMinute, track) => stepsPerMinute / (track.bpm * track.stepsPerBeat);

export function beatOffset(musicSeconds, secondsUntilStep, rate, track) {
  const gap = stepGapOf(track);
  const past = wrapped(musicSeconds + secondsUntilStep * rate - track.firstBeat, gap);
  return past > gap / 2 ? past - gap : past;
}

export function startAt(secondsUntilStep, rate, track) {
  const gap = stepGapOf(track);
  return wrapped(track.firstBeat - secondsUntilStep * rate, gap);
}

export function trimFor(offset, { lockSeconds, maxTrim, deadSeconds }) {
  if (Math.abs(offset) <= deadSeconds) return 0;
  return Math.max(-maxTrim, Math.min(maxTrim, -offset / lockSeconds));
}
