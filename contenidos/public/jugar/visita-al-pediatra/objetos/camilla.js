// Camilla de revisión: mueble con cajones, colchón, papel y escalón. ALTO es donde se sienta el niño.
import { caja, col, en, junta, tubo, cilindro } from '../motor/formas.js';
import { pieza } from '../motor/material.js';
export const ALTO = .612, FRENTE = .06;
export function crear({ largo = 1.5, fondo = .56, colchon = '#ff8c78', mueble = '#fff6ea', cajon = '#ffe1b8', escalon = -.25 } = {}) {
  const z = FRENTE - fondo / 2, L = largo, g = [];
  g.push(col(en(caja(L - .1, .43, fondo - .1, .015), 0, .285, z), mueble), col(en(caja(L - .16, .08, fondo - .16, .01), 0, .045, z), '#8a86b5'));
  for (const [x, w] of [[-L * .32, .4], [L * .31, .42]]) for (const [y, h] of [[.4, .13], [.21, .2]]) { g.push(col(en(caja(w, h, .02, .008), x, y, FRENTE - .05), cajon)); g.push(col(en(tubo([[-.05, 0, 0], [-.045, -.004, .016], [.045, -.004, .016], [.05, 0, 0]], .0055, 16, 8), x, y + h * .22, FRENTE - .038), '#6c7fc4')); }
  g.push(col(en(caja(L, .1, fondo, .034, 5), 0, .55, z), colchon));
  g.push(col(en(caja(L + .006, .014, fondo * .66, .006), 0, .602, z + .035), '#fffdf8', '#cfd0ea', .7));
  g.push(col(en(caja(.013, .16, fondo * .66, .006), L / 2 + .003, .53, z + .035), '#fffdf8', '#cfd0ea', .7));
  g.push(col(en(caja(.36, .035, .2, .012), escalon, .14, FRENTE + .035), '#8fa0ea'), col(en(caja(.32, .012, .17, .004), escalon, .162, FRENTE + .04), '#6c7fc4'));
  for (const x of [escalon - .14, escalon + .14]) g.push(col(en(caja(.025, .13, .16, .008), x, .065, FRENTE + .03), '#aeb6e0'));
  const p = pieza(junta(g), { tinta: '#5a2b45' }); return { grupo: p, alto: ALTO };
}
