// 規則見 docs/技術規範.md 第 9 節第 59 條。
import { TERRAIN } from "./terrainConfig.js";

const DEG = Math.PI / 180;

function checkedMeta(meta, bytes) {
  const fields = ["cell", "west", "north", "columns", "rows"];
  if (!fields.every((field) => Number.isFinite(meta?.[field]))) throw new Error("遠山地形資料缺少格網範圍（cell、west、north、columns、rows）");
  if (bytes.byteLength !== meta.columns * meta.rows * 2) throw new Error("遠山地形資料大小跟格網範圍對不上");
  return meta;
}

export async function loadTerrainField(base) {
  const [metaResponse, binResponse] = await Promise.all([fetch(`${base}.json`), fetch(`${base}.bin`)]);
  if (!metaResponse.ok || !binResponse.ok) throw new Error(`遠山地形資料下載失敗（${metaResponse.status}／${binResponse.status}）`);
  const meta = await metaResponse.json().catch(() => {
    throw new Error("遠山地形資料讀不出來（不是合法的 JSON）");
  });
  const bytes = await binResponse.arrayBuffer();
  return Object.freeze({ ...checkedMeta(meta, bytes), heights: new Uint16Array(bytes) });
}

export function heightAt(field, x, z) {
  const gx = Math.min(Math.max((x - field.west) / field.cell, 0), field.columns - 1.001);
  const gz = Math.min(Math.max((z - field.north) / field.cell, 0), field.rows - 1.001);
  const [cx, cz] = [Math.floor(gx), Math.floor(gz)];
  const [fx, fz] = [gx - cx, gz - cz];
  const at = (col, row) => field.heights[row * field.columns + col];
  const top = at(cx, cz) * (1 - fx) + at(cx + 1, cz) * fx;
  const bottom = at(cx, cz + 1) * (1 - fx) + at(cx + 1, cz + 1) * fx;
  return top * (1 - fz) + bottom * fz;
}

export function normalAt(field, x, z) {
  const step = field.cell;
  const dx = (heightAt(field, x + step, z) - heightAt(field, x - step, z)) / (2 * step);
  const dz = (heightAt(field, x, z + step) - heightAt(field, x, z - step)) / (2 * step);
  const length = Math.hypot(dx, 1, dz);
  return [-dx / length, 1 / length, -dz / length];
}

export const dropOf = (distance) => ((1 - TERRAIN.refraction) * distance * distance) / (2 * TERRAIN.earthRadius);

export function ringDistances(count) {
  const { from, to } = TERRAIN.ring;
  return Array.from({ length: count }, (_, index) => from * (to / from) ** (index / (count - 1)));
}

export function crestAlong(field, anchor, bearing, inner, outer) {
  const [east, south] = [Math.sin(bearing * DEG), -Math.cos(bearing * DEG)];
  const samples = TERRAIN.radialSamples;
  return Array.from({ length: samples }, (_, index) => inner + ((outer - inner) * (index + 0.5)) / samples).reduce(
    (best, distance) => {
      const height = heightAt(field, anchor.x + east * distance, anchor.z + south * distance);
      const rise = (height - dropOf(distance) - anchor.ground) / distance;
      return rise > best.rise ? { rise, height, distance } : best;
    },
    { rise: -Infinity, height: 0, distance: inner },
  );
}
