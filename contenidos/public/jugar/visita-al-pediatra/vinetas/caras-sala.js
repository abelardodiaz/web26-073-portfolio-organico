// Expresiones de la sala y la puerta. Mismo formato que movimientos/expresiones.js; se suman a las del consultorio.
import { EXPRESIONES as E } from './caras.js';
Object.assign(E, {
  // sigue con nervios, pero ya se le quita lo tenso
  curioso: { fondo: {}, gesto: { abreI: 1.12, abreD: 1.12, iris: 1, pupila: 1.05, cejaIy: .7, cejaDy: .35, cejaIa: .25, cejaDa: .1, bocaW: 11, bocaA: 0, bocaC: 2, rubor: .5 }, pose: { cabeza: { ladea: 5 }, brazoL: { hombro: 3 }, brazoR: { hombro: 3 } }, vida: { pies: .8, curioso: .3 } },
  valiente: { fondo: {}, gesto: { abreI: 1.02, abreD: 1.02, iris: .98, cejaIy: -.1, cejaDy: -.1, cejaIa: -.35, cejaDa: -.35, bocaW: 15, bocaA: 0, bocaC: 4.5, onda: .22, rubor: .7 }, pose: { pecho: { inclina: -3 }, cabeza: { inclina: -2 }, brazoL: { hombro: 4 }, brazoR: { hombro: 4 } }, vida: { ritmo: .36, aire: 1.7, pies: .5, curioso: .2 } },
  juega: { fondo: {}, golpe: { ms: 700, gesto: { felizI: 1, felizD: 1, cejaIy: .6, cejaDy: .6, bocaW: 19, bocaA: 14, bocaC: 6, rubor: .9 }, pose: { cabeza: { ladea: 6 } } }, gesto: { cejaIy: .35, cejaDy: .35, bocaW: 18, bocaA: 6, bocaC: 6, rubor: .85, brillo: .7 }, pose: { cabeza: { ladea: 3, inclina: 3 } }, vida: { pies: 1.8, curioso: .2 } },
  // para quien cuida: cálida, con la cabeza hacia el niño
  tierna: { fondo: {}, gesto: { abreI: .92, abreD: .92, cejaIy: .25, cejaDy: .25, cejaIa: .3, cejaDa: .3, bocaW: 18, bocaC: 6, rubor: .7 }, pose: { cabeza: { ladea: 4, inclina: 2 } }, vida: { ritmo: .2, curioso: .2 } },
});
export { E as EXPRESIONES };
