import { CITY, INSTANCES } from "./cityConfig.js";
import { QUALITY } from "../quality.js";

export const TREE_LOD = Object.freeze({
  cardRange: INSTANCES.nearRange,
  litterRange: INSTANCES.clutterRange,
});

export const TREE_SHAPE = Object.freeze({
  luma: Object.freeze([0.2126, 0.7152, 0.0722]),
  undersideFade: Object.freeze([-0.9, 0.5]),
  cardRoughness: 0.9,
  barkRoughness: 1,
  cardSeed: 7919,
  trunkSides: 10,
  trunkOverrun: 1.15,
  limbSides: 6,
  limbLength: 1.1,
  limbReach: 0.5,
  limbRise: 0.3,
});

export const LEAF_LIGHT = Object.freeze({
  through: 0.22,
  backlit: 0.9,
  backlitPower: 3,
  throughTint: Object.freeze([0.95, 1.05, 0.55]),
  scatter: 0.06,
  scatterUnder: 0.3,
  scatterNight: Object.freeze([1.6, 1.5, 1.2]),
  scatterFrom: 0.05,
  scatterTo: 0.6,
  tintScale: 0.35,
  tintWarm: Object.freeze([1.1, 1.02, 0.72]),
  tintCool: Object.freeze([0.86, 1.0, 0.92]),
  tintShare: 0.35,
});

const CARD_TIERS = Object.freeze({
  high: Object.freeze({ scale: 0.62, density: 1.6, lift: Object.freeze([0.7, 1.14]) }),
  low: Object.freeze({ scale: 1, density: 1, lift: null }),
});

export const TREE_CARDS = CARD_TIERS[QUALITY.id] ?? CARD_TIERS.low;

export const TREE_BARK = Object.freeze({
  map: `assets/textures/${QUALITY.textures.folder}/bark_014_diff.webp`,
  normal: `assets/textures/${QUALITY.textures.folder}/bark_014_nor.webp`,
  normalScale: 1.4,
});

// 見 docs/技術規範.md 第 9 節第 99 條：列在這裡的城市，植物套件的樹幹改用可重複樹皮貼圖（三向投影）、樹幹碎片換成圓管（`tubes`，少於 minPiece 個三角形的碎枝片丟掉）；沒列的城市照舊用套件自帶的樹皮。
const MEILUN_BARK = Object.freeze({ texture: "bark_014", meters: 1.1, sharp: 4, gain: 1.15, tubes: Object.freeze({ minPiece: 24, bins: 5, rings: 8, sides: 7, radiusShare: 0.6, minRadius: 0.035, tipShare: 0.45, groundTo: 0.3, flare: 0.35, flareSpan: 4, reach: 1.5, childShare: 0.85, trunkMin: 0.15 }) });
const BARK_RELIEF = Object.freeze({ relief: 0.9, gray: 0.3, foot: Object.freeze({ shade: 0.6, from: -0.05, to: 0.7 }) });
// 見 docs/技術規範.md 第 9 節第 208 條「樹幹」：沒列在 BARK_BY_CITY 的城市，焊成一整塊的樹幹用這組。
export const SOLID_BARK = Object.freeze({ texture: "bark_014", meters: 1.1, sharp: 4, gain: 0.56, ...BARK_RELIEF });
export const BARK_BY_CITY = Object.freeze({
  meilun: Object.freeze({ ...MEILUN_BARK, ...BARK_RELIEF }),
  // 見 docs/技術規範.md 第 9 節第 154 條「榕樹皮」：逢甲樹幹原本是套件自帶樹皮、榕樹上拉成直條紋，改用跟美崙同一套三向投影樹皮。
  fengchia: Object.freeze({ ...MEILUN_BARK, ...BARK_RELIEF, gain: 0.56, tubes: Object.freeze({ ...MEILUN_BARK.tubes, radiusShare: 0.95 }) }),
});

export const TREE_LITTER = Object.freeze({
  enabled: QUALITY.id === "high",
  texture: `assets/textures/${QUALITY.textures.folder}/scattered_leaves_009_diff.webp`,
  reach: 1.7,
  tile: 2.6,
  lift: 0.012,
  segments: 20,
  soft: 0.45,
  tint: 0x7a6a55,
  saturation: 0.35,
  meanLuma: 0.1813,
  leaf: Object.freeze([0.1, 0.22]),
  roughness: 0.95,
});

