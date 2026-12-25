// Frente de la bolsa de la sudadera, abultado porque trae algo adentro. Tapa la mitad de abajo del juguete.
import { caja, col, junta, en } from '../motor/formas.js';
import { pieza } from '../motor/material.js';
export function crear({ w = .118, h = .062, color = ['#ffcb2e', '#ee9a2b'], curva = 5.5 } = {}) {
  const dobla = g => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) - p.getX(i) ** 2 * curva); g.computeVertexNormals(); return g; };
  return { grupo: pieza(junta([col(dobla(caja(w, h, .014, .0065, 6)), ...color), col(dobla(en(caja(w - .004, .010, .017, .004, 6), 0, h / 2 - .004, 0)), ...color)]), { tinta: '#6e3410', grosor: .0014 }) };
}
