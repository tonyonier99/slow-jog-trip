// 規則見 docs/技術規範.md 第 9 節第 201 條「不被陽台擋住」：有陽台的樓，樓上的招牌掛在陽台外緣，不貼在後面的牆上。
import { CITY, DETAIL } from "../cityConfig.js";
import { hash } from "../planMath.js";

const BALCONY_SALT = 31;

export function standoffOf(building, edge) {
  const share = { ...CITY.detail, ...(building.district?.detail ?? {}), ...(building.named?.detail ?? {}) }.balcony ?? 0;
  const has = building.levels >= DETAIL.balcony.fromLevels && edge.length >= DETAIL.balcony.minLength && hash(building.index, BALCONY_SALT) < share;
  return has ? DETAIL.balcony.depth : 0;
}
