// 規則見 docs/技術規範.md 第 9 節第 59 條（立體遠山）。
import * as THREE from "three";
import { QUALITY } from "../quality.js";
import { TERRAIN } from "./terrainConfig.js";
import { heightAt, normalAt, ringDistances, crestAlong, loadTerrainField } from "./terrainField.js";
import { loadTexture } from "./textureLoad.js";
import { surfaceAt } from "./groundHeight.js";
import { terrainMaterial } from "./terrainShader.js";

const DEG = Math.PI / 180;
const SEA = 1;

function sampleRing(field, anchor, grid) {
  const columns = Math.round(360 / grid.stepDeg);
  const rings = ringDistances(grid.rings);
  const bounds = rings.map((distance, index) => [index ? Math.sqrt(distance * rings[index - 1]) : distance, index < rings.length - 1 ? Math.sqrt(distance * rings[index + 1]) : distance]);
  const points = [];
  bounds.forEach(([inner, outer]) => {
    for (let column = 0; column < columns; column += 1) {
      const bearing = column * grid.stepDeg;
      const crest = crestAlong(field, anchor, bearing, inner, outer);
      const x = anchor.x + Math.sin(bearing * DEG) * crest.distance;
      const z = anchor.z - Math.cos(bearing * DEG) * crest.distance;
      const flat = crest.distance < TERRAIN.flatWithin;
      points.push({ x, z, height: flat ? 0 : crest.height, rise: flat ? -Infinity : crest.rise });
    }
  });
  return { points, columns, rings: rings.length };
}

function keptQuads({ points, columns, rings }) {
  const lowest = Math.tan(TERRAIN.hideBelowDeg * DEG);
  const quads = [];
  for (let ring = rings - 2; ring >= 0; ring -= 1) {
    for (let column = 0; column < columns; column += 1) {
      const corners = [ring * columns + column, ring * columns + ((column + 1) % columns), (ring + 1) * columns + ((column + 1) % columns), (ring + 1) * columns + column];
      const seen = corners.some((index) => points[index].rise > lowest);
      const land = corners.some((index) => points[index].height > SEA);
      if (seen && land) quads.push({ corners, column });
    }
  }
  return quads;
}

function sectorGeometries(field, anchor, grid) {
  const sampled = sampleRing(field, anchor, grid);
  const position = new THREE.Float32BufferAttribute(sampled.points.flatMap(({ x, z, height }) => [x, height, z]), 3);
  const normal = new THREE.Float32BufferAttribute(sampled.points.flatMap(({ x, z }) => normalAt(field, x, z)), 3);
  const quads = keptQuads(sampled);
  return Array.from({ length: grid.sectors }, (_, sector) => {
    const mine = quads.filter(({ column }) => Math.floor((column * grid.stepDeg * grid.sectors) / 360) === sector);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", position);
    geometry.setAttribute("normal", normal);
    geometry.setIndex(mine.flatMap(({ corners: [a, b, c, d] }) => [a, d, b, b, d, c]));
    return geometry;
  });
}

export async function loadTerrain(base) {
  const relief = loadTexture(`${base}_normal.webp`, "遠山地形法線");
  relief.texture.flipY = false;
  const field = await loadTerrainField(base);
  await relief.ready;
  return Object.freeze({ field, relief: relief.texture });
}

const anchorAt = (field, x, z) => ({ x, z, ground: heightAt(field, x, z) });

const turnGap = (a, b) => Math.abs((((a - b) % 360) + 540) % 360 - 180);
const looking = new THREE.Vector3();

function sectorShown(camera, sector, count) {
  if (count === 1) return true;
  const span = 360 / count;
  camera.getWorldDirection(looking);
  const heading = Math.atan2(looking.x, -looking.z) / DEG;
  const half = Math.atan(Math.tan((camera.fov * DEG) / 2) * camera.aspect) / DEG;
  return turnGap(heading, (sector + 0.5) * span) < span / 2 + half + TERRAIN.sectorMargin;
}

export function buildTerrainRing({ field, relief }, start = { x: 0, z: 0 }) {
  const grid = QUALITY.id === "low" ? TERRAIN.grids.low : TERRAIN.grids.high;
  const material = terrainMaterial(relief, field);
  const group = new THREE.Group();
  let anchor = anchorAt(field, start.x, start.z);
  const sectors = sectorGeometries(field, anchor, grid).map((geometry) => new THREE.Mesh(geometry, material));
  sectors.forEach((mesh) => Object.assign(mesh, { frustumCulled: false, renderOrder: TERRAIN.layer }));
  const steer = Object.assign(new THREE.Mesh(new THREE.BufferGeometry(), material), { frustumCulled: false, renderOrder: TERRAIN.layer - 1 });
  material.userData.ground.value = anchor.ground;
  let retired = [];
  steer.onBeforeRender = (renderer, scene, camera) => {
    const { x, z } = camera.position;
    material.userData.ground.value = heightAt(field, x, z) - surfaceAt(x, z);
    sectors.forEach((mesh, sector) => {
      mesh.visible = sectorShown(camera, sector, grid.sectors);
    });
    if (Math.hypot(x - anchor.x, z - anchor.z) < TERRAIN.reanchor) return;
    retired.forEach((geometry) => geometry.dispose());
    retired = sectors.map((mesh) => mesh.geometry);
    anchor = anchorAt(field, x, z);
    sectorGeometries(field, anchor, grid).forEach((geometry, sector) => {
      sectors[sector].geometry = geometry;
    });
  };
  group.add(steer, ...sectors);
  return group;
}
