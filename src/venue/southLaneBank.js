import { beam, metricGrid } from "../city/landmarkParts.js";
import { hash } from "../city/planMath.js";
import { BANK } from "./southLaneBankConfig.js";

const smooth = (value) => { const t = Math.min(1, Math.max(0, value)); return t * t * (3 - 2 * t); };
const northAt = (x) => BANK.north.near + ((BANK.north.far - BANK.north.near) * (x - BANK.x[0])) / (BANK.x[1] - BANK.x[0]);

function heightAt(x, z, seed) {
  const { x: [west, east], high, base, rise, lump, salt } = BANK;
  const climb = smooth((x - west) / rise.west) * smooth((z - northAt(x)) / rise.north) * smooth((east - x) / rise.east);
  return base + climb * (high + (hash(seed, salt) - 0.5) * 2 * lump.reach);
}

export function bankPieces() {
  const { x: [west, east], south, cells: [cols, rows], kerb } = BANK;
  const points = Array.from({ length: rows + 1 }, (_, row) => Array.from({ length: cols + 1 }, (_unused, col) => {
    const x = west + (east - west) * (col / cols) ** 1.35;
    const z = northAt(x) + (south - northAt(x)) * (row / rows) ** 1.5;
    return [x, heightAt(x, z, row * 131 + col), z];
  }));
  const edge = kerb.high / 2;
  return [metricGrid("laneSoil", points, [0, 1, 0]), beam("laneKerb", [kerb.x, edge, kerb.z[0]], [kerb.x, edge, kerb.z[1]], [kerb.width, kerb.high])];
}

export function bankSolid() {
  const { x: [west, east], south, rise } = BANK;
  return [[west + rise.west * 0.4, northAt(west) + rise.north * 0.5], [east - rise.east * 0.6, northAt(east) + rise.north * 0.5], [east - rise.east * 0.6, south], [west + rise.west * 0.4, south]];
}
