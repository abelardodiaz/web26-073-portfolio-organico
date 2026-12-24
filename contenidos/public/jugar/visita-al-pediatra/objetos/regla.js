// Regla de pared para medir la estatura, con jirafa.
import { lamina } from '../motor/material.js';
export function crear({ w = .17, h = 1.3 } = {}) {
  const g = lamina(w, h, 200, (c, W, H) => {
    c.fillStyle = '#ffe07a'; c.beginPath(); c.roundRect(3, 3, W - 6, H - 6, 14); c.fill(); c.lineWidth = 5; c.strokeStyle = '#6b4a2a'; c.stroke();
    c.fillStyle = '#6b4a2a'; c.font = '800 25px "Baloo 2", system-ui, sans-serif'; c.textBaseline = 'middle'; for (let i = 1; i < H / 50; i++) { const y = H - i * 50, d = i % 2 === 0; c.fillRect(6, y - 2, d ? 42 : 24, 4); }
    // jirafa
    c.fillStyle = '#f6a93c'; c.strokeStyle = '#7a4420'; c.lineWidth = 5; c.beginPath(); c.moveTo(78, H - 8); c.lineTo(84, 210); c.quadraticCurveTo(84, 150, 110, 146); c.quadraticCurveTo(140, 142, 150, 168); c.quadraticCurveTo(156, 200, 122, 206); c.lineTo(132, H - 8); c.closePath(); c.fill(); c.stroke();
    for (const s of [0, 22]) { c.beginPath(); c.moveTo(96 + s, 148); c.lineTo(94 + s, 122); c.stroke(); c.fillStyle = '#7a4420'; c.beginPath(); c.arc(94 + s, 118, 7, 0, 7); c.fill(); } c.beginPath(); c.arc(112, 172, 5.5, 0, 7); c.fill(); c.beginPath(); c.arc(133, 184, 3, 0, 7); c.fill();
    c.fillStyle = '#d97b28'; for (let y = 250, i = 0; y < H - 40; y += 62, i++) { c.beginPath(); c.ellipse(i % 2 ? 94 : 114, y, 11, 15, .3, 0, 7); c.fill(); }
  }); return { grupo: g };
}
