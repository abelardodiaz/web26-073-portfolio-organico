// Dinosaurio de juguete. Mira hacia +x. agarre: dónde lo toman las dos manos [x, y, z].
import { bola, tubo, torno, col, en, junta } from '../motor/formas.js';
import { pieza } from '../motor/material.js';
export function crear() {
  const V = '#5cc48a', P = '#d9f2b4', E = '#ff9a5c', N = '#1f2b3a', g = [col(en(bola(.052, .046, .038), 0, .062, 0, 0, 0, 12), V), col(en(bola(.034, .033, .03), .012, .052, 0, 0, 0, 12), P)];
  g.push(col(tubo([[.03, .075, 0], [.05, .108, 0], [.06, .138, 0]], .02, 12, 12), V), col(en(bola(.04, .03, .031), .073, .155, 0, 0, 0, -6), V), col(en(bola(.026, .016, .025), .093, .145, 0), P));
  g.push(col(en(torno([[0, 0], [.03, 0], [.018, .05], [.004, .098], [0, .1]], 14, .004), -.035, .06, 0, 0, 0, 104), V));
  for (const [x, y, s, r] of [[-.075, .062, .011, 62], [-.047, .094, .014, 38], [-.012, .11, .016, 10], [.022, .112, .014, -4], [.034, .15, .013, 42], [.052, .184, .012, 14]]) g.push(col(en(torno([[0, 0], [s, 0], [0, s * 1.7]], 4, .0008), x, y, 0, 0, 0, r, [1, 1, .55]), E));
  for (const z of [-1, 1]) { g.push(col(en(bola(.0065, .0085, .004, 12, 8), .083, .165, z * .0285), N), col(en(bola(.0024, .003, .002, 8, 6), .0855, .168, z * .0318), '#ffffff', '#ffffff', 0), col(en(bola(.0075, .005, .003, 10, 6), .094, .152, z * .0262), '#ff9d9d', undefined, 0)); for (const x of [-.024, .03]) g.push(col(en(torno([[0, 0], [.0175, 0], [.015, .042], [0, .046]], 14, .004), x, 0, z * .023), V), col(en(bola(.013, .004, .013, 12, 6), x + .004, .003, z * .023), P)); }
  return { grupo: pieza(junta(g), { tinta: '#1b3f3a', grosor: .0013 }), alto: .19, medio: .034, agarre: .05 };
}
