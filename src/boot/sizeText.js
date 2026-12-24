const MEGABYTE = 1048576;
const WHOLE_FROM = 10;
const amount = (bytes) => {
  const value = bytes / MEGABYTE;
  return value >= WHOLE_FROM ? String(Math.round(value)) : Math.max(0.1, value).toFixed(1);
};

export const megabytes = (bytes) => `${amount(bytes)} MB`;

export function progressText({ done, total, elapsedMs, afterMs }) {
  const share = `${done === 0 ? 0 : amount(done)} / ${megabytes(total)}`;
  if (elapsedMs < afterMs || done === 0 || done === total) return share;
  const seconds = Math.ceil(((total - done) / done) * (elapsedMs / 1000));
  return `${share}・約剩 ${seconds < 60 ? `${seconds} 秒` : `${Math.ceil(seconds / 60)} 分鐘`}`;
}
