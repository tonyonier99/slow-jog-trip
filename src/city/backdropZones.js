// 規則見 docs/技術規範.md 第 9 節第 53、55 條；立體遠山（terrain）見第 59 條。
import * as THREE from "three";
import { buildBackdrop } from "./backdrop.js";
import { buildTerrainRing } from "./terrainRing.js";

const townsOnly = (list) => (list ?? []).filter((range) => range.town);
const zoneTowns = (zone) => (zone ? { ...zone, ranges: townsOnly(zone.ranges), inner: zoneTowns(zone.inner ?? null) } : null);
const zonesOf = (zone) => (zone ? [zone, ...zonesOf(zone.inner ?? null)] : []);

function zoned(near, zone) {
  if (!zone) return near;
  const layers = [{ westOf: Infinity, built: near }, ...zonesOf(zone).map((item) => ({ westOf: item.westOf, built: buildBackdrop(item.ranges) }))];
  const group = new THREE.Group();
  layers.forEach(({ built }) => group.add(built.group));
  return {
    group,
    follow(player) {
      const active = layers.reduce((found, layer) => (player.x < layer.westOf ? layer : found), layers[0]);
      layers.forEach((layer) => {
        layer.built.group.visible = layer === active;
      });
      active.built.follow(player);
    },
  };
}

export function buildZonedBackdrop(ranges, zone, terrain = null) {
  if (!terrain) return zoned(buildBackdrop(ranges), zone);
  const flat = zoned(buildBackdrop(townsOnly(ranges)), zoneTowns(zone));
  const group = new THREE.Group();
  group.add(buildTerrainRing(terrain), flat.group);
  return { group, follow: flat.follow };
}
