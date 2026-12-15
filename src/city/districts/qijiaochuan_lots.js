// 規則見 docs/技術規範.md 第 9 節第 44 條（逐棟對照空照的類別）與第 48 條（移民史館）。
const LOTS = [
  [152, 170, "house"], [165, 146, "tinGreyGreen"], [-344, 350, "house"], [-226, 251, "factoryGrey"],
  [-212, 261, "factoryGrey"], [-240, 290, "factoryGrey"], [-354, 45, "tinGreyGreen"], [-330, 46, "tinRust"],
  [115, 168, "house"], [-323, -250, "factoryCream"], [-304, -276, "tinWhite"], [-299, -286, "tinRust"],
  [283, -333, "house"], [278, -323, "house"], [244, -256, "tinDark"], [-10, 172, "tinDark"],
  [117, -124, "factoryGrey"], [187, -199, "factoryWhite"], [-287, 343, "house"], [-282, 326, "house"],
  [53, 333, "house"], [75, 327, "tinBlue"], [58, 347, "house"], [84, 345, "tinBlue"],
  [-66, 305, "factoryCream"], [62, 313, "house"], [91, 298, "house"], [82, 311, "house"],
  [71, 294, "house"], [80, 295, "house"], [73, 270, "farmDark"], [97, 274, "house"],
  [100, 234, "house"], [121, 196, "house"], [104, 130, "hall"], [9, 121, "tinLightGreen"],
  [-50, 103, "house"], [-119, 169, "tinWhite"], [-147, 124, "hut"], [-229, -49, "tinLightGreen"],
  [-327, -77, "house"], [-316, -87, "house"], [-284, -74, "house"], [-191, -88, "house"],
  [-305, -148, "house"], [-151, 263, "farmRed"], [-342, 254, "tinWhite"], [-346, -301, "house"],
  [-351, 110, "hut"], [-310, 321, "hut"], [-307, 330, "hut"], [-297, 337, "house"],
  [-300, 352, "house"], [-353, -105, "house"], [-340, -101, "tinLightGreen"], [251, -262, "hut"],
  [268, -278, "hut"], [-98, 166, "house"], [-118, 126, "hut"], [-114, 121, "hut"],
  [-149, -222, "hut"], [-151, -226, "hut"], [-166, -236, "hut"], [172, -218, "tinWhite"],
  [133, -156, "tinDark"], [138, -144, "house"], [29, -127, "hut"], [30, -133, "hut"],
  [33, -138, "hut"], [89, -126, "hut"], [87, -112, "farmRed"], [170, 270, "tinRust"],
  [76, 285, "house"], [68, 303, "house"], [108, 308, "hut"], [113, 314, "house"],
  [122, 292, "house"], [124, 282, "house"], [181, 153, "hut"], [174, 150, "tinGreyGreen"],
  [121, 178, "house"], [175, 257, "hut"], [164, 259, "tinLightGreen"], [140, 253, "tinWhite"],
  [47, 133, "hut"], [-134, 256, "house"], [-148, 111, "hut"], [-172, 115, "hut"],
];

export const QJC_LOTS = Object.freeze(LOTS.map(([x, z, kind]) => Object.freeze({ at: Object.freeze([x, z]), kind })));
export const LOT_REACH = 4;
