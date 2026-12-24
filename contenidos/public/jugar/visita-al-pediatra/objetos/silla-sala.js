// Silla de sala de espera: concha de plástico y patas de metal. ASIENTO es la altura donde se sientan; FRENTE, hasta dónde llega el asiento.
import { caja, tubo, bola, col, en, junta } from '../motor/formas.js';
import { pieza } from '../motor/material.js';
export const ASIENTO = .4, FRENTE = .19;
export function crear({ color = '#ff8c78', metal = '#6c7fc4', ancho = .37 } = {}) {
  const w = ancho / 2, g = [col(en(caja(ancho, .036, .38, .017), 0, ASIENTO - .018, 0), color), col(en(caja(ancho * .95, .33, .032, .015, 4), 0, ASIENTO + .235, -.2, -9), color)];
  g.push(col(en(caja(ancho * .5, .12, .036, .012), 0, ASIENTO + .03, -.176, -30), color));
  for (const s of [-1, 1]) { const x = s * (w - .05); g.push(col(tubo([[x + s * .02, .012, .17], [x, ASIENTO - .05, .12], [x, ASIENTO - .046, -.1], [x + s * .02, .012, -.2]], .011, 26, 8), metal), col(en(bola(.016, .012, .016, 12, 8), x + s * .02, .012, .17), '#4a4a78'), col(en(bola(.016, .012, .016, 12, 8), x + s * .02, .012, -.2), '#4a4a78')); }
  return { grupo: pieza(junta(g), { tinta: '#5a2b45' }), asiento: ASIENTO };
}
