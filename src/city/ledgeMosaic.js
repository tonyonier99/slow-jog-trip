import * as THREE from "three";
import { grimeGlsl } from "./hillWeather.js";
import { stoneCellsGlsl } from "./stoneCells.js";

const f = (value) => value.toFixed(4);
const rgb = (hex) => `vec3( ${new THREE.Color(hex).toArray().map(f).join(", ")} )`;

export const MOSAIC_PARS = `varying vec4 vMosaic;
float hwDamp = 0.0;
float mosaicHash( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
float mosaicNoise( vec2 p ) { vec2 i = floor( p ); vec2 u = fract( p ); u = u * u * ( 3.0 - 2.0 * u );
  return mix( mix( mosaicHash( i ), mosaicHash( i + vec2( 1.0, 0.0 ) ), u.x ), mix( mosaicHash( i + vec2( 0.0, 1.0 ) ), mosaicHash( i + vec2( 1.0, 1.0 ) ), u.x ), u.y ); }
float mosaicGrout( vec2 p, float size, float line ) { vec2 t = fract( p / size ) * size; return max( step( t.x, line ), step( t.y, line ) ); }
float mosaicCells( vec2 p ) { vec2 i = floor( p ); vec2 u = fract( p ); float near = 9.0; float next = 9.0;
  for ( int y = -1; y <= 1; y ++ ) for ( int x = -1; x <= 1; x ++ ) { vec2 o = vec2( float( x ), float( y ) );
    vec2 c = o + vec2( mosaicHash( i + o ), mosaicHash( i + o + 17.0 ) ) - u; float d = dot( c, c );
    if ( d < near ) { next = near; near = d; } else if ( d < next ) next = d; }
  return sqrt( next ) - sqrt( near ); }`;

function bandTone(B, plaster, blue = B.blue) {
  return `
    float sweep = abs( fract( s / ${f(B.period)} + 0.35 * mosaicNoise( vec2( s / ${f(B.period * 2.0)}, 2.0 ) ) ) * 2.0 - 1.0 );
    float seg = mosaicNoise( vec2( s / ${f(B.segment)}, 4.0 ) );
    float pick = mosaicHash( vec2( floor( s / ${f(B.segment)} + 0.5 ), 6.0 ) );
    float blueTop = foot + mix( ${f(blue[0])}, ${f(blue[1])}, sweep ) + 0.03 * sin( s * 0.9 );
    float sageTop = blueTop + mix( ${f(B.sage[0])}, ${f(B.sage[1])}, 1.0 - sweep ) * step( ${f(B.sageFrom)}, seg );
    float washMid = ${f(B.wash.at)} + ${f(B.wash.tilt)} * ( sweep - 0.5 ) + 0.04 * sin( s * 0.45 + 1.0 );
    float wash = step( abs( h - washMid ), ${f(B.wash.width)} * ( 0.6 + 0.8 * seg ) ) * step( ${f(B.wash.from)}, mosaicNoise( vec2( s / ${f(B.segment * 0.7)}, 8.0 ) ) );
    float chip = 1.0 + ( mosaicHash( floor( vMosaic.xy / ${f(B.chip)} ) ) - 0.5 ) * ${f(B.chipDepth)};
    vec3 washInk = pick < 0.5 ? ${rgb(B.colors.sand)} : ${rgb(B.colors.blush)};
    tone = mix( tone, washInk * ${plaster} * chip, wash * ${f(B.paint)} );
    tone = mix( tone, ${rgb(B.colors.sage)} * ${plaster} * chip, step( blueTop, h ) * step( h, sageTop ) * ${f(B.paint)} );
    tone = mix( tone, ${rgb(B.colors.blue)} * ${plaster} * chip, step( foot, h ) * step( h, blueTop ) * ${f(B.paint)} );`;
}

function waveTone({ colors: C, wave: W }, K, deep = null) {
  return `
    float s = vMosaic.x;
    float sw = vMosaic.x / ${f(W.scale)};
    float h = vMosaic.y / max( vMosaic.z, 0.5 );
    float swing = ${f(deep ? W.swing * deep.swing : W.swing)} * ( sin( sw * 1.7 ) + 0.6 * sin( sw * 0.63 + 1.3 ) + 0.5 * ( mosaicNoise( vec2( sw * 2.0, 0.0 ) ) - 0.5 ) );
    float foot = ${f(deep ? deep.foot : W.navy)} + swing;
    ${bandTone(K.bands, "plasterGrain", deep ? deep.blue : K.bands.blue)}
    float pebble = pow( hwLuma( texture2D( wallPebble, vMosaic.xy / ${f(K.pebble.tile)} ).rgb ) / ${f(K.pebble.mean)}, ${f(K.pebble.contrast)} );
    float low = step( h, foot );
    tone = mix( tone, ${rgb(deep ? deep.color : C.navy)} * pebble, low );
    hwRelief = mix( hwRelief, pebble * ${f(K.relief.pebble)}, low );
    square = low;`;
}

