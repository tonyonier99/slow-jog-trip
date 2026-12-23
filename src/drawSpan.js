const SKIPPED = Number.MAX_SAFE_INTEGER;

export function setSpan(geometry, start, count) {
  if (count > 0) geometry.setDrawRange(start, count);
  else geometry.setDrawRange(SKIPPED, 0);
}
