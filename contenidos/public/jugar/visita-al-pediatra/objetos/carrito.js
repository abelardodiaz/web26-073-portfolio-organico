// Carrito de juguete. Mira hacia +x.
import { caja, cilindro, bola, col, en, junta } from '../motor/formas.js';
import { pieza } from '../motor/material.js';
export function crear({ color = '#ef4f55' } = {}) {
  const g = [col(en(caja(.15, .042, .078, .014), 0, .042, 0), color), col(en(caja(.082, .042, .066, .016), -.008, .078, 0), color), col(en(caja(.084, .024, .0675, .006), -.008, .077, 0), '#bfe9ff', '#8fc4ea', .4), col(en(caja(.012, .044, .068, .003), -.008, .077, 0), color, undefined, .1), col(en(caja(.154, .01, .082, .004), 0, .029, 0), '#fff6ea')];
  for (const s of [-1, 1]) { for (const x of [-.043, .045]) g.push(col(en(cilindro(.021, .016, .004, 22), x, .021, s * .031, s * 90), '#3a3a5e'), col(en(cilindro(.01, .018, .002, 16), x, .021, s * .031, s * 90), '#ffcf4a')); g.push(col(en(bola(.005, .008, .008, 10, 8), .074, .045, s * .026), '#fff3b0')); }
  return { grupo: pieza(junta(g), { tinta: '#4a1428', grosor: .0013 }), alto: .1, medio: .04, agarre: .045 };
}
