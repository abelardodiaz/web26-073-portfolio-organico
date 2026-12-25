// El sonido del corazón viajando por la manguera, de la campana a los oídos. Lee la forma de la manguera del estetoscopio.
import * as THREE from 'three';
import { bola, col, junta } from '../motor/formas.js';
import { pieza } from '../motor/material.js';
export function crear(est, { cuantas = 3, lados = 8 } = {}) {
  const g = new THREE.Group(), B = Array.from({ length: cuantas }, () => pieza(col(bola(.0105, .0105, .0105, 14, 10), '#ffe45c', '#ffc23d'), { tinta: '#7a3a10', grosor: .0011, sinSombra: true })); g.add(...B); const P = est.grupo.children[0].children[0].geometry.attributes.position, n = P.count / lados - 1, a = new THREE.Vector3(), b = new THREE.Vector3(); let k = 0;
  const centro = (j, o) => { o.fromBufferAttribute(P, j * lados); b.fromBufferAttribute(P, j * lados + lados / 2); return o.add(b).multiplyScalar(.5); }, c = new THREE.Vector3(), d = new THREE.Vector3();
  return { grupo: g, ver: false, paso(dt, t) { k += ((this.ver ? 1 : 0) - k) * (1 - Math.exp(-dt * 6)); g.visible = k > .02; if (!g.visible) return; B.forEach((o, i) => { const s = (t * .55 + i / cuantas) % 1, x = (1 - s) * n, j = Math.min(n - 1, Math.floor(x)); centro(j, c); centro(j + 1, d); o.position.copy(c.lerp(d, x - j)).applyMatrix4(est.grupo.matrixWorld); o.scale.setScalar(k * Math.min(1, s * 9, (1 - s) * 9)); }); } };
}
