// Corazón que late, con ondas. late(t, fuerza) lo mueve; se ve encima de la ropa.
import * as THREE from 'three';
import { col } from '../motor/formas.js';
import { pieza } from '../motor/material.js';
const forma = a => [16 * Math.sin(a) ** 3, 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a) + 2.5];
function malla() {
  const A = 72, B = 20, P = [], I = []; for (let j = 0; j <= B; j++) { const f = j / B * Math.PI, r = Math.sin(f) ** .8, z = Math.cos(f); for (let i = 0; i < A; i++) { const q = forma(i / A * Math.PI * 2); P.push(q[0] * r / 34, q[1] * r / 34, z * .2 * (1 - .15 * r)); } }
  for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) { const a = j * A + i, b = j * A + (i + 1) % A, c = a + A, d = b + A; I.push(a, b, c, b, d, c); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(I); g.computeVertexNormals(); const N = g.attributes.normal, v = new THREE.Vector3(), w = new THREE.Vector3(); for (let i = 0; i < N.count; i++) { w.set(P[i * 3] / .22, P[i * 3 + 1] / .2, P[i * 3 + 2] / .045).normalize(); v.fromBufferAttribute(N, i).lerp(w, .8).normalize(); N.setXYZ(i, v.x, v.y, v.z); } return g; // normales de bola, para que no se marque el doblez de en medio
}
export function crear({ tam = .1 } = {}) {
  const g = new THREE.Group(), c = pieza(col(malla(), '#f7475a', '#c62a55'), { tinta: '#6d1236', grosor: .0019, atras: .03, sinSombra: true, extra: 'float bri = 1. - pa(length((U - U) + (n.xy - vec2(-.42, .52)) * vec2(1., 1.5)) - .2); c = mix(mix(S, A, smoothstep(-.1, .0, dot(n, uSol))), vec3(1., .86, .86), bri * .9);' });
  const u = { uF: { value: 0 }, uO: { value: 1 }, uA: { value: 0 } }, halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: 'varying vec2 U; void main(){ U = uv - .5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 U; uniform float uF, uO, uA; void main(){ float r = length(U) * 2., a = 0., w = fwidth(r); vec3 c = vec3(1., .96, .9); a = .9 * (1. - smoothstep(.44 - w, .44 + w, r)); float bo = 1. - smoothstep(.016, .016 + w * 1.5, abs(r - .44)); c = mix(c, vec3(.43, .07, .21), bo); a = max(a, bo);
      for (int i = 0; i < 2; i++) { float q = uO - float(i) * .22, k = .46 + q * .52, o = (1. - smoothstep(.018 * (1. - q), .018 * (1. - q) + w * 1.5, abs(r - k))) * step(0., q) * smoothstep(1., .55, q); c = mix(c, vec3(1., .33, .4), o * step(.46, r)); a = max(a, o); } gl_FragColor = vec4(c, a * uA); }` }));
  halo.scale.setScalar(3.1); halo.position.z = -.28; halo.layers.set(1); halo.renderOrder = 5; g.add(halo, c); let ve = 0, fase = 0, golpe = 9; g.visible = false;
  return {
    grupo: g, ver: false, ritmo: 1.9, alLatir: null, extra: 0, toca() { this.extra = 1; golpe = 0; this.alLatir?.(); },
    anima(dt) {
      ve += ((this.ver ? 1 : 0) - ve) * (1 - Math.exp(-dt * 10)); g.visible = ve > .02; if (!g.visible) return false; const antes = fase; fase = (fase + dt * this.ritmo) % 1; if (fase < antes && this.ver) { golpe = 0; this.alLatir?.(); } golpe += dt; this.extra *= Math.exp(-dt * 5);
      const p = Math.exp(-golpe * 9) * Math.sin(Math.min(1, golpe * 14) * Math.PI * .5 + .3) + .55 * Math.exp(-Math.abs(golpe - .24) * 22), s = tam * ve * (1 + .17 * p + .12 * this.extra * p); c.scale.setScalar(1 + .2 * p + .15 * this.extra * p); g.scale.setScalar(tam * ve); u.uO.value = golpe / .75; u.uA.value = ve; return true;
    },
  };
}
