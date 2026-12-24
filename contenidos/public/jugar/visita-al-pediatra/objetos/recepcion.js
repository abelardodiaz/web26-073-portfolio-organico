// Mostrador de recepción con timbre, florero y pantalla. Se ve sobre todo con el celular acostado.
import { caja, cilindro, bola, torno, tubo, col, en, junta } from '../motor/formas.js';
import { pieza } from '../motor/material.js';
export const ALTO = .92;
export function crear({ largo = .8 } = {}) {
  const g = [col(en(caja(largo, .84, .36, .02), 0, .45, 0), '#fff6ea'), col(en(caja(largo - .06, .05, .32, .01), 0, .025, 0), '#8a86b5'), col(en(caja(largo + .06, .05, .44, .02), 0, .895, .01), '#ffcf6e'), col(en(caja(largo - .14, .5, .02, .01), 0, .5, .175), '#8fa0ea'), col(en(bola(.05, .046, .012), -.04, .52, .19, 0, 0, 24), '#ff8c78'), col(en(bola(.05, .046, .012), .04, .52, .19, 0, 0, -24), '#ff8c78'), col(en(caja(.062, .062, .02, .01), 0, .475, .186, 0, 0, 45), '#ff8c78', undefined, .3)];
  g.push(col(en(cilindro(.05, .012, .004), .24, ALTO, .08), '#4a4a78'), col(en(torno([[0, 0], [.042, 0], [.036, .026], [.012, .04], [0, .041]], 22, .004), .24, ALTO + .012, .08), '#ffcf4a'), col(en(bola(.008), .24, ALTO + .058, .08), '#e8ecf7'));
  g.push(col(en(caja(.3, .2, .022, .01), -.12, ALTO + .19, -.05), '#e8ecf7'), col(en(caja(.05, .1, .02, .006), -.12, ALTO + .05, -.06), '#aeb6e0'), col(en(caja(.14, .012, .09, .005), -.12, ALTO + .006, -.05), '#aeb6e0'));
  return { grupo: pieza(junta(g), { tinta: '#4a3560' }), alto: ALTO };
}