function tipTone({ colors: C }) {
  return `
    float h = vMosaic.y / max( vMosaic.z, 0.5 );
    tone = h < 0.28 ? ${rgb(C.ink)} : h < 0.42 ? ${rgb(C.mint)} : h < 0.5 ? ${rgb(C.ink)} : ${rgb(C.white)};
    square = step( h, 0.5 );`;
}

function stoneTone(look, K) {
  return `
    vec3 rock = texture2D( wallStone, vMosaic.xy / ${f(K.stone.tile)} ).rgb;
    tone = rock * ${rgb(K.stone.tint)} * ${f(K.stone.gain)};
    hwRelief = hwLuma( rock ) * ${f(K.relief.stone)};
    plain = 1.0;`;
}

function rubbleTone(K) {
  const R = K.rubble;
  const G = R.growth;
  return `
    vec3 rock = texture2D( wallStone, vMosaic.xy / ${f(R.tile)} ).rgb;
    ${R.calm ? `float calm = smoothstep( ${f(R.calm.from)}, ${f(R.calm.to)}, length( fwidth( vMosaic.xy / ${f(R.calm.size)} ) ) ) * ${f(R.calm.share)};
    rock = mix( rock, texture2D( wallStone, vMosaic.xy / ${f(R.tile * R.calm.wide)} + 0.21 ).rgb, calm );` : "float calm = 0.0;"}
    tone = rock * ${rgb(R.tint)} * ${f(R.gain)};
    float rise = vMosaic.y / max( vMosaic.z, 0.5 );
    float growth = 0.7 * mosaicNoise( vMosaic.xy * ${f(G.scale)} ) + 0.3 * mosaicNoise( vMosaic.xy * ${f(G.scale * 3.1)} + 5.0 ) + rise * ${f(G.top)};
    float cover = smoothstep( ${f(G.from)}, ${f(G.from + G.edge)}, growth );
    float leafy = mix( clamp( hwLuma( texture2D( wallStone, vMosaic.xy / ${f(G.leaf)} + 0.37 ).rgb ) * ${f(G.leafGain)}, 0.0, 1.0 ), 0.5, calm );
    tone = mix( tone, mix( ${rgb(G.dark)}, ${rgb(G.light)}, leafy ), cover );
    hwRelief = mix( hwLuma( rock ) * ${f(K.relief.stone)}, leafy * ${f(G.relief)}, cover ) * ( 1.0 - calm ) * ${f(R.calm?.bump ?? 1)};
    plain = 1.0;`;
}

function masonryStones(M) {
  return `
    float up = vMosaic.y;
    vec3 rock = texture2D( ${M.texture ? "wallMasonry" : "wallStone"}, vMosaic.xy / ${f(M.sizes[0])} ).rgb;
    tone = ${rgb(M.tint)} * mix( 1.0, hwLuma( rock ) / ${f(M.stones.grainMean)}, ${f(M.stones.grain)} ) * mix( ${f(M.patch[0])}, ${f(M.patch[1])}, mosaicNoise( vMosaic.xy / ${f(M.patchScale)} ) );
    hwRelief = 0.0;
    ${stoneCellsGlsl(M.stones, { spot: "vMosaic.xy", target: "tone", relief: "hwRelief" })}`;
}

function masonryCourse(M) {
  if (M.stones) return masonryStones(M);
  return `
    float up = vMosaic.y;
    float lane = up / ${f(M.course)} + ${f(M.tilt)} * mosaicNoise( vec2( vMosaic.x / ${f(M.wander)}, 1.0 ) );
    float course = floor( lane );
    float pick = mosaicHash( vec2( course, 13.0 ) );
    float scale = mix( ${f(M.sizes[0])}, ${f(M.sizes[1])}, pick );
    vec2 shift = vec2( mosaicHash( vec2( course, 3.0 ) ), mosaicHash( vec2( course, 5.0 ) ) );
    vec3 rock = texture2D( ${M.texture ? "wallMasonry" : "wallStone"}, vMosaic.xy / scale + shift ).rgb;
    float edge = min( fract( lane ), 1.0 - fract( lane ) ) * ${f(M.course)};
    float seam = 1.0 - smoothstep( ${f(M.seam * 0.4)}, ${f(M.seam)}, edge );
    float tint = mix( ${f(M.patch[0])}, ${f(M.patch[1])}, mosaicNoise( vMosaic.xy / ${f(M.patchScale)} + pick * 7.0 ) );
    tone = mix( rock * ${rgb(M.tint)} * ${f(M.gain)} * tint, ${rgb(M.mortar)}, seam );
    hwRelief = hwLuma( rock ) * ${f(M.relief)} - seam * ${f(M.relief)};`;
}

