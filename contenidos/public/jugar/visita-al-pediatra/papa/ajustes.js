// AJUSTES DEL PAPÁ: aqui se cambia todo lo que no es forma. Cada color es [con luz, en sombra].
// Para hacer a otro papá o a un doctor: copiar PAPA y cambiar colores, piezas visibles y estilo de cara. Medidas y peinado: taller/.
export const DE_PIE = {
  cadera: { inclina: 0, gira: 0, ladea: 0, x: 0, y: 0, z: 0 }, columna: { inclina: 1 }, pecho: { inclina: 0 }, cuello: { inclina: 2 }, cabeza: { inclina: 0, gira: 0, ladea: 0 },
  brazoL: { abre: 12, adelante: 4, giro: 14, codo: 16, dedos: .24, hombro: 0 }, brazoR: { abre: 12, adelante: 4, giro: 14, codo: 16, dedos: .24, hombro: 0 },
  piernaL: { abre: 2.5, giro: 10 }, piernaR: { abre: 2.5, giro: 10 },
};
export const PAPA = {
  nombre: 'Papá 1',
  colores: {
    piel: ['#f1bf95', '#cf8d6c'], rubor: '#e8705c',
    pelo: ['#2f2b3d', '#1a1726'], brilloPelo: '#7f86ad', cejas: '#2a2233',
    ojos: ['#3a1c14', '#8a4a22', '#e39a4a'],                                  // pelo y ojos, los mismos del niño
    camisa: ['#4fa887', '#2f7a6d'], doblez: ['#8fd0b2', '#5fa394'], botones: ['#fff6e2', '#d8c9cf'], playera: ['#fffdf8', '#cfcde2'],
    jeans: ['#46538f', '#2e3768'], dobladillo: ['#8f9fd0', '#6572aa'], zapatos: ['#a8643c', '#743e30'], suela: ['#fff3df', '#d3bfc0'],
    reloj: ['#7a4632', '#542c2a'], caratula: ['#fffaf0', '#cfcde2'], lentes: ['#3b3550', '#241f38'],
  },
  estilo: {
    ojo: { x: 50, y: 1, ancho: 1.5, alto: 1.17, grosor: 1.15, pestanas: 0 }, ceja: { x: 51, y: -35, k: 1.45, grosor: 1.8, largo: 1.05 },
    nariz: 5, boca: { y: 77, linea: '#7a2c30', labio: null }, rubor: { x: 66, y: 40, rayitas: false },
  },
  tamano: { head: 1.03 }, piezas: { barba: false, lentes: false }, pose: DE_PIE,
};
// Ejemplos con la misma base. Cualquier detalle que no se repita aqui sale igual que en PAPA.
export const PAPA_2 = {
  ...PAPA, nombre: 'Papá 2', piezas: { barba: true, lentes: true, reloj: false, caratula: false },
  colores: { ...PAPA.colores, piel: ['#c98d63', '#a0644a'], rubor: '#d9553f', pelo: ['#5b3424', '#38201b'], brilloPelo: '#c08355', cejas: '#38201b', ojos: ['#23160f', '#5a3a22', '#a8753d'], camisa: ['#e8785a', '#b8505a'], doblez: ['#ffb39a', '#d98688'], jeans: ['#7d6f66', '#574b50'], dobladillo: ['#b9aa9c', '#8f8084'], zapatos: ['#4d5a78', '#333c5a'] },
};
