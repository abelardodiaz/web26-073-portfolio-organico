// Osito de peluche con curita: ya pasó por su revisión.
import { bola, caja, col, en, junta, tubo } from '../motor/formas.js';
import { pieza } from '../motor/material.js';
export function crear() {
  const C = '#c98a55', O = '#f3d3a4', N = '#3a2230', g = [col(en(bola(.062, .07, .055), 0, .07, 0), C), col(en(bola(.04, .045, .02), 0, .068, .04), O), col(en(bola(.062, .056, .054), 0, .172, .006), C), col(en(bola(.027, .021, .02), 0, .158, .052), O), col(en(bola(.0095, .007, .006), 0, .168, .0715), N)];
  for (const s of [-1, 1]) g.push(col(en(bola(.022, .022, .013), s * .048, .218, 0), C), col(en(bola(.0125, .0125, .008), s * .048, .218, .009), O), col(en(bola(.0068, .0085, .005), s * .0235, .182, .0535), N), col(en(bola(.021, .045, .021), s * .068, .085, .018, -28, 0, s * 38), C), col(en(bola(.028, .024, .05), s * .042, .022, .05, 0, s * 18, 0), C), col(en(bola(.0165, .0155, .006), s * .056, .026, .0965, 0, s * 18, 0), O));
  g.push(col(en(tubo([[-.009, 0, 0], [0, -.005, .001], [.009, 0, 0]], .0016, 10, 6), 0, .1545, .0715), N, N, .2));
  g.push(col(en(caja(.045, .017, .005, .0024), .03, .207, .043, -42, 12, -28), '#ffb27a'), col(en(caja(.015, .0175, .006, .002), .03, .207, .0435, -42, 12, -28), '#ffe3c4', undefined, .2));
  g.push(col(en(bola(.018, .014, .008), -.017, .122, .046, 0, 0, 20), '#ef4f55'), col(en(bola(.018, .014, .008), .017, .122, .046, 0, 0, -20), '#ef4f55'), col(en(bola(.008, .008, .008), 0, .122, .05), '#c9303f'));
  return { grupo: pieza(junta(g), { tinta: '#4a2418', grosor: .0015 }) };
}
