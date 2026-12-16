// 規則見 docs/技術規範.md 第 9 節第 53、55 條。
import * as THREE from "three";
import { buildBackdrop } from "./backdrop.js";

const zonesOf = (zone) => (zone ? [zone, ...zonesOf(zone.inner ?? null)] : []);

export function buildZonedBackdrop(ranges, zone) {
  const near = buildBackdrop(ranges);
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
