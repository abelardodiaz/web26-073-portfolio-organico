// Dibujo de anime: dos tonos con corte duro, luz de orilla, sombra propia y contorno de tinta. Sirve para cualquier personaje.
import * as THREE from 'three';
const rgb = h => new THREE.Vector3(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255);
export const LUZ = {
  uSol: { value: new THREE.Vector3(-.46, .62, .66).normalize() }, uBordeD: { value: new THREE.Vector3(.72, .3, -.62).normalize() }, uBordeC: { value: rgb('#ffffff') },
  uSomM: { value: new THREE.Matrix4() }, uSomT: { value: null }, uSomPx: { value: 1 / 1536 },
};
const VERT = extra => /*glsl*/`
#include <common>
#include <skinning_pars_vertex>
attribute vec4 aX; varying vec3 R, P, N; varying vec4 X; uniform float uGrosor;
void main(){
  #include <beginnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <begin_vertex>
  #include <skinning_vertex>
  R = position; X = aX; vec4 w = modelMatrix * vec4(transformed, 1.); P = w.xyz; N = normalize(mat3(modelMatrix) * objectNormal); vec4 v = viewMatrix * w; ${extra} gl_Position = projectionMatrix * v;
}`;
const FRAG = pinta => /*glsl*/`
uniform vec3 uSol, uBordeD, uBordeC; uniform mat4 uSomM; uniform highp sampler2D uSomT; uniform float uSomPx; uniform sampler2D uCara;
uniform vec3 uA, uAs, uB, uBs, uC; uniform vec4 uCab, uCar; uniform float uMent, uPerfil;
varying vec3 R, P, N; varying vec4 X;
#define PIVOTE .026
#define ORILLA .079
float li(float d, float w){ float a = fwidth(d) * .8 + 1e-5; return 1. - smoothstep(w - a, w + a, abs(d)); }
float pa(float d){ float a = fwidth(d) * .7 + 1e-5; return smoothstep(-a, a, d); }
float visible(vec3 P, vec3 N, float sesgo){
  vec4 q = uSomM * vec4(P + N * sesgo, 1.); vec3 s = q.xyz * .5 + .5; if (s.x < 0. || s.y < 0. || s.x > 1. || s.y > 1. || s.z > 1.) return 1.; float r = 0.;
  for (int i = 0; i < 4; i++) { vec2 o = vec2(float(i & 1) - .5, float(i >> 1) - .5) * 1.5 * uSomPx, uv = (s.xy + o) / uSomPx - .5, f = fract(uv), b = (floor(uv) + .5) * uSomPx;
    vec4 d = vec4(texture2D(uSomT, b).r, texture2D(uSomT, b + vec2(uSomPx, 0.)).r, texture2D(uSomT, b + vec2(0., uSomPx)).r, texture2D(uSomT, b + vec2(uSomPx)).r), v = step(vec4(s.z - .0012), d); r += mix(mix(v.x, v.y, f.x), mix(v.z, v.w, f.x), f.y); }
  return r * .25;
}
void main(){
  vec3 Q = (R - uCab.xyz) / uCab.w;   // lugar dentro de la cabeza, en medidas del niño: el mismo dibujo sirve para cualquier tamaño de cabeza
  vec3 n = normalize(N), V = normalize(cameraPosition - P), b = uA, s = uAs; float um = .04, tin = 0., sesgo = .007, orilla = 1.;
  ${pinta[0]}
  float vis = visible(P, n, sesgo), l = min(smoothstep(um - .022, um + .022, dot(n, uSol)), smoothstep(.35, .65, vis));
  vec3 c = mix(s, b, l);
  float fr = 1. - max(dot(n, V), 0.), bo = smoothstep(.6, .67, fr + dot(n, uBordeD) * .26 - .05) * smoothstep(-.05, .25, dot(n, uBordeD)); c = mix(c, min(b * 1.12 + .1, vec3(1.)), bo * .55 * orilla);
  ${pinta[1] || ''}
  c = mix(c, c * vec3(.42, .27, .40), clamp(tin, 0., 1.)); gl_FragColor = vec4(c, 1.);
}`;
// Como se pinta cada tipo de pieza: [antes de la luz, despues de la luz], colores que usa, tinta del contorno, grosor
const TIPOS = {
  piel: { c: ['piel', 'piel'], tinta: '#7c3a34', w: .00125, p: [''] },
  // manos: X = lugar dentro de la uña [a lo ancho, a lo largo] / 4, y qué tanto mira hacia afuera
  mano: { c: ['piel', 'una'], tinta: '#7c3a34', w: .00115, atras: '.0004', p: [`sesgo = .0035; orilla = .4; vec2 u = X.xy * 4.; u.y += .12 * u.x * u.x; float eu = pow(pow(abs(u.x), 2.6) + pow(abs(u.y), 2.6), .385) - 1.; float un = (1. - pa(eu)) * step(.12, X.z); b = mix(b, uB, un); s = mix(s, uBs, un); tin = li(eu, .07) * step(.12, X.z) * .42;`] },
  cabeza: { c: ['piel', 'piel'], tinta: '#7c3a34', w: .00135, p: [`float cara = smoothstep(.015, .055, Q.z) * smoothstep(uMent, uMent + .012, Q.y); um = mix(.04, -.34, cara); sesgo = mix(.007, .012, cara); orilla = 1. - cara * .8;
    vec3 q = vec3(abs(Q.x) - .115, Q.y - .975, Q.z + .012), o = vec3(q.x * .88 - q.z * .47, q.y - q.z * .12, q.z * .88 + q.x * .47); float eo = length(o.yz / vec2(.0225, .0135)) - 1.; if (abs(Q.x) > .1 && o.x > .0) { float en = 1. - pa(eo); b = mix(b, mix(uA, uAs, .6), en); tin = li(eo, .05) * smoothstep(-.012, -.002, o.y) * .7; }`,
    `if (Q.z > .012 && Q.y > uCar.y && Q.y < uCar.y + uCar.z) { float cx = mix(Q.x, atan(Q.x, Q.z + .04) * .152, uCar.w);   // uCar.w: cuanto abraza el dibujo a la cara (de perfil el ojo se angosta menos)
      float pl = Q.x * sign(uPerfil); if (pl > PIVOTE) { float a = abs(uPerfil), fin = PIVOTE + (ORILLA - PIVOTE) * (1. + a), h = abs(cx); cx = sign(cx) * (h < fin ? PIVOTE + (h - PIVOTE) / (1. + a) : ORILLA + (h - fin) * (1. + a * 5.)); }   // uPerfil: visto de lado, el ojo de este lado se estira hacia la sien; lo que va después de su orilla (la gota de sudor) se recoge, para que no se haga larga
      if (abs(cx) < uCar.z * .5) { vec4 t = texture2D(uCara, vec2((cx - uCar.x) / uCar.z, (Q.y - uCar.y) / uCar.z)); t *= smoothstep(.012, .03, Q.z); c = c * (1. - t.a) + t.rgb * mix(vec3(.93, .87, .92), vec3(1.), l); } }`] },
  sudadera: { c: ['sudadera', 'forro'], tinta: '#6e3410', w: .0017, p: [`float ax = abs(R.x); float re = pa(.5635 - R.y); tin = max(li(R.y - .5635, .0011), re * smoothstep(.55, .95, cos(atan(R.z, R.x) * 40.)) * .3);
    float fre = step(.02, R.z), y = R.y - .605, ab = max(abs(y) - .036, ax - .066 + max(0., y + .012) * .55); tin = max(tin, li(ab, .0011) * fre); tin = max(tin, li(ab + .0055, .0006) * step(abs(ax - .055 + max(0., y + .012) * .55), .02) * step(abs(y), .034) * fre * .55);
    tin = max(tin, li(ax - .07 - (.8 - R.y) * .4, .001) * .9 * smoothstep(.705, .735, R.y));`] },
  manga: { c: ['sudadera', 'forro'], tinta: '#6e3410', w: .0017, p: [`vec3 q = vec3(abs(R.x), R.y, R.z) - vec3(.09, .787, -.004); float a = dot(q, vec3(.70710678, -.70710678, 0.)); vec3 e = q - vec3(.70710678, -.70710678, 0.) * a;
    tin = max(li(abs(R.x) - .07 - (.8 - R.y) * .4, .001) * .9 * smoothstep(.705, .735, R.y), max(li(a - .2525, .0011), pa(a - .2525) * smoothstep(.55, .95, cos(atan(e.z, dot(e, vec3(-.7071, -.7071, 0.))) * 16.)) * .35));`] },
  capucha: { c: ['sudadera', 'forro'], tinta: '#6e3410', w: .0016, p: [`float h = length((vec3(R.x, R.y, R.z - R.x * R.x * 9.) - vec3(0., .925, -.11)) / vec3(.07, .06, .0125)); float den = 1. - pa(h - 1.12); b = mix(b, uB, den); s = mix(s, uBs, den); tin = li(h - 1.12, .03) * .9;`] },
  liso: { c: ['cordones', 'cordones'], tinta: '#7a5a58', w: .0009, p: [''] },
  short: { c: ['short', 'franja'], tinta: '#141a4c', w: .0016, p: [`float ax = abs(R.x); float f = (1. - pa(abs(R.z + .004) - .0075)) * step(.07, ax); b = mix(b, uB, f); s = mix(s, uBs, f); tin = max(li(R.y - .3345, .0008) * .75, li(abs(R.z + .004) - .0075, .0007) * step(.07, ax) * .6); tin = max(tin, li(R.x, .0008) * step(.0, R.z) * step(.43, R.y) * .7);`] },
  calcetin: { c: ['calcetines', 'calcetines'], tinta: '#6d5a78', w: .0012, p: [`float x = abs(R.x) - .0625; tin = max(li(R.y - .131, .0008) * .6, pa(R.y - .131) * smoothstep(.6, .95, cos(atan(R.z + .006, x) * 18.)) * .2);`] },
  tenis: { c: ['tenis', 'suela'], tinta: '#4c1022', w: .0016, p: [`float x = abs(R.x) - .063; float su = 1. - pa(R.y - .0262), pu = pa(R.z - .082 + (R.y - .026) * .55) * (1. - su); float bl = max(su, pu); b = mix(b, uB, bl); s = mix(s, uBs, bl);
    tin = max(li(R.y - .0262, .001), li(R.z - .082 + (R.y - .026) * .55, .0009) * step(.0262, R.y)); tin = max(tin, li(R.y - .009, .0006) * .5);
    float zz = R.z, en = step(.02, zz) * step(zz, .073) * step(.045, R.y); float an = .016, le = abs(x) - an; tin = max(tin, li(le, .0009) * en * .9);
    float fz = (zz - R.y) / .021 + .1, ag = en * (1. - pa(abs(x) - an - .002)) * (1. - pa(abs(fract(fz) - .5) - .22)); b = mix(b, uB, ag); s = mix(s, uBs, ag); tin *= 1. - ag;
    float ta = pa(-R.z - .036) * pa(R.y - .05) * (1. - pa(R.y - .078)); b = mix(b, uB, ta); s = mix(s, uBs, ta); tin = max(tin, li(max(max(-(-R.z - .036), .05 - R.y), R.y - .078), .0008) * step(R.z, -.03) * .8);`] },
  pelo: { c: ['pelo', 'pelo', 'brilloPelo'], tinta: '#0c0914', w: .0015, p: [`float v = X.x, u = X.y, r = X.z; b *= .9 + .22 * r; um = .0; orilla = 1.4;`,
    `float ban = Q.y - 1.098 - .010 * sin(r * 37.) + .008 * abs(u) + .02 * n.z; float br = pa(ban) * (1. - pa(ban - .0125)) * smoothstep(-.15, .15, dot(n, normalize(V + vec3(0., .5, 0.))) - .35); c = mix(c, uC, br * (.35 + .5 * l)); c *= 1. - smoothstep(.78, .97, abs(u)) * .3;`] },
};
// Piezas de ropa de uso general. No llevan medidas del cuerpo: el escultor guarda en cada punto la distancia a sus costuras (X, en unidades de .03).
//   X.x y X.y: costuras (linea donde vale 0).  X.z: segundo color donde es negativo, con linea en la orilla.
const TELA = `float d1 = X.x * .03, d2 = X.y * .03, d3 = X.z * .03; float m = 1. - pa(d3); b = mix(b, uB, m); s = mix(s, uBs, m); tin = max(max(li(d1, .0009), li(d2, .0009)) * .8, li(d3, .001) * .9);`;
Object.assign(TIPOS, {
  bata: { c: ['bata', 'bata'], tinta: '#4a5374', w: .0017, p: [TELA + ` um = -.04; orilla = .5;`] },
  filipina: { c: ['filipina', 'vivo'], tinta: '#6d2038', w: .0016, p: [TELA] },
  pantalon: { c: ['pantalon', 'pantalon'], tinta: '#6d2038', w: .0017, p: [TELA] },
  zapato: { c: ['zapatos', 'suela'], tinta: '#5a5470', w: .0016, p: [TELA] },
  liga: { c: ['liga', 'liga'], tinta: '#6d2038', w: .0012, p: [''] },
  broche: { c: ['broche', 'broche'], tinta: '#7a4a10', w: .0011, p: [''] },
  arete: { c: ['aretes', 'aretes'], tinta: '#7a4a10', w: .0008, p: [''] },
});
const TIPO = { zapatoL: 'zapato', zapatoR: 'zapato', cola: 'pelo', aretes: 'arete', mangaBataL: 'bata', mangaBataR: 'bata', cabeza: 'cabeza', manoL: 'mano', manoR: 'mano', piernaL: 'piel', piernaR: 'piel', mangaL: 'manga', mangaR: 'manga', cordones: 'liso', calcetinL: 'calcetin', calcetinR: 'calcetin', tenisL: 'tenis', tenisR: 'tenis' };
// si nadie dice de qué color son las uñas, salen de la piel, más claras y rosas
const hex = v => '#' + v.map(x => Math.round(Math.min(1, x) * 255).toString(16).padStart(2, '0')).join(''), unas = piel => piel.map((c, i) => hex(rgb(c).lerp(rgb(i ? '#f0a9a2' : '#ffe3da'), .55).toArray()));
export function materiales(pieza, col, uCara, { cab = [0, 0, 0, 1], cara = [-.125, .875, .25, 0], menton = .885 } = {}) {
  const t = TIPOS[TIPO[pieza] || pieza], [a, b, c] = t.c, dos = k => [].concat(col[k] || unas([].concat(col.piel)));
  const u = { ...LUZ, uCab: { value: new THREE.Vector4(...cab) }, uCar: { value: new THREE.Vector4(...cara) }, uMent: { value: menton }, uPerfil: { value: 0 }, uCara, uA: { value: rgb(dos(a)[0]) }, uAs: { value: rgb(dos(a)[1]) }, uB: { value: rgb(dos(b)[0]) }, uBs: { value: rgb(dos(b)[1]) }, uC: { value: rgb(dos(c || a)[0]) }, uGrosor: { value: 0 } };
  return {
    color: new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT(''), fragmentShader: FRAG(t.p) }),
    // contorno: la misma pieza volteada y un poco mas gorda; el grosor crece menos que el acercamiento
    tinta: new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { uGrosor: { value: t.w }, uT: { value: rgb(t.tinta) } }, vertexShader: VERT(`v.xyz += normalize(mat3(viewMatrix) * N) * uGrosor * aX.w * mix(1., -v.z * 2.1 / projectionMatrix[1][1], .6); v.z -= ${t.atras || ((TIPO[pieza] || pieza) === 'pelo' ? '.003' : '.0012')};`), fragmentShader: `uniform vec3 uT; void main(){ gl_FragColor = vec4(uT, 1.); }` }),
    pinta(cols) { const d = k => [].concat(cols[k] || unas([].concat(cols.piel))); u.uA.value.copy(rgb(d(a)[0])); u.uAs.value.copy(rgb(d(a)[1])); u.uB.value.copy(rgb(d(b)[0])); u.uBs.value.copy(rgb(d(b)[1])); u.uC.value.copy(rgb(d(c || a)[0])); },
  };
}

