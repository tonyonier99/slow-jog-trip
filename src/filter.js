export const follow = (previous, next, ratePerSecond, seconds) =>
  previous === null ? next : previous + (next - previous) * Math.min(1, ratePerSecond * seconds);
