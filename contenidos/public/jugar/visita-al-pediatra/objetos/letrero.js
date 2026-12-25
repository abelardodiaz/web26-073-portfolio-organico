// Letrero de turnos: pon(n) cambia el número. prende va de 0 a 1 y lo ilumina.
import * as THREE from 'three';
import { caja, tubo, col, en, junta } from '../motor/formas.js';
import { pieza, lamina } from '../motor/material.js';
export function crear({ w = .34, h = .23, numero = 7, texto = 'TURNO' } = {}) {
  const g = new THREE.Group(); let n = numero, luz = 0; const l = lamina(w, h, 420, (c, W, H) => {
    c.fillStyle = '#2b2f5e'; c.fillRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#c9d0ff'; c.font = '800 44px "Baloo 2", system-ui, sans-serif'; c.fillText(texto, W / 2, H * .19);
    c.fillStyle = luz > .5 ? '#ffe45c' : '#ff9d7a'; c.font = '800 176px "Baloo 2", system-ui, sans-serif'; c.fillText(String(n), W / 2, H * .69);
  }); l.position.z = .0165; const caj = pieza(junta([col(caja(w + .036, h + .036, .03, .012), '#fff6ea'), col(en(tubo([[-w * .3, h / 2, 0], [-w * .3, h / 2 + .06, -.005]], .005, 4, 6), 0, 0, 0), '#6c7fc4'), col(en(tubo([[w * .3, h / 2, 0], [w * .3, h / 2 + .06, -.005]], .005, 4, 6), 0, 0, 0), '#6c7fc4')]), { tinta: '#3a2b55', sinSombra: true }); g.add(caj, l);
  return { grupo: g, repinta: l.userData.pinta, pon(x, prendido = false) { n = x; luz = prendido ? 1 : 0; l.userData.pinta(); }, get numero() { return n; } };
}
