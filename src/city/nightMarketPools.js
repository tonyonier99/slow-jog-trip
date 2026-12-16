import * as THREE from "three";
import { FACADE_NIGHT } from "./facadeNight.js";

// 規則見 docs/技術規範.md 第 9 節第 60 條：攤位與店面前地上被燈照亮的一圈（加法混色，只有夜晚亮）。
const QUAD = Object.freeze([[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]);

const VERTEX = `
varying vec2 vSpot;
void main() {
  vSpot = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const FRAGMENT = `
uniform float uNight;
uniform float uGlow;
uniform vec3 uColor;
varying vec2 vSpot;
void main() {
  float fall = max(0.0, 1.0 - dot(vSpot, vSpot));
  gl_FragColor = vec4(uColor * fall * fall * uGlow * uNight, 1.0);
}`;

function poolSpots(stalls, fronts, look, arcade) {
  const { pool } = look.light;
  const fromStalls = stalls.map(({ x, z, out }) => ({ x: x + out[0] * 0.6, z: z + out[1] * 0.6, radius: pool.radius }));
  const fromShops = fronts.flatMap(({ edge }) => {
    const count = Math.max(1, Math.floor(edge.length / pool.shopEvery));
    const along = [(edge.b[0] - edge.a[0]) / edge.length, (edge.b[1] - edge.a[1]) / edge.length];
    const out = arcade ? pool.shopOut - arcade.depth / 2 : pool.shopOut;
    return Array.from({ length: count }, (_, index) => {
      const s = ((index + 0.5) * edge.length) / count;
      return { x: edge.a[0] + along[0] * s + edge.normal[0] * out, z: edge.a[1] + along[1] * s + edge.normal[1] * out, radius: pool.radius * 0.85 };
    });
  });
  return [...fromStalls, ...fromShops];
}

export function createLightPools(stalls, fronts, look, arcade) {
  const { pool } = look.light;
  const spots = poolSpots(stalls, fronts, look, arcade);
  const positions = [];
  const uvs = [];
  spots.forEach(({ x, z, radius }) =>
    QUAD.forEach(([u, v]) => {
      positions.push(x + u * radius, pool.lift, z + v * radius);
      uvs.push(u, v);
    }),
  );
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  const material = new THREE.ShaderMaterial({
    uniforms: { uNight: FACADE_NIGHT, uGlow: { value: pool.glow }, uColor: { value: new THREE.Color(pool.color) } },
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.renderOrder = 1;
  return mesh;
}
