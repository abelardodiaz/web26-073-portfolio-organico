// Repisa con frascos: algodón, curitas y abatelenguas.
import { caja, cilindro, bola, col, en, junta } from '../motor/formas.js';
import { pieza } from '../motor/material.js';
export function crear({ w = .62 } = {}) {
  const g = [col(en(caja(w, .028, .15, .008), 0, 0, .075), '#fff6ea')]; for (const s of [-1, 1]) g.push(col(en(caja(.02, .07, .1, .006), s * w * .38, -.045, .05), '#ffcf6e'));
  const frasco = (x, r, h, c, tapa) => g.push(col(en(cilindro(r, h, .01), x, .014, .075), c), col(en(cilindro(r * .92, .024, .006), x, .014 + h, .075), tapa), col(en(bola(.012), x, .046 + h, .075), tapa));
  frasco(-.2, .05, .115, '#eaf7ff', '#ff8c78'); for (const [x, y] of [[-.225, .05], [-.18, .055], [-.2, .092]]) g.push(col(en(bola(.026, .022, .014), x, y, .118), '#ffffff', '#d3def2', .4));
  frasco(-.055, .042, .09, '#8fe0cf', '#fff6ea'); g.push(col(en(caja(.05, .018, .004, .002), -.055, .06, .118, 0, 0, 30), '#ffb27a', undefined, .5));
  g.push(col(en(cilindro(.036, .1, .006, 28, .04), .085, .014, .075), '#6c7fc4')); for (let i = -2; i <= 2; i++) g.push(col(en(caja(.013, .15, .004, .002), .085 + i * .011, .125, .07 + (i % 2) * .012, 4 * i, 0, -i * 5), '#f3d3a4', undefined, .7));
  g.push(col(en(caja(.12, .075, .08, .008), .225, .052, .075), '#ffffff'), col(en(caja(.05, .017, .004, .002), .225, .053, .1165), '#ef4f55', undefined, .1), col(en(caja(.017, .05, .004, .002), .225, .053, .117), '#ef4f55', undefined, .1));
  return { grupo: pieza(junta(g), { tinta: '#4a3560', sinSombra: true }) };
}
