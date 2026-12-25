// Pintura de anime para objetos: dos tonos con corte duro, orilla de luz y contorno de tinta.
// Los colores van en los puntos de la malla, así un objeto con muchos colores se dibuja de una sola vez.
import * as THREE from 'three';
import { LUZ, SOMBRA, rgb } from './luz.js';
const VERT = (tinta, atras = 0) => /*glsl*/`
attribute vec3 aA, aS; attribute float aG; varying vec3 P, N, A, S; varying vec2 U; ${tinta ? 'uniform float uGrosor;' : ''}
void main(){ vec4 w = modelMatrix * vec4(position, 1.); P = w.xyz; N = normalize(mat3(modelMatrix) * normal); A = aA; S = aS; U = uv; vec4 v = viewMatrix * w;
  ${tinta ? 'v.xyz += normalize(mat3(viewMatrix) * N) * uGrosor * aG * mix(1., -v.z * 2.1 / projectionMatrix[1][1], .6); v.z -= ' + atras.toFixed(4) + ';' : ''} gl_Position = projectionMatrix * v; }`;
const FRAG = extra => /*glsl*/`${SOMBRA}
uniform vec3 uBordeD; uniform float uBrillo, uT; varying vec3 P, N, A, S; varying vec2 U;
void main(){ vec3 n = normalize(N), V = normalize(cameraPosition - P); float vis = visible(P, n, .007), l = min(smoothstep(.018, .062, dot(n, uSol)), smoothstep(.35, .65, vis)); vec3 c = mix(S, A, l);
  float fr = 1. - max(dot(n, V), 0.), bo = smoothstep(.62, .69, fr + dot(n, uBordeD) * .26 - .05) * smoothstep(-.05, .25, dot(n, uBordeD)); c = mix(c, min(A * 1.12 + .1, vec3(1.)), bo * .45);
  ${extra || ''}
  c = mix(c, min(c * 1.15 + .14, vec3(1.)), uBrillo); gl_FragColor = vec4(c, 1.); }`;
export function pintura({ tinta = '#3a2440', grosor = .0017, atras = .0012, extra } = {}) {
  const u = { ...LUZ, uBrillo: { value: 0 }, uT: { value: 0 } };
  return { u, color: new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT(false), fragmentShader: FRAG(extra) }), tinta: new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { uGrosor: { value: grosor }, uC: { value: rgb(tinta) } }, vertexShader: VERT(true, atras), fragmentShader: 'uniform vec3 uC; void main(){ gl_FragColor = vec4(uC, 1.); }' }) };
}
// pieza(geometria): la malla con su contorno. La capa 1 se ve pero no hace sombra.
export function pieza(geo, op = {}) {
  const m = pintura(op), g = new THREE.Group(), c = new THREE.Mesh(geo, m.color), t = new THREE.Mesh(geo, m.tinta); t.layers.set(1); g.add(c, t); g.userData.u = m.u; if (op.sinSombra) c.layers.set(1);
  c.frustumCulled = t.frustumCulled = op.dinamica ? false : true; return g;
}
// lamina: un dibujo hecho en un lienzo 2D pegado a una superficie plana (carteles, reglas, etiquetas)
export function lamina(w, h, px, dibuja) {
  const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / w); const pinta = () => { const g = c.getContext('2d'); g.setTransform(px / w / 1000, 0, 0, px / w / 1000, 0, 0); g.clearRect(0, 0, w * 1000, h * 1000); g.lineCap = g.lineJoin = 'round'; dibuja(g, w * 1000, h * 1000); t.needsUpdate = true; }, t = new THREE.CanvasTexture(c); t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ transparent: true, uniforms: { ...LUZ, uM: { value: t } }, vertexShader: 'varying vec2 U; varying vec3 P, N; void main(){ U = uv; vec4 w = modelMatrix * vec4(position, 1.); P = w.xyz; N = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `${SOMBRA} uniform sampler2D uM; varying vec2 U; varying vec3 P, N; void main(){ vec4 t = texture2D(uM, U); float v = smoothstep(.35, .65, visible(P, normalize(N), .007)); gl_FragColor = vec4(t.rgb * mix(vec3(.74, .72, .86), vec3(1.), v), t.a); }` })); m.layers.set(1); pinta(); m.userData.pinta = pinta; return m;
}