function masonryFoot(M, sink) {
  const W = M.weep;
  const G = M.weeds;
  return `
    float above = max( up - ${f(sink)}, 0.0 );
    vec2 hole = vec2( mod( vMosaic.x, ${f(W.every)} ) - ${f(W.every / 2)}, above - ${f(W.at)} );
    float weep = step( length( hole ), ${f(W.radius)} );
    float stain = ( 1.0 - smoothstep( ${f(W.radius * 0.5)}, ${f(W.radius * 1.2)}, abs( hole.x ) ) ) * step( hole.y, 0.0 ) * exp( hole.y / ${f(W.reach)} );
    tone = mix( tone * ( 1.0 - ${f(W.stain)} * stain ), ${rgb(W.color)}, weep );
    hwRelief -= weep * ${f(M.relief)};
    float grow = mosaicNoise( vMosaic.xy * ${f(G.scale)} ) * 0.7 + mosaicNoise( vMosaic.xy * ${f(G.scale * 3.3)} + 4.0 ) * 0.3;
    float weeds = smoothstep( ${f(G.from)}, ${f(G.from + G.edge)}, grow - above / ${f(G.reach)} ) * ( 1.0 - weep );
    tone = mix( tone, mix( ${rgb(G.dark)}, ${rgb(G.light)}, grow ), weeds );
    plain = 1.0;`;
}

const masonryTone = (K, sink) => `${masonryCourse(K.masonry)}${masonryFoot(K.masonry, sink)}`;

function artTone(A, sink, row, period, gain = 1) {
  return `
    float seen = clamp( ( vMosaic.y - ${f(sink)} ) / max( vMosaic.z - ${f(sink)}, 0.3 ), 0.004, 0.996 );
    vec3 art = texture2D( wallArt, vec2( vMosaic.x / ${f(period)}, ( ${f(A.rows - 1 - row)} + seen ) / ${f(A.rows)} ) ).rgb;
    tone = art * ${f(gain)} * mix( 1.0, plasterGrain, ${f(A.grain)} );`;
}

function shoreTone(A, sink, row) {
  const { length, parts, pad, gain } = A.shore;
  const span = length / parts;
  return `
    float seen = clamp( ( vMosaic.y - ${f(sink)} ) / max( vMosaic.z - ${f(sink)}, 0.3 ), 0.004, 0.996 );
    float part = min( floor( vMosaic.x / ${f(span)} ), ${f(parts - 1)} );
    vec2 sheet = vec2( ( vMosaic.x - part * ${f(span)} + ${f(pad)} ) / ${f(span + pad * 2)}, ( ${f(A.rows - 1 - row)} - part + seen ) / ${f(A.rows)} );
    vec2 flow = vec2( vMosaic.x / ${f(span + pad * 2)}, seen / ${f(A.rows)} );
    vec3 art = textureGrad( wallArt, sheet, dFdx( flow ), dFdy( flow ) ).rgb;
    vec2 shard = vMosaic.xy / ${f(A.shore.shards.size)};
    float crisp = 1.0 - smoothstep( 0.3, 0.9, length( fwidth( shard ) ) );
    float fleck = mosaicHash( floor( shard + 0.35 * mosaicNoise( shard * 0.7 ) ) );
    art = mix( art * ( 1.0 + ( fleck - 0.5 ) * ${f(A.shore.shards.depth)} * crisp ), ${rgb(A.shore.ground)}, step( ${f(1 - A.shore.shards.pale)}, fleck ) * crisp * ${f(A.shore.shards.mix)} );
    float blotch = mosaicNoise( vMosaic.xy / ${f(A.shore.shards.blotch)} ) * 0.6 + mosaicNoise( vMosaic.xy / ${f(A.shore.shards.blotch * 0.4)} + 9.0 ) * 0.4;
    art = mix( art, ${rgb(A.shore.ground)}, ${f(A.shore.shards.wash)} * smoothstep( 0.35, 0.75, blotch ) * smoothstep( 0.12, 0.3, dot( art, vec3( 0.2126, 0.7152, 0.0722 ) ) ) );
    tone = art * ${f(gain)} * mix( 1.0, plasterGrain, ${f(A.grain)} );`;
}

