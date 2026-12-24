// Cartel del corazón. Todo el dibujo está en pinta(): cámbialo y sirve para otro tema.
import * as THREE from 'three';
import { caja, col, en, junta } from '../motor/formas.js';
import { pieza, lamina } from '../motor/material.js';
export function trazaCorazon(c, x, y, k) { c.beginPath(); c.moveTo(x, y + 44 * k); c.bezierCurveTo(x - 62 * k, y + 4 * k, x - 50 * k, y - 42 * k, x - 24 * k, y - 42 * k); c.bezierCurveTo(x - 10 * k, y - 42 * k, x - 2 * k, y - 32 * k, x, y - 24 * k); c.bezierCurveTo(x + 2 * k, y - 32 * k, x + 10 * k, y - 42 * k, x + 24 * k, y - 42 * k); c.bezierCurveTo(x + 50 * k, y - 42 * k, x + 62 * k, y + 4 * k, x, y + 44 * k); c.closePath(); }
export function crear({ w = .3, h = .4 } = {}) {
  const g = new THREE.Group(), l = lamina(w, h, 420, (c, W, H) => {
    c.fillStyle = '#fff8e6'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffcf4a'; c.fillRect(0, H * .72, W, H); const x = W / 2, y = H * .43;
    c.strokeStyle = '#ffb9a6'; c.lineWidth = 7; for (const r of [100, 124]) for (const s of [0, Math.PI]) { c.beginPath(); c.arc(x, y, r, s - .55, s + .55); c.stroke(); }
    trazaCorazon(c, x, y, 1.65); c.fillStyle = '#f2505a'; c.fill(); c.lineWidth = 6; c.strokeStyle = '#7a1f38'; c.stroke(); c.fillStyle = '#ffffffb0'; c.beginPath(); c.ellipse(x - 40, y - 42, 15, 9, -.6, 0, 7); c.fill();
    c.fillStyle = '#4a1428'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x + s * 24, y - 6, 6.5, 9, 0, 0, 7); c.fill(); } c.lineWidth = 5; c.beginPath(); c.arc(x, y + 6, 13, .3, Math.PI - .3); c.stroke();
    c.fillStyle = '#5a2140'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 47px "Baloo 2", system-ui, sans-serif'; c.fillText('¡Pum, pum!', x, H * .865);
  }); l.position.z = .006; g.add(l); g.add(pieza(junta([col(caja(w + .024, h + .024, .01, .004), '#ffffff')]), { tinta: '#5a2b45', sinSombra: true })); g.userData.repinta = l.userData.pinta; return { grupo: g, repinta: l.userData.pinta };
}
