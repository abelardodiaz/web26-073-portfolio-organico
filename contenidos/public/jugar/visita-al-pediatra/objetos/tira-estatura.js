// Tira de estaturas para la pared: una enredadera que crece, con sus centímetros. Se le pegan estrellas y se ve cuánto creció alguien, comparado solo con él mismo.
//   const t = crear({ antes: 1.10 });   t.marca(1.16) enseña dónde va la estrella de hoy;  t.pega() la pega;  t.compara() dibuja la flecha de una a otra;  t.limpia();  t.paso(dt)
// El grupo va con y = altura desde donde se cuentan los centímetros (las huellas de la báscula).
import * as THREE from 'three';
import { col } from '../motor/formas.js';
import { pieza, lamina } from '../motor/material.js';
const estrella = r => { const s = new THREE.Shape(), n = 10; for (let i = 0; i <= n; i++) { const a = Math.PI / 2 + i / n * Math.PI * 2, k = i % 2 ? r * .56 : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * k, Math.sin(a) * k); } return new THREE.ExtrudeGeometry(s, { depth: .004, bevelEnabled: true, bevelThickness: .004, bevelSize: .005, bevelSegments: 3, curveSegments: 4 }); };
const carita = (c, W, H) => { c.fillStyle = '#3a2440'; for (const x of [-1, 1]) { c.beginPath(); c.ellipse(W / 2 + x * 8.5, H / 2 - 1, 2.6, 3.8, 0, 0, 7); c.fill(); } c.strokeStyle = '#3a2440'; c.lineWidth = 2.2; c.beginPath(); c.arc(W / 2, H / 2 + 3, 5, .3, Math.PI - .3); c.stroke(); };
export function crear({ antes = 1.10, de = .74, a = 1.27, ancho = .21 } = {}) {
  const g = new THREE.Group(), y = e => e - (de + a) / 2, R = .031;
  const tira = lamina(ancho, a - de, 420, (c, W, H) => {
    c.fillStyle = '#3f8f86'; c.beginPath(); c.roundRect(1, 1, W - 2, H - 2, 16); c.fill(); c.fillStyle = '#fffaf0'; c.beginPath(); c.roundRect(6, 6, W - 12, H - 12, 12); c.fill();
    c.strokeStyle = c.fillStyle = '#8a7a9e'; for (let q = Math.ceil(de * 100) + 2; q < a * 100 - 1; q++) { const p = H - (q - de * 100) * 10, d = q % 10 === 0; c.fillRect(6, p - (d ? 1.1 : .7), d ? 26 : q % 5 === 0 ? 17 : 10, d ? 2.2 : 1.4); if (d) { c.font = '800 21px "Baloo 2", system-ui, sans-serif'; c.textBaseline = 'middle'; c.fillText(q, 35, p + 1.5); } }
    // la enredadera
    const x = W - 34; c.strokeStyle = '#4fae62'; c.lineWidth = 7; c.beginPath(); c.moveTo(x, H - 8); for (let p = H - 8; p >= 40; p -= 6) c.lineTo(x + Math.sin(p * .045) * 8, p); c.stroke();
    for (let p = H - 34, i = 0; p > 40; p -= 44, i++) { const s = i % 2 ? 1 : -1, q = x + Math.sin(p * .045) * 8; c.fillStyle = i % 3 ? '#6cc777' : '#58b867'; c.save(); c.translate(q, p); c.rotate(s * -.55); c.beginPath(); c.ellipse(s * 13, 0, 13, 7.5, 0, 0, 7); c.fill(); c.strokeStyle = '#3a8f4d'; c.lineWidth = 1.6; c.stroke(); c.restore(); }
    c.fillStyle = '#ff8fa3'; for (let i = 0; i < 5; i++) { const n = i / 5 * 6.283; c.beginPath(); c.arc(x + Math.sin(1.8) * 8 + Math.cos(n) * 9, 30 + Math.sin(n) * 9, 7.5, 0, 7); c.fill(); } c.fillStyle = '#ffd257'; c.beginPath(); c.arc(x + Math.sin(1.8) * 8, 30, 6.5, 0, 7); c.fill();
  }); tira.position.y = (de + a) / 2; g.add(tira);
  const hace = (color, x) => { const s = new THREE.Group(), c = lamina(.05, .05, 160, carita); s.add(pieza(col(estrella(R), color), { tinta: '#6b3a1e', grosor: .002 })); c.position.z = .0135; s.add(c); s.position.set(x, 0, .003); g.add(s); return s; };
  const vieja = hace('#c0a9f5', -.006), nueva = hace('#ffcb2e', .066); vieja.position.y = antes; vieja.scale.setScalar(.9);
  // el hueco donde va la de hoy, y la rayita que viene del medidor
  const hueco = lamina(.09, .09, 220, (c, W, H) => { c.translate(W / 2, H / 2); c.fillStyle = 'rgba(255,255,255,.9)'; c.strokeStyle = '#f0655f'; c.lineWidth = 3.4; c.setLineDash([7, 6]); c.beginPath(); for (let i = 0; i < 10; i++) { const n = -Math.PI / 2 + i / 10 * Math.PI * 2, k = i % 2 ? 19 : 34; c.lineTo(Math.cos(n) * k, Math.sin(n) * k); } c.closePath(); c.fill(); c.stroke(); }); hueco.position.set(.066, 0, .002); g.add(hueco);
  const raya = lamina(.24, .012, 480, (c, W, H) => { c.strokeStyle = '#f0655f'; c.lineWidth = 5; c.setLineDash([12, 10]); c.beginPath(); c.moveTo(4, H / 2); c.lineTo(W, H / 2); c.stroke(); }); raya.position.z = .0015; g.add(raya);
  // flecha: del renglón de antes al de hoy
  const flecha = new THREE.Group(), palo = lamina(.05, .1, 200, (c, W, H) => { c.fillStyle = '#f0655f'; c.fillRect(W / 2 - 4.5, 16, 9, H - 16); c.beginPath(); c.moveTo(W / 2, 0); c.lineTo(W / 2 + 14, 24); c.lineTo(W / 2 - 14, 24); c.closePath(); c.fill(); }); palo.position.y = .05; flecha.add(palo); flecha.position.set(.032, 0, .004); g.add(flecha);
  let hoy = 1.16, E = { hueco: 0, nueva: 0, raya: 0, flecha: 0 }, M = { ...E }, vel = 0, late = 0, t = 0; const pinta = () => {
    hueco.visible = E.hueco > .02; hueco.scale.setScalar(Math.max(.001, E.hueco)); nueva.visible = E.nueva > .02; nueva.scale.setScalar(Math.max(.001, E.nueva)); nueva.rotation.z = (1 - E.nueva) * 1.6 + Math.sin(t * 9) * .16 * late; raya.visible = E.raya > .02; raya.scale.x = Math.max(.001, E.raya); raya.position.x = .225 - .12 * E.raya; flecha.visible = E.flecha > .02;
    const b = antes - .002, h = Math.max(.012, hoy + .004 - b); flecha.position.y = b; flecha.scale.set(1, Math.max(.001, h / .1 * E.flecha), 1); vieja.rotation.z = Math.sin(t * 9 + 1) * .12 * late; };
  const o = { grupo: g, vieja, nueva, hueco, get hoy() { return hoy; },
    marca(e) { hoy = e; for (const x of [hueco, nueva, raya]) x.position.y = e; M.hueco = 1; M.raya = 1; }, pega() { M.hueco = 0; M.nueva = 1; vel = 9; late = 1; }, compara() { M.flecha = 1; M.raya = 0; late = 1; }, brinca() { late = 1; },
    limpia() { for (const k in E) E[k] = M[k] = 0; late = 0; pinta(); },
    paso(dt) { t += dt; late *= Math.exp(-dt * 1.6); for (const k of ['hueco', 'raya', 'flecha']) E[k] += (M[k] - E[k]) * (1 - Math.exp(-dt * 6)); vel += ((M.nueva - E.nueva) * 170 - vel * 15) * dt; E.nueva = Math.max(0, E.nueva + vel * dt); if (!M.nueva) E.nueva = vel = 0; pinta(); },
    repinta() { tira.userData.pinta(); } }; o.limpia(); return o;
}
