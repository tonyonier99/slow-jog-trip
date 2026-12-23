// 場景建好、自己的角色到齊之後才下載的東西排在這裡：規則見 docs/技術規範.md 第 9 節第 223 條。
let open = null;
const opened = new Promise((resolve) => { open = resolve; });

export const afterScene = () => opened;
export const openAfterScene = () => open();
