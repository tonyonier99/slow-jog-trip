import { LEARNING } from "../config.js";

// 規則見 docs/技術規範.md 第 13 節第 9 條：量張數、主執行緒耗時、從開始畫到顯示晶片畫完的整張耗時。
const MS_PER_SECOND = 1000;
const mean = (list) => list.reduce((sum, value) => sum + value, 0) / list.length;
const middle = (list) => [...list].sort((one, other) => one - other)[Math.floor(list.length / 2)];

export function createPaceMeter(renderer) {
  const gl = renderer.getContext();
  const pixel = new Uint8Array(4);
  let from = null;
  let last = null;
  let gaps = [];
  let works = [];
  let costs = [];
  let count = 0;
  let begun = 0;
  let latestCost = null;

  const restart = (nowMs) => {
    from = nowMs;
    [gaps, works, costs] = [[], [], []];
  };

  const readBack = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);

  // 讀回一個畫素會等顯示晶片把這一張畫完；馬上再讀一次就是讀回本身的時間，要扣掉。只抽幾張量。
  function finishedMs() {
    readBack();
    const drawn = performance.now();
    readBack();
    return Math.max(0, 2 * drawn - begun - performance.now());
  }

  return Object.freeze({
    begin() {
      begun = performance.now();
    },
    end({ learning, checking }) {
      const workMs = performance.now() - begun;
      const steady = last !== null && begun - last <= LEARNING.stallMs;
      count += 1;
      if (!learning || !steady) restart(begun);
      else [gaps, works] = [[...gaps, begun - last], [...works, workMs]];
      last = begun;
      if (!(learning || checking) || count % LEARNING.costEvery !== 0) return;
      latestCost = finishedMs();
      if (learning) costs = [...costs, latestCost];
    },
    latestCost: () => latestCost,
    read() {
      if (from === null || begun - from < LEARNING.windowMs || costs.length < LEARNING.minCosts) return null;
      return Object.freeze({ fps: MS_PER_SECOND / mean(gaps), workMs: middle(works), costMs: middle(costs) });
    },
  });
}
