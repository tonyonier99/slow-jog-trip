import { cornerDress } from "./cornerDress.js";

const DRESSED = Object.freeze({ fengchia: () => cornerDress() });

export const houseDressOf = (city) => DRESSED[city]?.() ?? [];
