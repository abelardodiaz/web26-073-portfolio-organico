// AJUSTES DE LA MAMÁ: aquí se cambia todo lo que no es forma. Cada color es [con luz, en sombra].
// Para hacer a otra mamá: copia MAMA y cambia peinado, colores, piezas y estilo de cara. Abajo hay un ejemplo (MAMA_2).
export const DE_PIE = {
  cadera: { inclina: 0, gira: 0, ladea: 0, x: 0, y: 0, z: 0 }, columna: { inclina: 1 }, pecho: { inclina: 0 }, cuello: { inclina: 2 }, cabeza: { inclina: 0, gira: 0, ladea: 0 },
  brazoL: { abre: 12, adelante: 5, giro: 16, codo: 16, dedos: .24, hombro: 0 }, brazoR: { abre: 12, adelante: 5, giro: 16, codo: 16, dedos: .24, hombro: 0 },
  piernaL: { abre: 1, giro: 7 }, piernaR: { abre: 1, giro: 7 },
};
export const MAMA = {
  nombre: 'Mamá 1',
  peinado: 'melena',                                   // 'melena' (suelta, al hombro) o 'chongo' (recogida)
  colores: {
    piel: ['#f5c39c', '#d99475'], rubor: '#ee6a5c',
    pelo: ['#3a2c3c', '#201725'], brilloPelo: '#9a7f9b', cejas: '#33232f',
    ojos: ['#3a1c14', '#8a4a22', '#e39a4a'],           // los mismos ojos del niño
    sueter: ['#a58be0', '#7760bd'], botones: ['#fff3dc', '#d9b9c4'],
    blusa: ['#fffaf0', '#d6cbe6'], vivo: ['#f6d9c8', '#d3a8b4'],
    pantalon: ['#4d72b8', '#344f8f'], doblez: ['#a9c3ea', '#7f97cb'],
    zapatos: ['#ffc23c', '#dc8d34'], suela: ['#fffaf2', '#d3cbe0'], collar: ['#ffd257', '#cf8f2c'], aretes: ['#ffd257', '#cf8f2c'],
  },
  estilo: {
    ojo: { x: 51, y: 1, ancho: 1.58, alto: 1.36, grosor: 1, pestanas: 2 }, ceja: { x: 52, y: -43, k: 1.32, grosor: .82, largo: 1.06 },
    nariz: 2, boca: { y: 73, linea: '#963842', labio: '#c4575c' }, rubor: { x: 67, y: 41, rayitas: false },
  },
  tamano: { head: 1.06 },
  piezas: {},                                          // { aretes: false, collar: false } las esconde
  pose: DE_PIE,
};
// ejemplo: otra mamá con la misma base
export const MAMA_2 = {
  ...MAMA, nombre: 'Mamá 2', peinado: 'chongo', piezas: { collar: false },
  colores: { ...MAMA.colores, piel: ['#c98d63', '#a0644a'], rubor: '#d9553f', pelo: ['#6a3a25', '#41201b'], brilloPelo: '#cc8a58', cejas: '#40231c', ojos: ['#23160f', '#5a3a22', '#a8753d'], sueter: ['#3fb59a', '#2a8280'], blusa: ['#ffd9c9', '#dba3aa'], vivo: ['#ff9d86', '#d06f73'], pantalon: ['#5b5f77', '#3d405c'], doblez: ['#9ea3bd', '#777c9e'], zapatos: ['#ef6a5a', '#b9404f'] },
};