const artStyles = (K, sink) =>
  K.art
    ? `
  else if ( style == 8 ) { ${artTone(K.art, sink, 1, K.art.nameLength, K.art.nameplate.gain)} }
  else if ( style == 9 ) { ${artTone(K.art, sink, 0, K.art.mural.period)} square = ${f(K.art.mural.tiles)}; tileSize = ${f(K.art.mural.tileSize)};${K.art.mural.grout ? ` groutTone = ${rgb(K.art.mural.grout.color)}; groutMix = ${f(K.art.mural.grout.mix)};` : ""} }
  else if ( style == 10 ) { ${shoreTone(K.art, sink, 2)}
    square = ${f(K.art.shore.tiles.share)} * ( 1.0 - smoothstep( ${f(K.art.shore.tiles.below[0])}, ${f(K.art.shore.tiles.below[1])}, dot( art, vec3( 0.2126, 0.7152, 0.0722 ) ) ) ); tileSize = ${f(K.art.shore.tiles.size)}; }`
    : "";

function muralTone({ mural: M }) {
  const { ball: B, wave: W, bush: S, skirt: K } = M;
  return `
    tone = ${rgb(M.ground)};
    float swell = mosaicNoise( vec2( vMosaic.x * ${f(W.scale)}, vMosaic.y * ${f(W.scale * 2.5)} ) );
    tone = mix( tone, ${rgb(W.color)}, ${f(W.share)} * smoothstep( ${f(W.from)}, ${f(W.from + 0.18)}, swell ) );
    float cell = floor( vMosaic.x / ${f(B.spacing)} );
    float slot = mosaicHash( vec2( cell, 9.0 ) );
    float lean = mosaicHash( vec2( cell, 21.0 ) ) - 0.5;
    vec2 spot = vec2( mod( vMosaic.x, ${f(B.spacing)} ) - ${f(B.spacing / 2)} - lean * ${f(B.spacing * 0.5)}, vMosaic.y - vMosaic.z * ( ${f(B.at)} + lean * ${f(B.swing)} ) );
    float ball = step( length( spot ), ${f(B.radius)} * ( 0.8 + 0.4 * slot ) );
    float stem = step( abs( spot.x ), ${f(B.stem)} ) * step( spot.y, 0.0 );
    tone = mix( tone, ${rgb(B.color)}, max( ball, stem ) * step( slot, ${f(B.share)} ) );
    vec2 bush = vec2( mod( vMosaic.x + ${f(S.shift)}, ${f(S.spacing)} ) - ${f(S.spacing / 2)}, vMosaic.y - vMosaic.z * ${f(S.at)} );
    float leaf = mosaicNoise( vMosaic.xy * ${f(S.grain)} );
    tone = mix( tone, ${rgb(S.color)}, step( length( bush * vec2( 0.8, 1.2 ) ) + ( leaf - 0.5 ) * ${f(S.rag)}, ${f(S.radius)} ) * step( 0.4, leaf ) );
    float foot = ${f(K.height)} + ${f(K.swing)} * ( mosaicNoise( vec2( vMosaic.x * ${f(K.scale)}, 7.0 ) ) - 0.5 );
    tone = mix( tone, ${rgb(K.color)}, step( vMosaic.y / max( vMosaic.z, 0.5 ), foot ) );`;
}

