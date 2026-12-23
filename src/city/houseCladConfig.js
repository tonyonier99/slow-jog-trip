// 規則見 docs/技術規範.md 第 9 節第 211 條（一般街屋外牆：磁磚立面與側背牆）。
const spec = (fields) => Object.freeze(fields);
const list = (...items) => Object.freeze(items);

// 磚的寬、高（公尺）、每排錯開多少、縫寬。
const SMALL = spec({ size: list(0.095, 0.045), shift: 0, joint: 0.004 });
const RUN = spec({ size: list(0.227, 0.06), shift: 0.5, joint: 0.006 });
const SQUARE = spec({ size: list(0.1, 0.1), shift: 0, joint: 0.004 });
const PLASTER = spec({ size: list(0, 0), shift: 0, joint: 0 });
// 鐵皮浪板：size 寫負的波距（公尺），shift 是波的明暗深度。
const TIN = spec({ size: list(-0.19, 0), shift: 0.22, joint: 0 });

// style：0 沒有分色、1 每戶兩側直條、2 每層樓板橫帶、3 直條加橫帶。uneven 是每塊磚深淺差多少。
const front = (cut, share, body, accent, style, uneven) => spec({ ...cut, share, body, accent, style, uneven });

export const HOUSE_CLAD = spec({
  wall: "white_stucco_02",
  // 街景文華路、逢甲路、西安街：白、米、淺灰、淡粉、淺藍小磁磚為主，少數褐色二丁掛。
  fronts: list(
    front(SMALL, 3, 0xf0eee7, 0x8ea6bd, 1, 0.05),
    front(SMALL, 3, 0xefece3, 0xc99484, 2, 0.05),
    front(RUN, 5, 0xdccfb7, 0xa57c62, 1, 0.16),
    front(RUN, 3, 0xcbc9c2, 0x85898b, 2, 0.12),
    front(SMALL, 2, 0xe8d3ca, 0xf1eee7, 2, 0.06),
    front(SMALL, 2.5, 0xcbd8de, 0xf1efe9, 3, 0.05),
    front(SQUARE, 2, 0xf3f2ed, 0xd9d6cc, 0, 0.04),
    front(RUN, 2.5, 0xa9775f, 0xe6dccb, 2, 0.2),
    front(RUN, 3, 0xe9e0cd, 0xb9a88d, 0, 0.12),
    front(SMALL, 1, 0xd3dccb, 0xf1efe9, 1, 0.05),
    front(PLASTER, 2, 0xe6e2d8, 0xc9c4b8, 2, 0),
    // share 0：不會抽到，外觀設定寫 clad 名稱才用。
    spec({ id: "dorm", ...front(RUN, 0, 0xd8d5ca, 0xb3b0a8, 2, 0.1) }),
    spec({ id: "tin", ...front(TIN, 0, 0xcfd2cf, 0x9aa09f, 0, 0.1) }),
  ),
  tinTones: list(0xd0d2ce, 0xb9c3c0, 0x8fa39a, 0xa9b7c2, 0xc9c1b0),
  // 窗退進牆面多深（原本深度的倍率）；relief 是壁柱線與窗邊暗圈留多少。
  recess: 0.38,
  relief: 0.25,
  // 沒臨街的牆：多半只抹水泥或刷白，三成五跟正面同一種磚。
  sides: spec({ same: 0.35, tones: list(0xbdb9ae, 0xaeaaa0, 0xd8d4c9, 0xc7c2b5, 0xe2ded4) }),
  // 連棟裡自己翻修過、換掉外牆的戶。
  renewed: 0.22,
  column: 0.42,
  band: spec({ low: 0.05, high: 0.9 }),
  jointTone: 0x8f8b82,
  jointMix: 0.6,
  // 抹水泥的牆把粗粉刷貼圖的凹凸收掉多少、粗糙度多少。
  plaster: spec({ calm: 0.82, rough: 0.92 }),
  // 流暢畫質沒有磁磚凹凸，底圖的粗凹凸收掉多少。
  flat: 0.75,
  tinSheen: spec({ rough: 0.55, slope: 0.5 }),
  soil: spec({ share: 0.5, mean: 0.42 }),
  // 亮色磁磚不要被牆面的亮度上限壓成灰的。
  keep: spec({ share: 0.75, cap: 0.6 }),
  salts: spec({ tin: 907, front: 911, side: 917, sideTone: 919 }),
});
