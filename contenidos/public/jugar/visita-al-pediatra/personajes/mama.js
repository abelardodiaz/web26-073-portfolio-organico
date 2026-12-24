// La mamá como la pide una viñeta (igual que personajes/doctora.js): su archivo y los puntos de su cuerpo que usa la historia.
import { crearMama } from '../mama/mama.js';
export const archivo = 'mama/mama.json';
export function crear(datos, tela, quieto, ajustes) { const m = crearMama(datos, { lienzo: tela.c, textura: tela.t, quieto, ajustes }); return { m, per: m.per, datos, puntos: { sobreCabeza: ['head', 0, 1.61, 0], boca: ['head', 0, 1.33, .1] } }; }
export const peso = 1723795;   // para la barra de carga
