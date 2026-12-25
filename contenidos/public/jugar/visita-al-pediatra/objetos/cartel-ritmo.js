// Cartel "Cada quien a su ritmo": tres plantitas de distinto tamaño, las tres contentas.
import { caja, col } from '../motor/formas.js';
import { pieza, lamina } from '../motor/material.js';
import * as THREE from 'three';
export function crear({ w = .3, h = .38 } = {}) {
  const g = new THREE.Group(); g.add(pieza(col(caja(w, h, .012, .006), '#fffaf0', '#cfc8e6'), { tinta: '#2f4a6a' }));
  const l = lamina(w - .016, h - .016, 640, (c, W, H) => {
    c.fillStyle = '#c9f0e4'; c.fillRect(0, 0, W, H * .76); c.fillStyle = '#ffcb2e'; c.fillRect(0, H * .76, W, H * .24);
    [[.2, .22, '#ff8fa3'], [.5, .5, '#ffd257'], [.8, .36, '#b79cf5']].forEach(([x, a, color]) => { const X = W * x, B = H * .68, T = B - H * a * .86; c.strokeStyle = '#4fae62'; c.lineWidth = 7; c.beginPath(); c.moveTo(X, B); c.lineTo(X, T); c.stroke(); c.fillStyle = '#6cc777'; for (let y = B - 26, i = 0; y > T + 30; y -= 26, i++) { c.beginPath(); c.ellipse(X + (i % 2 ? 11 : -11), y, 12, 6, i % 2 ? -.4 : .4, 0, 7); c.fill(); }
      c.fillStyle = color; for (let i = 0; i < 6; i++) { const n = i / 6 * 6.283; c.beginPath(); c.arc(X + Math.cos(n) * 14, T + Math.sin(n) * 14, 11, 0, 7); c.fill(); } c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(X, T, 13, 0, 7); c.fill(); c.fillStyle = '#3a2440'; for (const s of [-1, 1]) { c.beginPath(); c.arc(X + s * 4.6, T - 2, 1.9, 0, 7); c.fill(); } c.strokeStyle = '#3a2440'; c.lineWidth = 1.9; c.beginPath(); c.arc(X, T + 1, 5, .3, 2.84); c.stroke();
      c.fillStyle = '#e8785f'; c.beginPath(); c.moveTo(X - 21, B - 5); c.lineTo(X + 21, B - 5); c.lineTo(X + 15, B + 25); c.lineTo(X - 15, B + 25); c.closePath(); c.fill(); });
    c.fillStyle = '#3a2440'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 35px "Baloo 2", system-ui, sans-serif'; c.fillText('Cada quien', W / 2, H * .825); c.fillText('a su ritmo', W / 2, H * .92); });
  l.position.z = .0068; g.add(l); return { grupo: g, repinta() { l.userData.pinta(); } };
}