const PLANT_TIERS = Object.freeze({
  high: Object.freeze({ treeMesh: 50, shrubMesh: 36, fade: 8, decals: false, alphaToCoverage: true, hedgeShadow: true }),
  low: Object.freeze({ treeMesh: 0, shrubMesh: 0, fade: 0, decals: true, alphaToCoverage: false, hedgeShadow: false }),
});

// 規則見 docs/技術規範.md 第 9 節第 70 條。
export const PLANT_VIEW = Object.freeze({ radiusShare: 0.75, margin: 2 });

const NEAR_PLANTS = Object.freeze({ ...(PLANT_TIERS[QUALITY.id] ?? PLANT_TIERS.low), ...(CITY.plantMesh?.[QUALITY.id] ?? {}) });

export const PLANT_LOD = Object.freeze({
  ...NEAR_PLANTS,
  treeMesh: NEAR_PLANTS.treeMesh * QUALITY.far.plants,
  shrubMesh: NEAR_PLANTS.shrubMesh * QUALITY.far.plants,
  treeFar: INSTANCES.farRange,
  shrubFar: INSTANCES.nearRange,
  hedgeFar: INSTANCES.nearRange,
  decalRange: INSTANCES.groundRange,
});

// 規則見 docs/技術規範.md 第 9 節第 218 條「換級照時間淡」：seconds 淡多久、step 鏡頭走多遠才算下一步、lag 走超過這段就不等淡完、jump 視為瞬間移動、slack 兩級清單重疊幾公尺、from 貼片從換級距離往內幾公尺開始備好。
export const PLANT_SWAP = Object.freeze({ seconds: 0.4, step: 0.6, lag: 3, jump: 12, slack: 4, from: 8 });

// 規則見 docs/技術規範.md 第 9 節第 218 條「三級」「每棵不一樣」。
export const IMPOSTOR_KITS = 6;

export const PLANT_TIER = Object.freeze({ near: 22, solidFrom: 1.5, woodShift: 2, lean: 0.07, leanSalts: Object.freeze([61, 67]) });

export const PLANT_KITS = Object.freeze({
  folder: "assets/trees",
  street: Object.freeze(["canopy", "round", "spread"]),
  grand: Object.freeze({ kit: "spread", scale: 1.45 }),
  shrub: "shrub",
  hedge: "hedge",
  decal: "canopy",
  pickSalt: 31,
  young: Object.freeze({ id: "young", cities: Object.freeze(["qijiaochuan"]), standIn: "canopy", standInScale: 0.74, squash: 0.62 }),
  local: Object.freeze({ banyan: Object.freeze(["qijiaochuan", "meilun", "meilunshan", "fengchia"]), tall: Object.freeze(["meilunshan"]), pine: Object.freeze(["fengchia"]), staked: Object.freeze(["fengchia"]), hill_pine: Object.freeze(["meilunshan"]), ...(QUALITY.id === "high" ? { hill_bush: Object.freeze(["meilunshan"]), hill_scrub: Object.freeze(["meilunshan"]) } : {}), willow: Object.freeze(["fengchia"]), araucaria: Object.freeze(["fengchia"]), juniper: Object.freeze(["fengchia"]) }),
  grandByCity: Object.freeze({ meilun: Object.freeze({ kit: "banyan", scale: 1.15 }), fengchia: Object.freeze({ kit: "spread", scale: 1.7 }) }),
});

export const PLANT_LOOK = Object.freeze({
  barkRoughness: 0.95,
  barkNormal: 1,
  leafRoughness: 1,
  leafGrade: Object.freeze([1.3, 1.65, 1.15]),
  leafSpecular: 0.2,
  leafGlow: 0.35,
  leafCover: 0.22,
  leafRelief: 0.8,
  edgeOn: Object.freeze([0.12, 0.42]),
  litterUp: 0.999,
  litterMaxScale: 2.2,
  litterTint: Object.freeze([4, 2.8, 2.6]),
  litterCities: Object.freeze(["fengchia", "meilun"]),
  anisotropy: 8,
  leafAlphaTest: 0.42,
  impostorAlphaTest: 0.45,
  underside: 0.62,
  tintShare: 0.22,
  impostorLight: 0.8,
  decalLift: 0.02,
  decalOpacity: 0.75,
});

export const PLANT_SIZES = Object.freeze({
  streetScale: 1,
  bushScale: 0.72,
  gateShrubScale: 0.75,
  hedgeLength: 2,
  hedgeOverlap: 0.25,
  hedgeCoreShade: 0.35,
});
