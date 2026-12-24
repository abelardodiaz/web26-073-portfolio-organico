// Ventana con cielo y una rama. El sol entra por aquí.
import * as THREE from 'three';
import { caja, col, en, junta } from '../motor/formas.js';
import { pieza, lamina } from '../motor/material.js';
export function crear({ w = .5, h = .62 } = {}) {
  const g = new THREE.Group(), v = lamina(w, h, 384, (c, W, H) => {
    const s = c.createLinearGradient(0, 0, 0, H); s.addColorStop(0, '#3f9fe8'); s.addColorStop(1, '#c9f1ff'); c.fillStyle = s; c.fillRect(0, 0, W, H);
    const nube = (x, y, k) => { for (const [col, d] of [['#cfe3fb', 7], ['#ffffff', 0]]) { c.fillStyle = col; c.beginPath(); for (const [a, b, r] of [[-62, 4, 26], [-28, -16, 36], [16, -24, 42], [54, -4, 32], [82, 8, 20]]) { c.moveTo(x + a * k + r * k, y + b * k + d * k); c.arc(x + a * k, y + b * k + d * k, r * k, 0, 7); } c.rect(x - 70 * k, y + (d + 2) * k, 156 * k, 26 * k); c.fill(); } };
    nube(W * .34, H * .3, .95); nube(W * .86, H * .52, .7);
    for (const [y, a, b] of [[.8, '#8fd18a', 0], [.88, '#5fb56f', 1.7]]) { c.fillStyle = a; c.beginPath(); c.moveTo(0, H); for (let i = 0; i <= 40; i++) c.lineTo(W * i / 40, H * y + Math.sin(i * .28 + b * 3) * 16 + Math.sin(i * .9 + b) * 5); c.lineTo(W, H); c.fill(); }
  }); g.add(v);
  const M = '#fffaf2', f = [], a = .035; f.push(col(en(caja(w + a * 2, a, .045, .008), 0, h / 2 + a / 2, .01), M), col(en(caja(w + a * 3.4, a * 1.1, .09, .01), 0, -h / 2 - a / 2, .03), M)); for (const s of [-1, 1]) f.push(col(en(caja(a, h + a, .045, .008), s * (w / 2 + a / 2), 0, .01), M)); f.push(col(en(caja(.018, h, .025, .005), 0, 0, .008), M), col(en(caja(w, .018, .025, .005), 0, .02, .008), M));
  g.add(pieza(junta(f), { tinta: '#4a4a78', sinSombra: true })); return { grupo: g };
}
