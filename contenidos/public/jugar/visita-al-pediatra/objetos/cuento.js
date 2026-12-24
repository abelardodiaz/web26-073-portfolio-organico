// Cuento de pasta dura. abre: 0 cerrado, 1 abierto. De pie en la mesa se ve la portada; pinta() cambia el dibujo.
import * as THREE from 'three';
import { caja, col, en, junta } from '../motor/formas.js';
import { pieza, lamina } from '../motor/material.js';
export function crear({ w = .12, h = .155 } = {}) {
  const g = new THREE.Group(), lado = s => { const q = new THREE.Group(), o = [col(en(caja(w, h, .006, .0025), s * w / 2, h / 2, 0), '#6c7fc4'), col(en(caja(w - .008, h - .01, .009, .002), s * (w / 2 - .002), h / 2, .0065), '#fffaf0')]; q.add(pieza(junta(o), { tinta: '#2a2a5a', grosor: .0012 })); g.add(q); return q; }, D = lado(1), I = lado(-1);
  const portada = lamina(w - .012, h - .012, 220, (c, W, H) => { c.fillStyle = '#3f58b8'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffe27a'; c.beginPath(); c.arc(W * .68, H * .3, 17, 0, 7); c.fill(); c.fillStyle = '#3f58b8'; c.beginPath(); c.arc(W * .74, H * .26, 15, 0, 7); c.fill(); c.fillStyle = '#ffffff'; for (const [x, y] of [[.2, .18], [.38, .4], [.86, .5], [.16, .52]]) { c.beginPath(); c.arc(W * x, H * y, 2.6, 0, 7); c.fill(); } c.fillStyle = '#5cc48a'; c.beginPath(); c.moveTo(0, H); c.quadraticCurveTo(W * .3, H * .55, W * .62, H * .78); c.quadraticCurveTo(W * .85, H * .62, W, H * .8); c.lineTo(W, H); c.fill(); });
  portada.position.set(-w / 2, h / 2, -.0036); portada.rotation.y = Math.PI; I.add(portada);
  const hoja = (q, s, f) => { const l = lamina(w - .016, h - .018, 200, f); l.position.set(s * (w / 2 - .002), h / 2, .0116); q.add(l); };
  hoja(I, -1, (c, W, H) => { c.fillStyle = '#c9f1ff'; c.fillRect(0, 0, W, H); c.fillStyle = '#5cc48a'; c.beginPath(); c.ellipse(W / 2, H * .62, 26, 18, 0, 0, 7); c.fill(); c.beginPath(); c.arc(W * .72, H * .42, 13, 0, 7); c.fill(); c.fillStyle = '#ff9a5c'; for (const x of [.36, .48, .6]) { c.beginPath(); c.moveTo(W * x - 5, H * .5); c.lineTo(W * x, H * .4); c.lineTo(W * x + 5, H * .5); c.fill(); } });
  hoja(D, 1, (c, W, H) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, W, H); c.strokeStyle = '#a9a3c4'; c.lineWidth = 4; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(12, 20 + i * 16); c.lineTo(W - (i === 5 ? 40 : 12), 20 + i * 16); c.stroke(); } });
  // abre(k): las tapas giran en el lomo
  const o = { grupo: g, alto: h, medio: w * .9, agarre: .05, esCuento: true, abre(k) { const a = (1 - k) * 88 * Math.PI / 180 + k * .2; D.rotation.y = -a; I.rotation.y = a; } }; o.abre(0); return o;
}
