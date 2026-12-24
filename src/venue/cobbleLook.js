import * as THREE from "three";
import { extendShader, injectInstead } from "../shaderInject.js";

const f = (value) => value.toFixed(4);
const rgb = (hex) => `vec3( ${new THREE.Color(hex).toArray().map(f).join(", ")} )`;

const HEAD = `
vec2 cobbleHash( vec2 p ) { return fract( sin( vec2( dot( p, vec2( 127.1, 311.7 ) ), dot( p, vec2( 269.5, 183.3 ) ) ) ) * 43758.5453 ); }
vec4 cobbleCell( vec2 p ) {
  vec2 i = floor( p ); vec2 u = fract( p ); float near = 9.0; float next = 9.0; vec2 pick = i;
  for ( int y = -1; y <= 1; y ++ ) for ( int x = -1; x <= 1; x ++ ) {
    vec2 o = vec2( float( x ), float( y ) ); vec2 r = cobbleHash( i + o ); vec2 c = o + 0.12 + 0.76 * r - u;
    float a = r.x * 6.2832; vec2 e = vec2( cos( a ) * c.x + sin( a ) * c.y, cos( a ) * c.y - sin( a ) * c.x ) * vec2( 0.82, 1.2 );
    float d = length( e ); if ( d < near ) { next = near; near = d; pick = i + o; } else if ( d < next ) next = d; }
  return vec4( pick, next - near, near );
}
`;

const bodyOf = ({ perMeter, meters, joint, mortar, shade, blur, gain }) => `
#ifdef USE_MAP
  vec2 cobbleAt = vMapUv * ${f(meters * perMeter)};
  vec4 cobble = cobbleCell( cobbleAt );
  vec2 cobblePick = cobbleHash( cobble.xy + 9.0 );
  vec3 cobbleStone = texture2D( map, cobblePick, ${f(blur)} ).rgb;
  float cobbleGrain = dot( texture2D( map, vMapUv * 2.3 + cobblePick ).rgb, vec3( 0.333 ) ) / max( dot( texture2D( map, vMapUv * 2.3 + cobblePick, 6.0 ).rgb, vec3( 0.333 ) ), 0.02 );
  float cobbleSoft = clamp( fwidth( cobbleAt.x ) + fwidth( cobbleAt.y ), 0.0, 0.6 );
  float cobbleBody = smoothstep( ${f(joint[0])} - cobbleSoft * 0.4, ${f(joint[1])} + cobbleSoft, cobble.z );
  float cobbleDome = 1.0 - ${f(shade)} * smoothstep( 0.15, 0.75, cobble.w );
  float cobbleTone = mix( ${f(gain[0])}, ${f(gain[1])}, cobblePick.y );
  diffuseColor.rgb *= mix( ${rgb(mortar)}, cobbleStone * mix( 1.0, cobbleGrain, 0.45 ) * cobbleDome * cobbleTone, cobbleBody );
#endif
`;

export const withCobbles = (material, look) =>
  extendShader(material, `cobble-${look.cells.perMeter}`, (shader) => {
    const spec = { ...look.cells, meters: look.meters };
    shader.fragmentShader = HEAD + injectInstead(shader.fragmentShader, "#include <map_fragment>", bodyOf(spec));
  });
