export function createSiteNight() {
  const entries = [];
  return {
    add: (material, strength) => entries.push({ material, strength }),
    set: (level) => entries.forEach(({ material, strength }) => {
      material.emissiveIntensity = strength * level;
    }),
  };
}
