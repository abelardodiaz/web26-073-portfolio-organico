// Banquito para dejar cosas mientras lo pesan. ALTO es donde se pone el juguete.
import { col, en, junta, cilindro, tubo } from '../motor/formas.js';
import { pieza } from '../motor/material.js';
export const ALTO = .3;
export function crear({ asiento = '#ff8c78', patas = '#fff6ea', aro = '#8fa0ea' } = {}) {
  const g = [col(en(cilindro(.135, .034, .012, 36), 0, ALTO - .034, 0), asiento), col(en(cilindro(.115, .02, .005, 32), 0, ALTO - .05, 0), patas)];
  for (const a of [.6, 2.17, 3.74, 5.31]) { const c = Math.cos(a), s = Math.sin(a); g.push(col(tubo([[c * .085, ALTO - .045, s * .085], [c * .125, .008, s * .125]], .0115, 6, 10), patas)); }
  g.push(col(tubo([...Array(9)].map((_, i) => { const a = .6 + i / 8 * Math.PI * 2; return [Math.cos(a) * .108, .11, Math.sin(a) * .108]; }), .0062, 48, 8, false), aro));
  return { grupo: pieza(junta(g), { tinta: '#5a2b45' }), alto: ALTO };
}
