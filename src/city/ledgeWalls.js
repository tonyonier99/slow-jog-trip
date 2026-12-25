import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { GROUND } from "./groundConfig.js";
import { injectAfter, injectBefore } from "../shaderInject.js";
import { mosaicColor, MOSAIC_PARS, MOSAIC_UNIFORMS } from "./ledgeMosaic.js";
import { bumpGlsl, WEATHER_PARS, withSurfaceGrime } from "./hillWeather.js";
import { RAIL_SKIN, VERGE_FLOOR, WALL_SKIN, WALL_WEATHER } from "./meilunshanWeather.js";
import { withHillFloor } from "./hillFloor.js";
import { STONE_CELL_PARS } from "./stoneCells.js";
import { wallArtTexture } from "./wallArt.js";
import { skirtGeometry, toned } from "./ledgeSkirt.js";

const top = (sample) => Math.max(sample.high, sample.low);
const foot = (sample, sink) => Math.min(sample.high, sample.low) - sink;

function runsOf(samples) {
  const runs = [[]];
  samples.forEach((sample) => {
    if (sample.walled) runs.at(-1).push(sample);
    else if (runs.at(-1).length) runs.push([]);
  });
  return runs.filter((run) => run.length > 1);
}

const shifted = (sample, inward, offset, y) => [sample.x + inward[0] * offset, y, sample.z + inward[1] * offset];

function strip(run, inward, corners, out, mark) {
  let along = 0;
  run.slice(1).forEach((b, index) => {
    const a = run[index];
    const span = Math.hypot(b.x - a.x, b.z - a.z);
    const quad = corners(a, b);
    [0, 1, 2, 0, 2, 3].forEach((k) => {
      out.positions.push(...quad[k]);
      if (mark) out.marks.push(...mark(k, a, b, along, span));
    });
    along += span;
  });
}

function wallRun(run, { inward, style, start = 0, samples }, sink) {
  const { thickness } = GROUND.terraceWall;
  const out = { positions: [], marks: [] };
  const from = start + (start ? Math.hypot(run[0].x - samples[0].x, run[0].z - samples[0].z) : 0);
  const mark = (k, a, b, along, span) => {
    const p = k === 1 || k === 2 ? b : a;
    const y = k >= 2 ? top(p) : foot(p, sink);
    return [from + along + (k === 1 || k === 2 ? span : 0), y - foot(p, sink), top(p) - foot(p, sink), style];
  };
  [0, thickness].forEach((offset) => {
    strip(run, inward, (a, b) => [shifted(a, inward, offset, foot(a, sink)), shifted(b, inward, offset, foot(b, sink)), shifted(b, inward, offset, top(b)), shifted(a, inward, offset, top(a))], out, mark);
  });
  return out;
}

function flatStrip(run, inward, [from, to], lift) {
  const out = { positions: [] };
  strip(run, inward, (a, b) => [shifted(a, inward, from, top(a) + lift), shifted(b, inward, from, top(b) + lift), shifted(b, inward, to, top(b) + lift), shifted(a, inward, to, top(a) + lift)], out);
  return out.positions;
}

function mosaicMaterial(look, textures) {
  const material = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: look.roughness, side: THREE.DoubleSide });
  material.defines = { GROUND_FIXED: "" };
  const cobble = WALL_SKIN.masonry?.texture ? { wallMasonry: { texture: WALL_SKIN.masonry.texture } } : {};
  const maps = { wallPlaster: WALL_SKIN.plaster, wallPebble: WALL_SKIN.pebble, wallStone: WALL_SKIN.stone, ...cobble };
  const art = WALL_SKIN.art ? wallArtTexture(WALL_SKIN.art) : null;
  material.onBeforeCompile = (shader) => {
    Object.entries(maps).forEach(([name, skin]) => { shader.uniforms[name] = { value: textures.set(skin.texture).map }; });
    if (art) shader.uniforms.wallArt = { value: art };
    shader.vertexShader = injectAfter(injectAfter(shader.vertexShader, "#include <common>", "attribute vec4 mosaic;\nvarying vec4 vMosaic;"), "#include <begin_vertex>", "vMosaic = mosaic;");
    shader.fragmentShader = injectAfter(shader.fragmentShader, "#include <common>", `${MOSAIC_PARS}\n${MOSAIC_UNIFORMS}${art ? "\nuniform sampler2D wallArt;" : ""}${cobble.wallMasonry ? "\nuniform sampler2D wallMasonry;" : ""}\n${WEATHER_PARS}${WALL_SKIN.masonry?.stones ? STONE_CELL_PARS : ""}`);
    shader.fragmentShader = injectBefore(shader.fragmentShader, "#include <map_fragment>", mosaicColor(look, WALL_SKIN, WALL_WEATHER, GROUND.terraceWall.sink));
    shader.fragmentShader = injectAfter(shader.fragmentShader, "#include <normal_fragment_maps>", bumpGlsl(WALL_SKIN.bump));
    if (WALL_SKIN.aged) shader.fragmentShader = injectAfter(shader.fragmentShader, "#include <roughnessmap_fragment>", `roughnessFactor = mix(roughnessFactor, ${WALL_SKIN.aged.damp.roughness.toFixed(3)}, hwDamp);`);
  };
  material.customProgramCacheKey = () => "mosaicWall-weathered";
  return material;
}

