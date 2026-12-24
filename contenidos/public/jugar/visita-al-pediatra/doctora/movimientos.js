// Posturas, caras y miradas de la doctora. Son datos: sirven tambien para otro doctor, y las caras para cualquier personaje.
import * as THREE from 'three';
import { EXPRESIONES } from '../movimientos/expresiones.js';
import { L } from '../motor/mezcla.js';
import { DE_PIE } from './ajustes.js';
const con = (o, b = DE_PIE) => { const r = structuredClone(b); for (const k in o) r[k] = { ...r[k], ...o[k] }; return r; };
export const POSTURAS = {
  dePie: DE_PIE,
  // manos juntas al frente, tranquila
  espera: con({ brazoL: { abre: 9, adelante: 22, giro: 42, codo: 62, dedos: .35 }, brazoR: { abre: 9, adelante: 26, giro: 42, codo: 66, dedos: .35 } }),
  saluda: con({ cabeza: { ladea: -5 }, pecho: { ladea: -2 }, brazoR: { abre: 34, adelante: 28, giro: -62, codo: 118, dedos: .02, gira: -12, hombro: 4 } }),
  explica: con({ brazoL: { abre: 16, adelante: 26, giro: -8, codo: 74, gira: -62, dedos: .12 }, brazoR: { abre: 16, adelante: 26, giro: -8, codo: 74, gira: -62, dedos: .12 } }),
  // muestra la campana antes de usarla: que el niño vea que no duele
  muestra: con({ columna: { inclina: 5 }, pecho: { inclina: 4 }, cabeza: { ladea: 4 }, brazoL: { abre: 9, adelante: 22, giro: 42, codo: 62, dedos: .35 }, brazoR: { abre: 14, adelante: 44, giro: 10, codo: 70, gira: -50, dedos: .3 } }),
  // se inclina hacia el niño; la mano derecha la acomoda alcanzar()
  escucha: con({ cadera: { inclina: 9, z: -.03 }, columna: { inclina: 7 }, pecho: { inclina: 6 }, cuello: { inclina: -4 }, cabeza: { inclina: -4 }, brazoL: { abre: 14, adelante: 6, giro: 44, codo: 78, dedos: .32 }, brazoR: { abre: 22, adelante: 50, giro: 10, codo: 50, dedos: .2 }, piernaL: { adelante: 9 }, piernaR: { adelante: 9 } }),
};
// caras amables; se agregan a las que ya sabe usar el actor
export const CARAS = {
  amable: { fondo: {}, gesto: { bocaW: 19, bocaC: 7, cejaIy: .15, cejaDy: .15, cejaIa: .12, cejaDa: .12, abreI: .97, abreD: .97, rubor: .65 }, pose: { cabeza: { ladea: 3 } }, vida: { ritmo: .22, curioso: .4 } },
  atenta: { fondo: {}, gesto: { bocaW: 15, bocaC: 4, abreI: .86, abreD: .86, cejaIy: .2, cejaDy: .2, rubor: .55 }, pose: { cabeza: { ladea: 5, inclina: 2 } }, vida: { ritmo: .18, aire: .6, curioso: .15 } },
  contenta: { fondo: {}, golpe: { ms: 1100, gesto: { felizI: 1, felizD: 1, cejaIy: .5, cejaDy: .5, bocaW: 20, bocaA: 15, bocaC: 6, rubor: .9 }, pose: { cabeza: { ladea: 5, inclina: -2 } } }, gesto: { bocaW: 20, bocaA: 9, bocaC: 7, cejaIy: .35, cejaDy: .35, rubor: .85, brillo: .6 }, pose: { cabeza: { ladea: 4 } }, vida: { ritmo: .28, curioso: .4 } },
};
Object.assign(EXPRESIONES, CARAS);
// capa del actor: voltea a ver un punto del mundo (la cara del niño, la mano, la camara). capa.a = Vector3 o null.
export const mirarA = per => {
  let gi = 0, ba = 0, k = 0; const p = new THREE.Vector3(), h = new THREE.Vector3(), M = new THREE.Matrix4();
  const capa = c => {
    const r = 1 - Math.exp(-c.dt * 6); k += ((capa.a ? 1 : 0) - k) * r; if (k < .003) return;
    if (capa.a) {
      M.copy(per.grupo.matrixWorld).invert(); h.set(0, .06, .03).applyMatrix4(per.huesos.head.matrixWorld).applyMatrix4(M); p.copy(capa.a).applyMatrix4(M).sub(h);
      const s = n => c.pose[n] || {}, inc = ['cadera', 'columna', 'pecho', 'cuello', 'cabeza'].reduce((a, n) => a + (s(n).inclina || 0), 0), gir = ['cadera', 'columna', 'pecho', 'cuello', 'cabeza'].reduce((a, n) => a + (s(n).gira || 0), 0);
      const G = 180 / Math.PI, x = L(Math.atan2(p.x, p.z) * G - gir, -75, 75), y = L(Math.atan2(-p.y, Math.hypot(p.x, p.z)) * G - inc, -40, 45); gi += (x - gi) * r; ba += (y - ba) * r;
    }
    const q = (n, a, b) => { const o = c.pose[n] ||= {}; o.gira = (o.gira || 0) + a * k; o.inclina = (o.inclina || 0) + b * k; };
    q('cuello', gi * .25, ba * .22); q('cabeza', gi * .5, ba * .4); c.gesto.miraX = L(c.gesto.miraX * (1 - k * .7) + gi * .25 / 26 * k, -1, 1); c.gesto.miraY = L(c.gesto.miraY * (1 - k * .7) + ba * .38 / 26 * k, -1, 1);
  };
  capa.a = null; return capa;
};
