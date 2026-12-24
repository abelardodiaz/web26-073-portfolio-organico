// Paredes, cenefa, sol de la ventana en la pared y piso. No hace sombra, solo la recibe.
import * as THREE from 'three';
import { LUZ, SOMBRA, rgb } from '../motor/luz.js';
export function crear({ fondo = -.62, zoclo = .92, colores = {} } = {}) {
  const c = { alto: '#a6e4e4', altoS: '#7fc3d2', bajo: '#57bcc4', bajoS: '#3f97ad', cenefa: '#fffaf0', piso: '#f7e6cc', pisoB: '#f0d6b6', pisoS: '#c3a0a8', ...colores }, g = new THREE.Group(), U = Object.fromEntries(Object.entries(c).map(([k, v]) => ['c_' + k, { value: rgb(v) }]));
  const V = 'varying vec3 P, N; void main(){ vec4 w = modelMatrix * vec4(position, 1.); P = w.xyz; N = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }', D = Object.keys(U).map(k => `uniform vec3 ${k};`).join('');
  const pared = new THREE.Mesh(new THREE.PlaneGeometry(9, 4), new THREE.ShaderMaterial({ uniforms: { ...LUZ, ...U, uZ: { value: zoclo } }, vertexShader: V, fragmentShader: `${SOMBRA}${D} uniform float uZ; varying vec3 P, N;
    void main(){ float y = P.y, v = smoothstep(.35, .65, visible(P, vec3(0., 0., 1.), .007)), ar = pa(y - uZ - .035); vec3 a = mix(c_bajo, c_alto, ar), s = mix(c_bajoS, c_altoS, ar);
      a *= mix(.93, 1.03, smoothstep(.6, 2.1, y + P.x * .25)); float ta = li(fract(P.x / .22) - .5, .006) * (1. - ar) * step(.12, y); a = mix(a, s, ta * .55);
      vec2 q = vec2(P.x + .62 + (P.y - 1.4) * .32, P.y - 1.42); float sol = pa(.20 - abs(q.x)) * pa(.26 - abs(q.y)) * (1. - li(q.x, .012)) * (1. - li(q.y, .012)); a = mix(a, vec3(1., .985, .86), sol * .42);
      vec3 col = mix(s, a, v); float ce = pa(.035 - abs(y - uZ)); col = mix(col, mix(c_cenefa * vec3(.8, .8, .9), c_cenefa, v), ce); col = mix(col, vec3(.16, .32, .42), li(abs(y - uZ) - .035, .0014) * .8);
      float zo = 1. - pa(y - .09); col = mix(col, mix(vec3(.74, .78, .88), vec3(1., .98, .94), v), zo); col = mix(col, vec3(.16, .32, .42), li(y - .09, .0014) * .8); gl_FragColor = vec4(col, 1.); }` }));
  pared.position.set(0, 2, fondo);
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(9, 4).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: { ...LUZ, ...U }, vertexShader: V, fragmentShader: `${SOMBRA}${D} varying vec3 P, N;
    void main(){ vec2 q = P.xz / .3 + vec2(.2, .1), k = floor(q), f = abs(fract(q) - .5); float v = smoothstep(.3, .7, visible(P, vec3(0., 1., 0.), .004)); vec3 a = mix(c_piso, c_pisoB, mod(k.x + k.y, 2.)); a = mix(a, c_pisoB * .9, (1. - pa(.492 - max(f.x, f.y))) * .7);
      a *= mix(.8, 1., smoothstep(${fondo.toFixed(2)}, ${(fondo + .22).toFixed(2)}, P.z)); gl_FragColor = vec4(mix(c_pisoS * mix(vec3(1.), a / c_piso, .6), a, v), 1.); }` }));
  piso.position.set(0, 0, fondo + 2); for (const m of [pared, piso]) { m.layers.set(1); g.add(m); } return { grupo: g };
}
