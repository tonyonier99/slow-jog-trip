// 規則見 docs/技術規範.md 第 9 節第 75、87 條：停車場照設定排停車格（白線；列設 paint: "yellow" 畫黃線）與停著的車；只有設定了 CITY.lotStalls 的地點。不引入 three。
import { CARS, CITY } from "./cityConfig.js";
import { yawOf } from "./furniturePlacement.js";
import { hash } from "./planMath.js";
import { withCarModel } from "./vehicleChoice.js";

function slotsOf(row) {
  const [ax, az] = row.along;
  const [dx, dz] = row.depth;
  return Array.from({ length: row.count }, (_, k) => {
    const s = (k + 0.5) * row.width;
    return { x: row.from[0] + ax * s + dx * row.length / 2, z: row.from[1] + az * s + dz * row.length / 2, k };
  });
}

// row.empty：只畫格線、不停車（見 docs/技術規範.md 第 9 節第 165 條）；沒設照舊。
export function stallCars(stalls) {
  return stalls.rows.flatMap((row, rowIndex) =>
    (row.empty ? [] : slotsOf(row))
      .map(({ x, z, k }) => ({ x, z, salt: stalls.salt + rowIndex * 97 + k }))
      .filter(({ salt }) => hash(salt, 1) < (row.share ?? stalls.share))
      .map(({ x, z, salt }) => {
        const car = { x, z, yaw: yawOf(row.depth) + (hash(salt, 2) < 0.5 ? Math.PI : 0), tint: CARS.tints[Math.floor(hash(salt, 3) * CARS.tints.length)], model: "sedan", salt };
        return CITY.vehicles ? withCarModel(car, salt) : car;
      }),
  );
}

export function stallLines(stalls) {
  return stalls.rows.filter((row) => !row.bare).flatMap((row) => {
    const [ax, az] = row.along;
    const [dx, dz] = row.depth;
    const at = (s, t) => [row.from[0] + ax * s + dx * t, row.from[1] + az * s + dz * t];
    const ink = row.paint ?? "white";
    const dividers = Array.from({ length: row.count + 1 }, (_, k) => [at(k * row.width, 0), at(k * row.width, row.length), ink]);
    // row.double、row.lift（標線離地高）、row.line（線寬）、row.bare（只停車不畫線）：見 docs/技術規範.md 第 9 節第 174 條「第四輪」；沒設照舊單線。
    const heads = row.double ? [0, -row.double] : [];
    const lines = [...dividers, [at(0, row.length), at(row.count * row.width, row.length), ink], ...heads.map((t) => [at(0, t), at(row.count * row.width, t), ink])];
    return lines.map(([a, b, tone]) => [a, b, tone, row.lift, row.line]);
  });
}
