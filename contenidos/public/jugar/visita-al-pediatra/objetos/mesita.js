// Mesita redonda para juguetes. ALTO es donde se ponen las cosas.
import { cilindro, torno, col, en, junta } from '../motor/formas.js';
import { pieza } from '../motor/material.js';
export const ALTO = .27;
export function crear({ radio = .205, tapa = '#ffcf6e', patas = '#fff6ea' } = {}) {
  const g = [col(en(cilindro(radio, .03, .01, 40), 0, ALTO - .03, 0), tapa), col(en(cilindro(radio * .86, .022, .006, 36), 0, ALTO - .05, 0), '#f0a94a')];
  for (const a of [45, 135, 225, 315]) { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); g.push(col(en(torno([[0, 0], [.014, 0], [.022, .225], [0, .225]], 14, .004), c * radio * .68, 0, s * radio * .68, s * 5, 0, -c * 5), patas)); }
  return { grupo: pieza(junta(g), { tinta: '#5a2b45' }), alto: ALTO };
}
