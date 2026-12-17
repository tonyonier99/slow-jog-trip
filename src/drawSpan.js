const SKIPPED = Number.MAX_SAFE_INTEGER;

// three.js r180：drawRange 的 count 是 0 時仍會送出一次空的繪製；起點超過資料長度，renderBufferDirect 才會整個跳過。
export function setSpan(geometry, start, count) {
  if (count > 0) geometry.setDrawRange(start, count);
  else geometry.setDrawRange(SKIPPED, 0);
}
