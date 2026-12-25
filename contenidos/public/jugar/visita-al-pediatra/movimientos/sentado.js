// Pose sentada: puros angulos, sirve para cualquier personaje. gluteo = de la cadera al asiento (cambia con cada cuerpo).
export const SENTADO = {
  cadera: { inclina: -5, x: 0, y: 0, z: 0 }, columna: { inclina: 2 }, pecho: { inclina: 4 }, cuello: { inclina: 0 }, cabeza: { inclina: -1, gira: 0, ladea: 0 },
  brazoL: { abre: 20, adelante: 30, codo: 40, dedos: .14, hombro: 0 }, brazoR: { abre: 20, adelante: 30, codo: 40, dedos: .14, hombro: 0 },
  piernaL: { adelante: 82, abre: 7, giro: 4, rodilla: 78, pie: 6 }, piernaR: { adelante: 82, abre: 7, giro: 4, rodilla: 78, pie: 6 },
};
// deja la cadera justo encima del asiento
export const sienta = (alturaCadera, asiento, { gluteo = .108, atras = -.028 } = {}) => ({ ...SENTADO, cadera: { ...SENTADO.cadera, y: asiento + gluteo - alturaCadera, z: atras } });
