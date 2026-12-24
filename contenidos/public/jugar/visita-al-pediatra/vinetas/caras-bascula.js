// Expresiones de la báscula. Mismo formato que movimientos/expresiones.js; se suman a las de la sala.
import { EXPRESIONES as E } from './caras-sala.js';
Object.assign(E, {
  // tieso, aguantando: casi no respira
  estatua: { fondo: {}, gesto: { abreI: 1.12, abreD: 1.12, iris: .92, cejaIy: .55, cejaDy: .55, bocaW: 9, bocaA: 0, bocaC: .5, rubor: .85 }, pose: { pecho: { inclina: -3 }, brazoL: { hombro: 3 }, brazoR: { hombro: 3 } }, vida: { ritmo: .1, aire: .25, curioso: 0, pies: 0, voz: .6 } },
  // le dio risa algo suyo
  risa: { fondo: {}, golpe: { ms: 1500, gesto: { felizI: 1, felizD: 1, cejaIy: .5, cejaDy: .5, bocaW: 20, bocaA: 16, bocaC: 6, rubor: 1 }, pose: { cabeza: { inclina: 4, ladea: 5 }, pecho: { inclina: 2 }, brazoL: { hombro: 7 }, brazoR: { hombro: 7 } } }, gesto: { cejaIy: .35, cejaDy: .35, bocaW: 18, bocaA: 6, bocaC: 6, rubor: .9, brillo: .7 }, pose: { cabeza: { ladea: 3 } }, vida: { ritmo: .36, rebote: .6, curioso: .2 } },
});
export { E as EXPRESIONES };
