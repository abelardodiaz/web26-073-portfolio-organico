// El niño de esta viñeta: su archivo, sus medidas para sentarse y los puntos de su cuerpo que usa la historia.
import { crearPersonaje } from '../motor/personaje.js';
export const archivo = 'personajes/nino.json', peso = 1.64e6;
export function crear(datos, tela) {
  return { per: crearPersonaje(datos, { textura: tela.t }), tela, datos, puntos: { pechoToca: ['chest', -.05, .668, .1], corazon: ['chest', .024, .715, .165], sobreCabeza: ['head', 0, 1.2, 0], boca: ['head', 0, .92, .12] } };
}
