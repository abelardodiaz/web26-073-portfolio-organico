// AJUSTES DE LA DOCTORA: aqui se cambia todo lo que no es forma. Cada color es [con luz, en sombra].
// Para hacer a otro doctor: copiar DOCTORA y cambiar colores y estilo de cara; si cambia el cuerpo o el peinado, sus medidas estan en taller/.
export const DE_PIE = {
  cadera: { inclina: 0, gira: 0, ladea: 0, x: 0, y: 0, z: 0 }, columna: { inclina: 1 }, pecho: { inclina: 0 }, cuello: { inclina: 2 }, cabeza: { inclina: 0, gira: 0, ladea: 0 },
  brazoL: { abre: 11, adelante: 4, giro: 14, codo: 14, dedos: .2, hombro: 0 }, brazoR: { abre: 11, adelante: 4, giro: 14, codo: 14, dedos: .2, hombro: 0 },
  piernaL: { abre: 1.5, giro: 8 }, piernaR: { abre: 1.5, giro: 8 },
};
export const DOCTORA = {
  nombre: 'Doctora 1',
  colores: {
    piel: ['#f3bf98', '#d6906f'], rubor: '#ec6d5e',
    pelo: ['#6e3d2c', '#43211f'], brilloPelo: '#d08d5e', liga: ['#ff8a80', '#d2596a'], aretes: ['#ffcb2e', '#d9912b'],
    ojos: ['#1d3a34', '#3f7f5c', '#a9d27a'], cejas: '#4a2620',
    bata: ['#fffefb', '#c9d0ea'], filipina: ['#ff8f86', '#d55f72'], vivo: ['#fff1e6', '#e3b3b4'], pantalon: ['#ff8f86', '#d55f72'],
    zapatos: ['#fffaf2', '#d3cbe0'], suela: ['#ffcb2e', '#d9912b'], broche: ['#ffcb2e', '#ee9a2b'],
  },
  estilo: {
    ojo: { x: 51, y: 1, ancho: 1.6, alto: 1.4, grosor: 1.05, pestanas: 2 }, ceja: { x: 52, y: -42, k: 1.3, grosor: .75, largo: 1.08 },
    nariz: 3, boca: { y: 74, linea: '#a03a42', labio: '#c9565a' }, rubor: { x: 66, y: 41, rayitas: false },
  },
  tamano: { head: 1.06 }, piezas: {}, pose: DE_PIE,
};
