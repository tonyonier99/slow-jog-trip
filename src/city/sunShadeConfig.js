
const SUN_CITIES = Object.freeze(["meilunshan", "meilun", "fengchia"]);
const folderOf = (city) => `assets/city/${city}/sun`;

export const SUN_SHADE = Object.freeze({
  flat: Object.freeze({ up: Object.freeze([0.5, 0.8]), band: Object.freeze([0.3, 0.7]) }),
  reach: Object.freeze([4, 7]),
  leafReach: Object.freeze([0.8, 1.8]),
  darkest: 0.1,
  leastSky: 0.5,
  anisotropy: 2,
});

const filesOf = (city) => Object.freeze({ layout: `${folderOf(city)}/sun.json`, images: Object.freeze({ day: `${folderOf(city)}/day.jpg`, morning: `${folderOf(city)}/morning.jpg` }) });

export const sunShadeOf = (city) => (SUN_CITIES.includes(city) ? filesOf(city) : null);
