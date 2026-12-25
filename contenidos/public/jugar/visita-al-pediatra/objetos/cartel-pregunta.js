// Cartel "¡Pregunta!": anima a los niños a preguntar.
import * as THREE from 'three';
import { caja, col, junta } from '../motor/formas.js';
import { pieza, lamina } from '../motor/material.js';
export function crear({ w = .27, h = .36 } = {}) {
  const g = new THREE.Group(), l = lamina(w, h, 420, (c, W, H) => {
    const k = W / 270; c.scale(k, k); c.fillStyle = '#eafbf3'; c.fillRect(0, 0, 270, 360); c.fillStyle = '#5cc48a'; c.fillRect(0, 262, 270, 98);
    c.lineWidth = 7; c.strokeStyle = '#1f4a3a'; c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(34, 34, 202, 150, 58); c.fill(); c.stroke(); c.beginPath(); c.moveTo(92, 180); c.lineTo(78, 232); c.lineTo(140, 182); c.fill(); c.beginPath(); c.moveTo(92, 184); c.lineTo(78, 232); c.lineTo(140, 185); c.stroke();
    c.fillStyle = '#1f4a3a'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(135 + s * 34, 96, 9, 13, 0, 0, 7); c.fill(); } c.lineWidth = 8; c.beginPath(); c.arc(135, 112, 24, .25, Math.PI - .25); c.stroke(); c.fillStyle = '#ffb9a6'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(135 + s * 62, 118, 13, 8, 0, 0, 7); c.fill(); }
    c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 50px "Baloo 2", system-ui, sans-serif'; c.fillText('¡Pregunta!', 135, 315);
  }); l.position.z = .006; g.add(l, pieza(junta([col(caja(w + .024, h + .024, .01, .004), '#ffffff')]), { tinta: '#1f4a3a', sinSombra: true })); return { grupo: g, repinta: l.userData.pinta };
}
