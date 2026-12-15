// 規則見 docs/技術規範.md 第 9 節第 48 條（夜間：路燈燈罩、投光燈、洄瀾橋被照亮）。
export function createSiteNight() {
  const entries = [];
  return {
    add: (material, strength) => entries.push({ material, strength }),
    set: (level) => entries.forEach(({ material, strength }) => {
      material.emissiveIntensity = strength * level;
    }),
  };
}
