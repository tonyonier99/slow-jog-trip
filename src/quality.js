// 規則見 docs/技術規範.md 第 13 節第 8 條：id 是「內容底子」（只有 low、high，全專案照它判斷），tier 才是四級。
const LOW = Object.freeze({ id: "low", tier: "low", label: "流暢", pixelRatio: 1, minFrameMs: 0, samples: 0, occlusion: false, bloom: false, shadows: false, shadowMapSize: 1024, shadowRange: 70, sunAway: 1, crowd: 0.3, walkers: 1, blades: false, fingers: false, pose: "lite", far: Object.freeze({ people: 1, allSimple: false, plants: 1, blades: 1, clutter: 1 }), textures: Object.freeze({ folder: "512", compressed: true }), smaller: Object.freeze({ people: "512/", models: "512/", props: "512/", sky: "1k/" }) });
const HIGH = Object.freeze({ id: "high", tier: "high", label: "精緻", pixelRatio: 1.25, minFrameMs: 0, samples: 4, occlusion: true, bloom: true, shadows: true, shadowMapSize: 2048, shadowRange: 70, sunAway: 1, crowd: 1, walkers: 1, blades: true, fingers: true, pose: "full", far: Object.freeze({ people: 1, allSimple: false, plants: 1, blades: 1, clutter: 1 }), textures: Object.freeze({ folder: "1k", compressed: false }), smaller: Object.freeze({ people: "", models: "", props: "1k/", sky: "" }) });

const TIERS = Object.freeze({
  eco: Object.freeze({ ...LOW, tier: "eco", label: "省電", pixelRatio: 0.8, minFrameMs: 29, crowd: 0.15, walkers: 0.5, far: Object.freeze({ ...LOW.far, allSimple: true, clutter: 0.6 }) }),
  low: LOW,
  high: HIGH,
  max: Object.freeze({ ...HIGH, tier: "max", label: "極致", pixelRatio: 1.75, shadowMapSize: 4096, shadowRange: 110, sunAway: 3, far: Object.freeze({ people: 1.75, allSimple: false, plants: 1.6, blades: 1.7, clutter: 1.4 }) }),
});

export const QUALITY_KEY = "quality";
export const LEARNED_KEY = "qualityLearned";
export const AUTO = "auto";
export const QUALITY_TIERS = Object.freeze(Object.values(TIERS));

const known = (value) => typeof value === "string" && Object.hasOwn(TIERS, value);

export function chosenTier({ forced = null, saved = null, learned = null, coarse }) {
  if (known(forced)) return { tier: TIERS[forced], source: "address" };
  if (known(saved) && forced !== AUTO) return { tier: TIERS[saved], source: "manual" };
  if (known(learned)) return { tier: TIERS[learned], source: "learned" };
  return { tier: coarse ? TIERS.low : TIERS.high, source: "guess" };
}

export const tierFor = (asked) => chosenTier(asked).tier;

export const thinned = (items, share) => items.filter((_, index) => Math.floor((index + 1) * share) > Math.floor(index * share));

function stored(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function learnedFrom(text) {
  try {
    const { tier = null, avoid = null, until = 0 } = JSON.parse(text) ?? {};
    return Object.freeze({ tier: known(tier) ? tier : null, avoid: known(avoid) ? avoid : null, until: Number.isFinite(until) ? until : 0 });
  } catch {
    return learnedFrom("{}");
  }
}

const NOWHERE = Object.freeze({ forced: null, saved: null, learned: null, coarse: false });

function surroundings() {
  if (typeof window === "undefined") return NOWHERE;
  return { forced: new URLSearchParams(window.location.search).get(QUALITY_KEY), saved: stored(QUALITY_KEY), learned: learnedFrom(stored(LEARNED_KEY)).tier, coarse: window.matchMedia("(pointer: coarse)").matches };
}

const SURROUNDINGS = surroundings();
const CHOSEN = chosenTier(SURROUNDINGS);

export const QUALITY = CHOSEN.tier;
export const QUALITY_SOURCE = CHOSEN.source;
export const TOUCH_FIRST = SURROUNDINGS.coarse;
export const learnedNow = () => learnedFrom(stored(LEARNED_KEY));

// 寫不進去（私密瀏覽、空間滿）回傳 false，由呼叫的人告訴使用者。
export function keepLearned(learned) {
  try {
    window.localStorage.setItem(LEARNED_KEY, JSON.stringify(learned));
    return true;
  } catch {
    return false;
  }
}

export function keepChoice(choice) {
  try {
    if (choice === AUTO) [QUALITY_KEY, LEARNED_KEY].forEach((key) => window.localStorage.removeItem(key));
    else window.localStorage.setItem(QUALITY_KEY, choice);
    return true;
  } catch {
    return false;
  }
}

export const smallerPath = (path, kind, tier = QUALITY) => path.replace(/[^/]*$/, (name) => `${tier.smaller[kind]}${name}`);
