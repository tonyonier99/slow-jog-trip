import { ACTIVE_CITY } from "../city/cityConfig.js";
import { TRAFFIC } from "./trafficConfig.js";

export const LIVE_SIGNALS = Boolean(TRAFFIC.cities[ACTIVE_CITY]);
