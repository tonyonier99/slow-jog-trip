const TIERS = Object.freeze({
  high: Object.freeze({ id: "high", label: "精緻", pixelRatio: 1.25, samples: 4, occlusion: true, bloom: true, shadows: true, shadowMapSize: 2048, crowd: 1, blades: true, fingers: true, pose: "full", textures: Object.freeze({ folder: "1k", compressed: false }), smaller: Object.freeze({ people: "", models: "", sky: "" }) }),
  low: Object.freeze({ id: "low", label: "流暢", pixelRatio: 1, samples: 0, occlusion: false, bloom: false, shadows: false, shadowMapSize: 1024, crowd: 0.3, blades: false, fingers: false, pose: "lite", textures: Object.freeze({ folder: "512", compressed: true }), smaller: Object.freeze({ people: "512/", models: "512/", sky: "1k/" }) }),
});

export const QUALITY_KEY = "quality";
export const QUALITY_TIERS = Object.freeze(Object.values(TIERS));

export function tierFor({ forced, saved, coarse }) {
  if (typeof forced === "string" && Object.hasOwn(TIERS, forced)) return TIERS[forced];
  if (typeof saved === "string" && Object.hasOwn(TIERS, saved)) return TIERS[saved];
  return coarse ? TIERS.low : TIERS.high;
}

export const thinned = (items, share) => items.filter((_, index) => Math.floor((index + 1) * share) > Math.floor(index * share));

function surroundings() {
  if (typeof window === "undefined") return { forced: null, saved: null, coarse: false };
  let saved = null;
  try {
    saved = window.localStorage.getItem(QUALITY_KEY);
  } catch {
    saved = null;
  }
  return { forced: new URLSearchParams(window.location.search).get(QUALITY_KEY), saved, coarse: window.matchMedia("(pointer: coarse)").matches };
}

export const QUALITY = tierFor(surroundings());

export const smallerPath = (path, kind, tier = QUALITY) => path.replace(/[^/]*$/, (name) => `${tier.smaller[kind]}${name}`);