function fixedMaterial(color, roughness = 0.6, map = null) {
  const material = new THREE.MeshStandardMaterial({ color, roughness, side: THREE.DoubleSide, map });
  material.defines = { GROUND_FIXED: "" };
  return material;
}

function refixed(material) {
  material.defines = { ...material.defines, GROUND_FIXED: "" };
  return material;
}

const grimed = (plain, grime, textures) => (grime ? refixed(withSurfaceGrime(plain, grime, textures.set(grime.grain.texture).map)) : plain);
const postMaterial = (map, textures) => grimed(fixedMaterial(RAIL_SKIN.post.tint, 0.6, map), RAIL_SKIN.post.grime, textures);

function railSpots(run, spacing) {
  const reach = run.slice(1).reduce((list, sample, index) => [...list, list[index] + Math.hypot(sample.x - run[index].x, sample.z - run[index].z)], [0]);
  const total = reach.at(-1);
  const count = Math.max(1, Math.round(total / spacing));
  const mixed = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, high: a.high + (b.high - a.high) * t, low: a.low + (b.low - a.low) * t });
  return Array.from({ length: count + 1 }, (_, k) => {
    const at = (total * k) / count;
    const index = Math.min(run.length - 2, Math.max(0, reach.findIndex((value) => value >= at) - 1));
    return mixed(run[index], run[index + 1], (at - reach[index]) / (reach[index + 1] - reach[index]));
  });
}

function railGeometries(edges, rail, coping) {
  const posts = [];
  const bars = [];
  const placed = [];
  edges.filter((edge) => edge.rail).forEach(({ inward, samples }) => runsOf(samples).forEach((run) => {
    if (Math.max(...run.map((sample) => Math.abs(sample.high - sample.low))) < GROUND.terraceWall.railFrom) return;
    const yaw = Math.atan2(inward[0], inward[1]);
    const spots = railSpots(run, rail.post.spacing);
    const base = (sample) => shifted(sample, inward, rail.post.size, top(sample) + coping);
    const fresh = spots.map(base).filter(([x, , z]) => !placed.some(([px, , pz]) => Math.hypot(x - px, z - pz) < rail.post.size * rail.post.merge));
    placed.push(...fresh);
    fresh.forEach((spot) => posts.push(new THREE.BoxGeometry(rail.post.size, rail.post.height, rail.post.size).rotateY(yaw).translate(...spot.map((v, k) => (k === 1 ? v + rail.post.height / 2 : v)))));
    spots.slice(1).forEach((b, index) => {
      const [p, q] = [base(spots[index]), base(b)].map(([x, y, z]) => new THREE.Vector3(x, y + rail.bar.at, z));
      const bar = new THREE.CylinderGeometry(rail.bar.radius, rail.bar.radius, p.distanceTo(q), rail.bar.sides, 1, true);
      bar.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), q.clone().sub(p).normalize()));
      bars.push(bar.translate((p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2));
    });
  }));
  return { posts, bars };
}

function wallGeometry(edges) {
  const pieces = edges.flatMap((edge) => runsOf(edge.samples).map((run) => wallRun(run, edge, GROUND.terraceWall.sink)));
  if (pieces.length === 0) return null;
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(pieces.flatMap((piece) => piece.positions), 3));
  geometry.setAttribute("mosaic", new THREE.Float32BufferAttribute(pieces.flatMap((piece) => piece.marks), 4));
  geometry.computeVertexNormals();
  return geometry;
}

const raised = (run) => run.reduce((sum, sample) => sum + sample.high - sample.low, 0) > 0;

function flatGeometry(edges, span, lift, keep = () => true) {
  const positions = edges.flatMap(({ inward, samples }) => runsOf(samples).filter(keep).flatMap((run) => flatStrip(run, inward, span, lift)));
  const geometry = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  return geometry;
}

const tinted = (material) => Object.assign(material, { vertexColors: true });
const copingGeometry = (edges, look) => mergeGeometries([toned(flatGeometry(edges.filter((edge) => edge.coping !== false), [0, GROUND.terraceWall.thickness], look.coping), look.colors.white), ...(look.skirts ?? []).map(skirtGeometry)]);

export function buildLedgeWalls(edges, look, rail, textures) {
  const group = new THREE.Group();
  const wall = wallGeometry(edges);
  if (!wall) return group;
  const { thickness, fill, fillLift } = GROUND.terraceWall;
  const meshes = [
    new THREE.Mesh(wall, mosaicMaterial(look, textures)),
    new THREE.Mesh(copingGeometry(edges, look), grimed(tinted(fixedMaterial(0xffffff)), RAIL_SKIN.coping, textures)),
    new THREE.Mesh(flatGeometry(edges, [thickness, fill], fillLift, raised), refixed(withHillFloor(fixedMaterial(look.fillTint, 1), VERGE_FLOOR, textures))),
  ];
  const { posts, bars } = railGeometries(edges, rail, look.coping);
  const skin = (part) => textures.set(RAIL_SKIN[part].texture).map;
  if (posts.length) meshes.push(new THREE.Mesh(mergeGeometries(posts), postMaterial(skin("post"), textures)), new THREE.Mesh(mergeGeometries(bars), fixedMaterial(RAIL_SKIN.bar.tint, RAIL_SKIN.bar.roughness, skin("bar"))));
  meshes.forEach((mesh) => Object.assign(mesh, { receiveShadow: true, castShadow: false }));
  group.add(...meshes);
  return group;
}
