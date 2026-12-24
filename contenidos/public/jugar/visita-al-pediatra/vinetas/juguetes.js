// Los juguetes de la mesita: su módulo, su tamaño, dónde van cómo se asoma por la bolsa de la sudadera (bolsillo) y lo que dice el niño cuando lo escoge. Agregar uno es agregar un renglón.
import * as Dinosaurio from '../objetos/dinosaurio.js'; import * as Carrito from '../objetos/carrito.js'; import * as Cuento from '../objetos/cuento.js';
export const JUGUETES = {
  dinosaurio: { modulo: Dinosaurio, mesa: [-.065, .055, 158], bolsillo: { lugar: [0, -.014, .095], giro: -1.0, tam: .68 }, dice: '¡Grrr! Este me cuida.' },
  carrito: { modulo: Carrito, mesa: [.095, .085, -20], bolsillo: { lugar: [0, .002, .090], giro: -.12, tam: .62 }, dice: '¡Rum, rum! Así espero mejor.' },
  cuento: { modulo: Cuento, mesa: [.04, -.10, 264], bolsillo: { lugar: [.03, -.026, .112], giro: -1.45, tam: .66 }, dice: 'Había una vez… ¡un dinosaurio!' },
};
