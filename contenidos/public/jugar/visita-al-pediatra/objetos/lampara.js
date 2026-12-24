// Lámpara de revisión con brazo.
import { torno, tubo, bola, cilindro, col, en, junta } from '../motor/formas.js';
import { pieza } from '../motor/material.js';
export function crear() {
  const g = [col(tubo([[0, .55, 0], [0, .3, 0], [.03, .18, .03], [.16, .09, .08]], .013, 30, 10), '#e8ecf7'), col(en(bola(.024), 0, .3, 0), '#6c7fc4')], q = [.19, .06, .1, 28, 0, 34];
  g.push(col(en(torno([[0, .034], [.045, .03], [.108, -.034], [.115, -.03], [.05, .045], [0, .05]], 32, .008), ...q), '#ff8c78'), col(en(bola(.05, .028, .05), .182, .043, .108), '#fff3b0', '#fff3b0', .2));
  return { grupo: pieza(junta(g), { tinta: '#4a3560', sinSombra: true }) };
}
