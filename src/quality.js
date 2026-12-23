const LOW = Object.freeze({ id: "low", tier: "low", label: "流暢", pixelRatio: 1, minFrameMs: 0, samples: 0, occlusion: false, bloom: false, shadows: false, shadowMapSize: 1024, shadowRange: 70, sunAway: 1, crowd: 0.3, walkers: 1, blades: false, fingers: false, pose: "lite", far: Object.freeze({ people: 1, allSimple: false, plants: 1, blades: 1, clutter: 1 }), textures: Object.freeze({ folder: "512", compressed: true }), smaller: Object.freeze({ people: "512/", models: "512/", props: "512/", sky: "1k/", atlas: "" }) });
const HIGH = Object.freeze({ id: "high", tier: "high", label: "精緻", pixelRatio: 1.25, minFrameMs: 0, samples: 4, occlusion: true, bloom: true, shadows: true, shadowMapSize: 2048, shadowRange: 70, sunAway: 1, crowd: 1, walkers: 1, blades: true, fingers: true, pose: "full", far: Object.freeze({ people: 1, allSimple: false, plants: 1, blades: 1, clutter: 1 }), textures: Object.freeze({ folder: "1k", compressed: false }), smaller: Object.freeze({ people: "", models: "", props: "1k/", sky: "", atlas: "" }) });

const TIERS = Object.freeze({
  eco: Object.freeze({ ...LOW, tier: "eco", label: "省電", pixelRatio: 0.8, minFrameMs: 29, crowd: 0.15, walkers: 0.5, far: Object.freeze({ ...LOW.far, allSimple: true, clutter: 0.6 }) }),
  low: LOW,
  high: HIGH,
  max: Object.freeze({ ...HIGH, tier: "max", label: "極致", pixelRatio: 1.75, shadowMapSize: 4096, shadowRange: 110, sunAway: 3, far: Object.freeze({ people: 1.75, allSimple: false, plants: 1.6, blades: 1.7, clutter: 1.4 }) }),
});

const LEAN_SMALLER = Object.freeze({ ...LOW.smaller, atlas: "half/" });
const LEAN = Object.freeze({
  eco: Object.freeze({ lean: true }),
  low: Object.freeze({ lean: true }),
  high: Object.freeze({ lean: true, textures: LOW.textures, smaller: LEAN_SMALLER, shadowMapSize: 1536 }),
  max: Object.freeze({ lean: true, textures: LOW.textures, smaller: Object.freeze({ ...LEAN_SMALLER, sky: "" }), pixelRatio: 1.5, shadowMapSize: 2048, shadowRange: 70, sunAway: 1 }),
});

export const QUALITY_KEY = "quality";
export const LEARNED_KEY = "qualityLearned";
export const RUNNING_KEY = "qualityRunning";
export const AUTO = "auto";
export const QUALITY_TIERS = Object.freeze(Object.values(TIERS));
export const TIER_ORDER = Object.freeze(Object.keys(TIERS));

const known = (value) => typeof value === "string" && Object.hasOwn(TIERS, value);

export const tierBelow = (tier, steps = 1) => TIER_ORDER[Math.max(0, TIER_ORDER.indexOf(tier) - steps)];
export const leanOf = (tier) => (Object.hasOwn(LEAN, tier.tier) ? Object.freeze({ ...tier, ...LEAN[tier.tier] }) : tier);

function askedTier({ forced = null, saved = null, learned = null, coarse }) {
  if (known(forced)) return { tier: TIERS[forced], source: "address" };
  if (known(saved) && forced !== AUTO) return { tier: TIERS[saved], source: "manual" };
  if (known(learned)) return { tier: TIERS[learned], source: "learned" };
  return { tier: coarse ? TIERS.low : TIERS.high, source: "guess" };
}

export function chosenTier({ crashed = null, ...asked }) {
  const chosen = askedTier(asked);
  if (!known(crashed) || TIER_ORDER.indexOf(chosen.tier.tier) < TIER_ORDER.indexOf(crashed)) return chosen;
  return { ...chosen, tier: TIERS[tierBelow(crashed)], crashed };
}

export const tierFor = (asked) => chosenTier(asked).tier;

export const thinned = (items, share) => items.filter((_, index) => Math.floor((index + 1) * share) > Math.floor(index * share));

function stored(key, box = "localStorage") {
  try {
    return window[box].getItem(key);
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

const NOWHERE = Object.freeze({ forced: null, saved: null, learned: null, coarse: false, crashed: null });

function surroundings() {
  if (typeof window === "undefined") return NOWHERE;
  return { forced: new URLSearchParams(window.location.search).get(QUALITY_KEY), saved: stored(QUALITY_KEY), learned: learnedFrom(stored(LEARNED_KEY)).tier, coarse: window.matchMedia("(pointer: coarse)").matches, crashed: stored(RUNNING_KEY, "sessionStorage") };
}

const SURROUNDINGS = surroundings();
const CHOSEN = chosenTier(SURROUNDINGS);

export const QUALITY = SURROUNDINGS.coarse ? leanOf(CHOSEN.tier) : CHOSEN.tier;
export const CRASHED_TIER = CHOSEN.crashed ?? null;
export const QUALITY_SOURCE = CHOSEN.source;
export const TOUCH_FIRST = SURROUNDINGS.coarse;
export const learnedNow = () => learnedFrom(stored(LEARNED_KEY));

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
