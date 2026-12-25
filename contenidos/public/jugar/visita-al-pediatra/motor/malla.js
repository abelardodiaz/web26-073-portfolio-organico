// Lee las piezas de un objeto que se modeló aparte (ver taller/de-3dbuilds.mjs) y las deja igual que las de formas.js:
//   const p = abre(MALLA);  col(p.mango, '#8f7be8')  ->  se pinta y se junta como cualquier otra forma
import * as THREE from 'three';
export function abre({ datos, piezas }) {
  const b = Uint8Array.from(atob(datos), c => c.charCodeAt(0)).buffer, r = {};
  for (const [n, { de, puntos, indices, min, mide }] of Object.entries(piezas)) {
    const q = new Uint16Array(b, de, puntos * 3), I = new Uint16Array(b, de + puntos * 6, indices), k = new Int8Array(b, de + puntos * 6 + indices * 2, puntos * 3), P = new Float32Array(puntos * 3), N = new Float32Array(puntos * 3);
    for (let i = 0; i < P.length; i++) { P[i] = min[i % 3] + q[i] / 65535 * mide[i % 3]; N[i] = k[i] / 127; }
    const g = r[n] = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setIndex(new THREE.BufferAttribute(I.slice(), 1));
  }
  return r;
}
