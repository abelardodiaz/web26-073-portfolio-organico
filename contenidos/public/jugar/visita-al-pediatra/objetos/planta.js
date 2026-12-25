// Planta de hojas grandes en su maceta. Las hojas son una sola malla; "hojas" cambia cuántas.
import * as THREE from 'three';
import { torno, tubo, cilindro, col, en, junta } from '../motor/formas.js';
import { pieza } from '../motor/material.js';
function hoja(l, w) { // lámina ovalada con grosor, doblada hacia afuera
  const g = new THREE.SphereGeometry(1, 14, 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = (p.getY(i) + 1) / 2, k = Math.sin(Math.PI * Math.min(1, y * .97 + .02)) ** .8; p.setXYZ(i, p.getX(i) * w * (.55 + .45 * k), y * l, p.getZ(i) * .006 + Math.abs(p.getX(i)) * w * .28 - y * y * l * -.34); } g.computeVertexNormals(); return g;
}
export function crear({ hojas = 9, alto = .5, maceta = '#ff8c78' } = {}) {
  const g = [col(torno([[0, 0], [.085, 0], [.115, .17], [.125, .17], [.125, .2], [.105, .2], [.1, .185], [0, .185]], 30, .006), maceta), col(en(cilindro(.1, .006, .002), 0, .182, 0), '#6b4a3a')];
  for (let i = 0; i < hojas; i++) { const a = i * 137.5, k = i / hojas, l = alto * (.62 + .3 * ((i * .618) % 1)), inc = 14 + 46 * (1 - k); g.push(col(en(hoja(l, .062 - .012 * k), 0, .17, 0, inc, a, 0), i % 3 ? '#4fb477' : '#7ccf7a')); }
  return { grupo: pieza(junta(g), { tinta: '#1f4a3a', grosor: .0015 }) };
}