function agedTone(A, sink) {
  if (!A) return "";
  const J = A.joint;
  const E = A.edge;
  const D = A.damp;
  return `
  {
    float fromTop = vMosaic.z - vMosaic.y;
    float jointAt = abs( mod( vMosaic.x + ${f(J.every / 2)}, ${f(J.every)} ) - ${f(J.every / 2)} );
    float joint = ( 1.0 - smoothstep( ${f(J.width * 0.5)}, ${f(J.width)}, jointAt ) ) * ( 1.0 - plain );
    joint *= 1.0 - ${f(J.artFade)} * step( 9.5, vMosaic.w );
    float jointRun = ( 1.0 - smoothstep( 0.0, ${f(J.runWidth)}, jointAt ) ) * exp( -max( fromTop, 0.0 ) / ${f(J.runReach)} ) * ( 1.0 - plain ) * ( 1.0 - ${f(J.artFade)} * step( 9.5, vMosaic.w ) );
    tone *= 1.0 - ${f(J.depth)} * joint - ${f(J.runDepth)} * jointRun * mosaicNoise( vec2( vMosaic.x * 9.0, vMosaic.y * 0.8 ) );
    hwRelief -= joint * ${f(J.relief)};
    float chipNoise = mosaicNoise( vMosaic.xy * ${f(E.scale)} ) * 0.65 + mosaicNoise( vMosaic.xy * ${f(E.scale * 3.7)} + 4.0 ) * 0.35;
    float chip = step( fromTop, ${f(E.reach)} * chipNoise ) * step( ${f(E.from)}, mosaicNoise( vec2( vMosaic.x * ${f(E.patch)}, 3.0 ) ) ) * ( 1.0 - plain );
    tone = mix( tone, ${rgb(E.color)} * ( 0.85 + 0.3 * chipNoise ), chip );
    hwRelief += chip * ${f(E.relief)};
    float damp = ( 1.0 - smoothstep( 0.0, ${f(D.height)}, vMosaic.y - ${f(sink)} + ( mosaicNoise( vec2( vMosaic.x * 1.7, 2.0 ) ) - 0.5 ) * ${f(D.rag)} ) ) * smoothstep( ${f(D.from)}, ${f(D.from + 0.25)}, mosaicNoise( vec2( vMosaic.x * ${f(D.patch)}, 5.0 ) ) );
    tone *= 1.0 - ${f(D.depth)} * damp;
    hwDamp = damp;
    float plainWall = step( 3.5, vMosaic.w ) * step( vMosaic.w, 4.5 );
    float streakCol = mosaicNoise( vec2( vMosaic.x * ${f(A.plain.columns)}, vMosaic.y * 0.15 ) ) * 0.7 + mosaicNoise( vec2( vMosaic.x * ${f(A.plain.columns * 4.0)}, 1.0 ) ) * 0.3;
    tone *= 1.0 - ${f(A.plain.depth)} * plainWall * smoothstep( ${f(A.plain.from)}, ${f(A.plain.from + 0.3)}, streakCol ) * exp( -max( fromTop, 0.0 ) / ${f(A.plain.reach)} );
  }`;
}

export const MOSAIC_UNIFORMS ="uniform sampler2D wallPlaster;\nuniform sampler2D wallPebble;\nuniform sampler2D wallStone;";

export function mosaicColor(look, skin, weather, sink) {
  const { colors: C, tiles: T } = look;
  const K = skin;
  return `{
  float plasterGrain = mix( 1.0, hwLuma( texture2D( wallPlaster, vMosaic.xy / ${f(K.plaster.tile)} ).rgb ) / ${f(K.plaster.mean)}, ${f(K.plaster.depth)} );
  vec3 tone = ${rgb(C.white)} * plasterGrain * mix( ${f(K.dim[0])}, ${f(K.dim[1])}, mosaicNoise( vMosaic.xy * ${f(K.dimScale)} + 3.0 ) );
  hwRelief = plasterGrain * ${f(K.relief.plaster)};
  float square = 0.0;
  float tileSize = ${f(T.square)};
  float plain = 0.0;
  vec3 groutTone = ${rgb(C.grout)} * 0.55;
  float groutMix = 0.6;
  int style = int( vMosaic.w + 0.5 );
  if ( style == 0 ) { ${waveTone(look, K)} }
  else if ( style == 1 ) { ${tipTone(look)} tone *= plasterGrain; }
  else if ( style == 2 ) { ${stoneTone(look, K)} }
  else if ( style == 3 ) { ${muralTone(look)} tone *= plasterGrain; }
  else if ( style == 5 && ${K.deep ? "true" : "false"} ) { ${K.deep ? waveTone(look, K, K.deep) : ""} }
  else if ( style == 6 && ${K.rubble ? "true" : "false"} ) { ${K.rubble ? rubbleTone(K) : ""} }${K.masonry ? `
  else if ( style == 7 ) { ${masonryTone(K, sink)} }` : ""}${artStyles(K, sink)}
  ${agedTone(K.aged, sink)}
  vec2 broken = vMosaic.xy / ${f(T.broken)};
  float fine = 1.0 - smoothstep( 0.25, 0.7, length( fwidth( broken ) ) );
  float grout = mosaicGrout( vMosaic.xy, tileSize, ${f(look.grout)} ) * square * ( 1.0 - plain ) * fine;
  float jitter = ( mosaicHash( floor( broken ) ) - 0.5 ) * ${f(look.speckle * 2)} * ( 1.0 - plain ) * square;
  tone = mix( tone + jitter, groutTone, grout * groutMix );
  hwRelief += grout * ${f(K.relief.grout)};
  ${grimeGlsl(weather, { along: "vMosaic.x", up: `(vMosaic.y - ${f(sink)})`, fromTop: "(vMosaic.z - vMosaic.y)", target: "tone" })}
  diffuseColor.rgb *= tone;
}`;
}
