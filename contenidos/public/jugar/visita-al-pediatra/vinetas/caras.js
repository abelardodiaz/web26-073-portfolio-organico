// Expresiones de esta viñeta. Mismo formato que movimientos/expresiones.js.
import '../doctora/movimientos.js'; // trae amable, atenta y contenta
import { EXPRESIONES as E } from '../movimientos/expresiones.js';
Object.assign(E, {
  nervios: { fondo: {}, gesto: { abreI: 1.08, abreD: 1.08, iris: .88, pupila: .85, cejaIy: .35, cejaDy: .35, cejaIa: .75, cejaDa: .75, bocaW: 13, bocaA: 0, bocaC: -1.6, onda: .75, rubor: .35, gota: 1 }, pose: { pecho: { inclina: 1 }, cabeza: { inclina: 3 }, brazoL: { hombro: 7 }, brazoR: { hombro: 7 }, piernaL: { abre: -4, giro: -5 }, piernaR: { abre: -4, giro: -5 } }, vida: { ritmo: .5, aire: 1.1, pies: .5, tiembla: .55, curioso: .5, voz: .85 } },
  atento: { fondo: {}, gesto: { abreI: 1.1, abreD: 1.1, iris: .95, cejaIy: .5, cejaDy: .5, cejaIa: .35, cejaDa: .35, bocaW: 9, bocaA: 0, bocaC: 0, rubor: .45 }, pose: { brazoL: { hombro: 4 }, brazoR: { hombro: 4 } }, vida: { pies: .2, curioso: .2, tiembla: .2 } },
  frio: { fondo: {}, golpe: { ms: 520, gesto: { abreI: 1.2, abreD: 1.2, iris: .78, pupila: .75, cejaIy: 1, cejaDy: 1, bocaW: 10, bocaA: 15, bocaC: 0, bocaO: 1, rubor: .6 }, pose: { pecho: { inclina: -4 }, cabeza: { inclina: -4 }, brazoL: { hombro: 11 }, brazoR: { hombro: 11 }, piernaL: { rodilla: -14 }, piernaR: { rodilla: -14 } } },
    gesto: { felizI: 1, felizD: 1, cejaIy: .4, cejaDy: .4, bocaW: 17, bocaA: 11, bocaC: 5, rubor: .9 }, pose: { brazoL: { hombro: 7 }, brazoR: { hombro: 7 }, cabeza: { ladea: 4 } }, vida: { pies: 1.4, curioso: 0, tiembla: .3 } },
  asombro: { fondo: {}, gesto: { abreI: 1.15, abreD: 1.15, iris: 1.06, pupila: 1.1, cejaIy: .8, cejaDy: .8, bocaW: 10, bocaA: 9, bocaC: 2, bocaO: .7, rubor: .8, brillo: 1 }, pose: { cabeza: { inclina: 6 } }, vida: { pies: .6, curioso: 0 } },
  calma: { fondo: {}, gesto: { felizI: 0, abreI: .04, abreD: .04, cejaIy: .1, cejaDy: .1, bocaW: 13, bocaA: 0, bocaC: 5, rubor: .75 }, pose: { cabeza: { inclina: 1 } }, vida: { ritmo: .22, aire: 3.4, pies: 0, curioso: 0 } },
});
export { E as EXPRESIONES };
