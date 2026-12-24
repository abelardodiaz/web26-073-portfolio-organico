// Expresiones. Cada una dice como queda la cara (gesto), que le pasa al cuerpo (pose, se SUMA a la postura que tenga) y que tan vivo esta (vida).
// golpe = el primer instante, mas exagerado; dura "ms" y luego se queda en lo demas. Sirven para cualquier personaje.
export const VIDA = { ritmo: .27, aire: 1, pies: 1, tiembla: 0, curioso: 1, rebote: 0, voz: 1 };
export const EXPRESIONES = {
  tranquilo: { fondo: {}, gesto: {}, pose: {}, vida: {} },
  susto: {
    fondo: { uS: 1 },
    golpe: { ms: 620, gesto: { abreI: 1.25, abreD: 1.25, iris: .7, pupila: .62, cejaIy: 1.15, cejaDy: 1.15, cejaIa: .35, cejaDa: .35, bocaW: 10, bocaA: 21, bocaC: 0, bocaO: 1, rubor: .15 },
      pose: { pecho: { inclina: -7 }, cabeza: { inclina: -6 }, brazoL: { hombro: 13 }, brazoR: { hombro: 13 }, piernaL: { adelante: 7, rodilla: -12, abre: -3 }, piernaR: { adelante: 7, rodilla: -12, abre: -3 }, cadera: { y: .012 } } },
    gesto: { abreI: 1.14, abreD: 1.14, iris: .8, pupila: .7, cejaIy: .55, cejaDy: .55, cejaIa: .85, cejaDa: .85, bocaW: 15, bocaA: 0, bocaC: -2.4, bocaO: 0, onda: 1, rubor: .2, gota: 1 },
    pose: { pecho: { inclina: -2 }, cabeza: { inclina: 4 }, cuello: { inclina: 2 }, brazoL: { hombro: 9 }, brazoR: { hombro: 9 }, piernaL: { abre: -5, rodilla: 4, giro: -6 }, piernaR: { abre: -5, rodilla: 4, giro: -6 } },
    vida: { ritmo: .62, aire: 1.25, pies: .12, tiembla: 1, curioso: .7, voz: .85 },
  },
  alegria: {
    fondo: { uF: 1 },
    golpe: { ms: 900, gesto: { felizI: 1, felizD: 1, cejaIy: .8, cejaDy: .8, bocaW: 21, bocaA: 23, bocaC: 6, rubor: 1 },
      pose: { cadera: { y: .03 }, pecho: { inclina: -6 }, cabeza: { inclina: -7 }, brazoL: { hombro: 9 }, brazoR: { hombro: 9 }, piernaL: { rodilla: -20, adelante: 3 }, piernaR: { rodilla: -20, adelante: 3 } } },
    gesto: { abreI: 1.04, abreD: 1.04, iris: 1.05, pupila: 1.1, cejaIy: .5, cejaDy: .5, bocaW: 20, bocaA: 14, bocaC: 6, rubor: .95, brillo: 1 },
    pose: { pecho: { inclina: -3 }, cabeza: { inclina: -2 }, brazoL: { hombro: 2 }, brazoR: { hombro: 2 } },
    vida: { ritmo: .4, aire: 1.1, pies: 2.6, curioso: .6, rebote: 1, voz: 1.25 },
  },
};
