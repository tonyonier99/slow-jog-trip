import * as THREE from "three";
import { SUN_SHADE as S } from "./sunShadeConfig.js";

const PARS_ANCHOR = "clipping_planes_pars_vertex";
const SHADERS = Object.freeze(["standard", "physical"]);
const f = (value) => value.toFixed(4);

class SharedImage extends THREE.Texture {
  clone() {
    return this;
  }
}
class SharedVector extends THREE.Vector4 {
  clone() {
    return this;
  }
}

const VERTEX_HEAD = `
#ifdef STANDARD
varying vec3 vSunSpot;
#endif
`;

const VERTEX_BODY = `
#ifdef STANDARD
{
  mat4 sunPlace = modelMatrix;
  #ifdef USE_INSTANCING
    sunPlace = sunPlace * instanceMatrix;
  #endif
  vSunSpot = ( sunPlace * vec4( transformed, 1.0 ) ).xyz;
  #if defined( GROUND_LIFT ) && ( defined( USE_SKINNING ) || defined( GROUND_FIXED ) )
    vSunSpot.y -= groundHeightAt( vSunSpot.xz );
  #endif
}
#endif
`;

const FRAGMENT_HEAD = `
#ifdef STANDARD
varying vec3 vSunSpot;
uniform sampler2D sunShadeMap;
uniform vec4 sunShadeBox;
uniform vec4 sunShadeSun;
#endif
`;

const FRAGMENT_BODY = `
#ifdef STANDARD
if ( sunShadeSun.w > 0.0 ) {
  float sunRise = vSunSpot.y;
  #if defined( USE_ALPHATEST ) || defined( ALPHA_TO_COVERAGE )
    float sunFlat = 0.0;
    float sunReach = 1.0 - smoothstep( ${f(S.leafReach[0])}, ${f(S.leafReach[1])}, sunRise );
  #else
    float sunFlat = smoothstep( ${f(S.flat.up[0])}, ${f(S.flat.up[1])}, dot( viewMatrix[ 1 ].xyz, normal ) ) * ( 1.0 - smoothstep( ${f(S.flat.band[0])}, ${f(S.flat.band[1])}, abs( sunRise ) ) );
    float sunReach = 1.0 - smoothstep( ${f(S.reach[0])}, ${f(S.reach[1])}, sunRise );
  #endif
  vec3 sunShade = texture2D( sunShadeMap, ( vSunSpot.xz - sunShadeSun.xy * max( sunRise, 0.0 ) - sunShadeBox.xy ) * sunShadeBox.zw ).rgb;
  float sunSeen = mix( 1.0, mix( ${f(S.darkest)}, 1.0, mix( sunShade.g, sunShade.r, sunFlat ) ), sunReach * sunShadeSun.z );
  float sunSky = mix( 1.0, mix( ${f(S.leastSky)}, 1.0, sunShade.b ), sunReach );
  reflectedLight.directDiffuse *= sunSeen;
  reflectedLight.directSpecular *= sunSeen;
  reflectedLight.indirectDiffuse *= sunSky;
  reflectedLight.indirectSpecular *= sunSky;
}
#endif
`;

function patchChunks() {
  const chunks = THREE.ShaderChunk;
  [PARS_ANCHOR, "project_vertex", "aomap_pars_fragment", "aomap_fragment"].forEach((name) => {
    if (typeof chunks[name] !== "string") throw new Error(`著色程式片段 ${name} 不見了（three.js 版本可能改了名稱）`);
  });
  chunks[PARS_ANCHOR] = `${chunks[PARS_ANCHOR]}\n${VERTEX_HEAD}`;
  chunks.project_vertex = `${VERTEX_BODY}\n${chunks.project_vertex}`;
  chunks.aomap_pars_fragment = `${chunks.aomap_pars_fragment}\n${FRAGMENT_HEAD}`;
  chunks.aomap_fragment = `${chunks.aomap_fragment}\n${FRAGMENT_BODY}`;
}

const numbers = (list) => list.every(Number.isFinite);

async function layoutFrom(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`樹影圖的範圍下載失敗（${response.status}）`);
  const { box, suns } = await response.json();
  if (!box || !suns || !numbers([box.x0, box.x1, box.z0, box.z1, ...Object.values(suns).flat()])) throw new Error("樹影圖的範圍缺少欄位");
  return { box, suns };
}

function showShade({ map, box, sun }, { area, image, sunOffset: [x, y, z] }) {
  map.image = image;
  map.needsUpdate = true;
  box.set(area.x0, area.z0, 1 / (area.x1 - area.x0), 1 / (area.z1 - area.z0));
  sun.set(x / y, z / y, 1, 1);
}

export function installSunShade({ layout, images }, firstTime, report) {
  const map = Object.assign(new SharedImage(), { flipY: false, colorSpace: THREE.NoColorSpace, anisotropy: S.anisotropy });
  const shared = { map, box: new SharedVector(), sun: new SharedVector(0, 0, 0, 0) };
  const loader = new THREE.ImageLoader();
  const ready = layoutFrom(layout).catch((error) => {
    report(error.message);
    return null;
  });
  let wanted = null;
  const setTime = async (timeId) => {
    wanted = timeId;
    if (!images[timeId]) return shared.sun.setZ(0);
    const image = await loader.loadAsync(images[timeId]).catch(() => null);
    const area = await ready;
    if (image && area && wanted === timeId) showShade(shared, { area: area.box, image, sunOffset: area.suns[timeId] });
  };
  patchChunks();
  SHADERS.forEach((id) => Object.assign(THREE.ShaderLib[id].uniforms, { sunShadeMap: { value: map }, sunShadeBox: { value: shared.box }, sunShadeSun: { value: shared.sun } }));
  setTime(firstTime);
  return Object.freeze({ setTime });
}
