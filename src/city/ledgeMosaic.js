// 規則見 docs/技術規範.md 第 9 節第 71、78、84、87、92 條：擋土牆表面的色塊（抽象海浪馬賽克、端頭橫帶、亂石、白底藍色圓塊壁畫、素面）＋灰泥／卵石／石砌貼圖與風化，不畫任何圖案或標誌。
import * as THREE from "three";
import { grimeGlsl } from "./hillWeather.js";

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

// 色帶：見 docs/技術規範.md 第 9 節第 87 條。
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

// deep：牆腳深色卵石段較高、上面的藍帶較細（街景新興路號誌西側那幾段；見 docs/技術規範.md 第 9 節第 92 條）。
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

// 亂石坡：石砌貼圖壓暗，加上一片片的攀爬植物；R.calm：斜看或遠看（貼圖被壓縮）時改讀放大的石紋、凹凸收掉（見 docs/技術規範.md 第 9 節第 92、96 條）。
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

// 亂石砌擋土牆（C28 民宅院子）：每一層石塊高度不同、各層石紋放大倍數與位移不同（大小有變化、不會一格一格重複），層間一道灰縫；
// 牆腳一排排水孔（孔下一條水痕）、牆腳雜草與青苔。見 docs/技術規範.md 第 9 節第 132 條。
function masonryCourse(M) {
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

// 程式畫的彩繪貼圖（K.art，wallArt.js）：上半張是大彩繪（painted，沿牆重複、有方磚縫），下半張是字牆（named，一面牆一張）；高度用露出地面那段。見 docs/技術規範.md 第 9 節第 140 條。
function artTone(A, sink, half, period) {
  return `
    float seen = clamp( ( vMosaic.y - ${f(sink)} ) / max( vMosaic.z - ${f(sink)}, 0.3 ), 0.004, 0.996 );
    vec3 art = texture2D( wallArt, vec2( vMosaic.x / ${f(period)}, ${f(half)} + 0.5 * seen ) ).rgb;
    tone = art * mix( 1.0, plasterGrain, ${f(A.grain)} );`;
}

const artStyles = (K, sink) =>
  K.art
    ? `
  else if ( style == 8 ) { ${artTone(K.art, sink, 0, K.art.nameLength)} }
  else if ( style == 9 ) { ${artTone(K.art, sink, 0.5, K.art.mural.period)} square = ${f(K.art.mural.tiles)}; tileSize = ${f(K.art.mural.tileSize)};${K.art.mural.grout ? ` groutTone = ${rgb(K.art.mural.grout.color)}; groutMix = ${f(K.art.mural.grout.mix)};` : ""} }`
    : "";

function muralTone({ colors: C, mural: M }) {
  return `
    float h = vMosaic.y / max( vMosaic.z, 0.5 );
    tone = ${rgb(C.white)};
    vec2 spot = vec2( mod( vMosaic.x, ${f(M.spacing)} ) - ${f(M.spacing / 2)}, vMosaic.y - vMosaic.z * ${f(M.at)} );
    float slot = mosaicHash( vec2( floor( vMosaic.x / ${f(M.spacing)} ), 9.0 ) );
    tone = mix( tone, slot < ${f(M.grey)} ? ${rgb(C.slate)} : ${rgb(C.blue)}, step( length( spot * vec2( 1.0, 1.1 ) ), ${f(M.radius)} * ( 0.8 + 0.5 * slot ) ) );
    tone = mix( tone, ${rgb(C.sand)}, step( h, ${f(M.band)} + 0.05 * sin( vMosaic.x * 1.3 ) ) );`;
}

// K.aged（第二輪材質，見 docs/技術規範.md 第 9 節第 116 條）：施工縫（每 joint.every 公尺一道直縫，縫下雨痕較深）、牆頂邊緣崩角露出灰色水泥、牆腳濕痕、素面牆雨痕加深；
// 亂石與石砌（plain = 1）不畫施工縫與崩角。沒設定時不產生任何程式碼。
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
    float jointRun = ( 1.0 - smoothstep( 0.0, ${f(J.runWidth)}, jointAt ) ) * exp( -max( fromTop, 0.0 ) / ${f(J.runReach)} ) * ( 1.0 - plain );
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
