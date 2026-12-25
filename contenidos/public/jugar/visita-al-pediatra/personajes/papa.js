// El papá: su archivo y los puntos de su cuerpo que usa la historia. m = todo lo que sabe hacer (ver papa-3d/LEEME.md).
import { crearPapa } from '../papa/papa.js';
export const archivo = 'papa/papa.json';
export function crear(datos, tela, quieto) { const m = crearPapa(datos, { lienzo: tela.c, textura: tela.t, quieto }); return { m, per: m.per, datos, puntos: { sobreCabeza: ['head', 0, 1.74, 0], boca: ['head', 0, 1.45, .1] } }; }
export const peso = 1607007;   // para la barra de carga
