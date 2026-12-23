// 規則見 docs/技術規範.md 第 9 節第 198 條（田徑場南邊球場配置、操場邊的樹；座標照 B22、B26、B53、B72 反推）。
const f = Object.freeze;
const list = (items) => f(items.map((item) => f(item)));
const ring = (...points) => list(points);
const skip = (x, z) => f({ at: f([x, z]), radius: 1 });
const tree = (x, z, kit, scale, dim) => f({ at: f([x, z]), kit, scale, dim, free: true });

export const FIELD_GROUNDS = f({
  courtEdits: f({
    // 以外框中心找到那一塊球場；ring 是新外框，null 是整塊拿掉；sport 換種類（multi＝同色、不畫場地線）。
    within: 1,
    items: list([
      { at: f([12.1, 86.55]), ring: ring([-33.6, 71.6], [29, 70.7], [29.5, 104], [-33.2, 104.8]) },
      { at: f([-25.65, 98.9]), sport: "multi", ring: ring([29, 70.7], [60.4, 70.3], [60.55, 80.1], [29.15, 80.5]) },
      { at: f([5.9, 98.25]), sport: "multi", ring: ring([29.4, 97.1], [60.8, 96.7], [60.9, 103.6], [29.5, 104]) },
      { at: f([37.8, 81.55]), ring: ring([29.15, 80.5], [60.55, 80.1], [60.8, 96.7], [29.4, 97.1]) },
      { at: f([-61.9, 85.55]), ring: ring([-88.8, 68.3], [-34, 67.2], [-33.4, 104.8], [-88, 105.4]) },
      { at: f([77, 83.1]), ring: ring([64.4, 64.9], [94.9, 64.4], [95.1, 82.6], [64.6, 83]) },
    ]),
  }),
  lawns: list([
    { kind: "lawn", name: "排球場南邊草地", ring: ring([64.6, 83.6], [95.1, 83.2], [95.4, 101], [64.9, 101.5]), bare: true },
    { kind: "lawn", name: "操場西北草地", ring: ring([-92.8, -36], [-85.4, -39.5], [-91.2, -8.6], [-92.8, -8.6]), bare: true },
  ]),
  floors: list([{ kind: "fieldPale", rect: f([-95.2, -8.4, -43.6, 67]) }, { kind: "fieldWalk", rect: f([60.8, 64, 64.5, 104.2]) }]),
  treeSkip: list([skip(-74, 51.4), skip(-67.4, 55.3), skip(-83.6, 49), skip(-80.9, 55.9), skip(-47.2, 63.5), skip(51.7, 66.3), skip(82.4, 42)]),
  trees: list([
    tree(-72.5, 59.5, "round", 2, 0.48),
    tree(-75.3, 50.8, "banyan", 1.45, 0.5),
    tree(-82.5, 56, "round", 2.8, 0.48),
    tree(69.5, 89, "canopy", 1.05, 0.75),
    tree(77, 93.5, "canopy", 1.2, 0.7),
    tree(86, 90, "round", 1.3, 0.75),
    tree(71.5, 97.5, "canopy", 0.95, 0.8),
    tree(-93.2, 10.6, "spread", 1.6, 0.7),
    tree(-119.5, 2.5, "round", 3.5, 0.62),
  ]),
});
