// 見 docs/技術規範.md 第 9 節第 171 條「第三輪：海岸路座標」（s 沿路往東北、o 往校內，單位公尺；原點在路中線上 H04 對面）。
const ORIGIN = Object.freeze([231.4, -157.2]);
const ALONG = Object.freeze([0.679, -0.734]);
const INWARD = Object.freeze([-0.734, -0.679]);

const round = (value) => Math.round(value * 100) / 100;

export const coastPoint = (s, o) => Object.freeze([round(ORIGIN[0] + ALONG[0] * s + INWARD[0] * o), round(ORIGIN[1] + ALONG[1] * s + INWARD[1] * o)]);