// material para objetos sin huesos (silla, camilla, estetoscopio): mismo dibujo que los personajes. col = [con luz, en sombra]
export function materialObjeto(col, tinta = '#3a2430', grosor = .0016) {
  const u = { ...LUZ, uCab: { value: new THREE.Vector4(0, 0, 0, 1) }, uCar: { value: new THREE.Vector4() }, uMent: { value: 0 }, uPerfil: { value: 0 }, uCara: { value: null }, uA: { value: rgb(col[0]) }, uAs: { value: rgb(col[1]) }, uB: { value: rgb(col[0]) }, uBs: { value: rgb(col[1]) }, uC: { value: rgb(col[0]) }, uGrosor: { value: 0 } };
  return {
    color: new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT(''), fragmentShader: FRAG(['']) }),
    tinta: new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { uGrosor: { value: grosor }, uT: { value: rgb(tinta) } }, vertexShader: VERT(`v.xyz += normalize(mat3(viewMatrix) * N) * uGrosor * aX.w * mix(1., -v.z * 2.1 / projectionMatrix[1][1], .6); v.z -= .0012;`), fragmentShader: `uniform vec3 uT; void main(){ gl_FragColor = vec4(uT, 1.); }` }),
  };
}
// junta geometria + material en un objeto con su contorno
export function objeto(geo, mat) {
  if (!geo.attributes.aX) { const n = geo.attributes.position.count, x = new Float32Array(n * 4); for (let i = 3; i < x.length; i += 4) x[i] = 1; geo.setAttribute('aX', new THREE.BufferAttribute(x, 4)); }
  const g = new THREE.Group(); g.add(new THREE.Mesh(geo, mat.color)); const t = new THREE.Mesh(geo, mat.tinta); t.layers.set(1); g.add(t); return g;
}
