import { QUALITY } from "../quality.js";

export const BIKES = Object.freeze({
  file: "assets/models/bikes/bikes.glb",
  models: Object.freeze(QUALITY.id === "low" ? ["bike_lady"] : ["bike_lady", "bike_city"]),
  closeRange: QUALITY.id === "low" ? 0 : 0.5,
  ladyShare: QUALITY.id === "low" ? 1 : 0.55,
  lean: 0.1,
  yaw: 0.07,
  salt: 6239,
});
