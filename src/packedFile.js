// 讀壓成 .gz 的素材：規則見 docs/技術規範.md 第 9 節第 223 條。
const CAN_UNPACK = typeof DecompressionStream !== "undefined";

async function unpacked(url) {
  const response = await fetch(`${url}.gz`);
  if (!response.ok) throw new Error(`素材下載失敗（${response.status}）：${url}.gz`);
  const plain = await new Response(response.body.pipeThrough(new DecompressionStream("gzip"))).blob();
  return URL.createObjectURL(plain);
}

export async function loadPacked(loader, url) {
  if (!CAN_UNPACK) return loader.loadAsync(url);
  const readable = await unpacked(url);
  return loader.loadAsync(readable).finally(() => URL.revokeObjectURL(readable));
}
