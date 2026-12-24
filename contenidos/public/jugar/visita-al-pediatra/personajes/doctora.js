// La doctora de esta viñeta: su archivo y los puntos de su cuerpo que usa la historia.
import { crearDoctora } from '../doctora/doctora.js';
export const archivo = 'doctora/doctora.json', peso = 1.87e6;
export function crear(datos, tela, quieto) { const d = crearDoctora(datos, { lienzo: tela.c, textura: tela.t, quieto }); return { d, per: d.per, datos, puntos: { sobreCabeza: ['head', 0, 1.61, 0], boca: ['head', 0, 1.33, .1] } }; }
