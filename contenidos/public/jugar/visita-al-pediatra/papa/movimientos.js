// Posturas, caras y miradas del papá. Son datos: cambian aquí y sirven para otro papá con el mismo cuerpo.
import * as THREE from 'three';
import { EXPRESIONES } from '../movimientos/expresiones.js';
import { L, T } from '../motor/mezcla.js';
import { DE_PIE } from './ajustes.js';
const con = (o, b = DE_PIE) => { const r = structuredClone(b); for (const k in o) r[k] = { ...r[k], ...o[k] }; return r; };
export const POSTURAS = {
  dePie: DE_PIE,
  espera: con({ brazoL: { abre: 9, adelante: 22, giro: 42, codo: 60, dedos: .35 }, brazoR: { abre: 9, adelante: 26, giro: 42, codo: 64, dedos: .35 } }),     // manos juntas al frente
  saluda: con({ cabeza: { ladea: -5 }, pecho: { ladea: -2 }, brazoR: { abre: 34, adelante: 28, giro: -62, codo: 118, dedos: .02, gira: -12, hombro: 4 } }),
  // a punto de dar el paso: un pie adelante y el talón de atrás levantado
  paso: con({ cadera: { inclina: 1, z: .015, y: -.006 }, columna: { inclina: 2 }, piernaR: { adelante: 15, rodilla: 9, pie: -5, giro: 3 }, piernaL: { adelante: -10, rodilla: 9, pie: 14, punta: 14, giro: 3 } }),
};
// ---- sentado. Mide las piernas sola: con cualquier silla de adulto los pies quedan planos en el piso.
export const CUERPO = { cadera: .93, muslo: .377, rodilla: .495, bajaMuslo: .058, gluteo: .15 };
export function sentado(asiento = .44, { atras = -.03, recarga = -3, C = CUERPO } = {}) {
  const h = asiento + C.gluteo - C.bajaMuslo, a = Math.acos(L((h - C.rodilla) / C.muslo, -.2, .95)) * 180 / Math.PI, rod = a + 3, p = { adelante: a + recarga, abre: 6, giro: 7, rodilla: rod, pie: a - rod };
  return con({ cadera: { inclina: recarga, y: asiento + C.gluteo - C.cadera, z: atras }, columna: { inclina: 2 }, pecho: { inclina: 3 }, cuello: { inclina: 1 }, brazoL: { abre: 14, adelante: 26, giro: 20, codo: 46, dedos: .3 }, brazoR: { abre: 14, adelante: 26, giro: 20, codo: 46, dedos: .3 }, piernaL: p, piernaR: { ...p } });
}
// ---- caras: calma, ternura y sonrisas. Tienen nombre propio para no pisar las de mamá.
export const CARAS = {
  sereno: { fondo: {}, gesto: { bocaW: 18, bocaC: 5.5, abreI: .93, abreD: .93, cejaIy: .05, cejaDy: .05, cejaIa: .06, cejaDa: .06, rubor: .4 }, pose: { cabeza: { ladea: -1.5 } }, vida: { ritmo: .2, curioso: .5 } },
  tierno: { fondo: {}, gesto: { bocaW: 20, bocaC: 7, abreI: .82, abreD: .82, cejaIy: .2, cejaDy: .2, cejaIa: .3, cejaDa: .3, iris: 1.04, rubor: .6, brillo: .6 }, pose: { cabeza: { ladea: 5, inclina: 2 } }, vida: { ritmo: .18, aire: .9, curioso: .15 } },
  sonriente: { fondo: {}, gesto: { bocaW: 22, bocaA: 9, bocaC: 8, abreI: .9, abreD: .9, cejaIy: .3, cejaDy: .3, cejaIa: .08, cejaDa: .08, rubor: .6, brillo: .4 }, pose: { cabeza: { ladea: -3 } }, vida: { ritmo: .24, curioso: .4 } },
  // "¡eso, campeón!": cierra los ojos de gusto un momento y se queda sonriendo
  animado: { fondo: {}, golpe: { ms: 1200, gesto: { felizI: 1, felizD: 1, cejaIy: .55, cejaDy: .55, bocaW: 23, bocaA: 17, bocaC: 7, rubor: .75 }, pose: { cabeza: { ladea: -4, inclina: -4 }, brazoL: { hombro: 4 }, brazoR: { hombro: 4 } } }, gesto: { bocaW: 22, bocaA: 9, bocaC: 8, cejaIy: .4, cejaDy: .4, rubor: .65, brillo: .7 }, pose: { cabeza: { ladea: -3 } }, vida: { ritmo: .27, curioso: .3 } },
  // le importa lo que siente su hijo, sin asustarlo
  comprensivo: { fondo: {}, gesto: { bocaW: 15, bocaC: 3, abreI: .88, abreD: .88, cejaIy: .12, cejaDy: .12, cejaIa: .55, cejaDa: .55, rubor: .4, brillo: .3 }, pose: { cabeza: { ladea: 6, inclina: 3 } }, vida: { ritmo: .18, curioso: .15 } },
};
// los nombres de las caras de mamá tambien le sirven: así un guion puede pedir lo mismo a los dos
export const TAMBIEN = { serena: 'sereno', tierna: 'tierno', sonrie: 'sonriente', anima: 'animado', comprende: 'comprensivo' };
Object.assign(EXPRESIONES, CARAS);
// ---- voltea a ver un punto del mundo con ojos, cabeza y tantito el pecho. capa.a = Vector3 o null; capa.cuanto = 0 a 1 (con .6 la cara todavía se ve de frente)
const TRONCO = ['cadera', 'columna', 'pecho', 'cuello', 'cabeza'];
export const mirarA = per => {
  let gi = 0, ba = 0, k = 0, cu = 1; const p = new THREE.Vector3(), h = new THREE.Vector3(), M = new THREE.Matrix4();
  const capa = c => {
    const r = 1 - Math.exp(-c.dt * 5.5); k += ((capa.a ? 1 : 0) - k) * r; cu += (capa.cuanto - cu) * r; if (k < .003) return;
    if (capa.a) {
      M.copy(per.grupo.matrixWorld).invert(); h.set(0, .06, .03).applyMatrix4(per.huesos.head.matrixWorld).applyMatrix4(M); p.copy(capa.a).applyMatrix4(M).sub(h);
      const de = q => TRONCO.reduce((a, n) => a + ((c.pose[n] || {})[q] || 0), 0), G = 180 / Math.PI, x = L(Math.atan2(p.x, p.z) * G - de('gira'), -82, 82), y = L(Math.atan2(-p.y, Math.hypot(p.x, p.z)) * G - de('inclina'), -35, 42); gi += (x - gi) * r; ba += (y - ba) * r;
    }
    const w = k * cu, q = (n, a, b) => { const o = c.pose[n] ||= {}; o.gira = (o.gira || 0) + a * w; o.inclina = (o.inclina || 0) + b * w; };
    q('columna', gi * .06, 0); q('pecho', gi * .1, ba * .06); q('cuello', gi * .2, ba * .2); q('cabeza', gi * .4, ba * .38);
    const re = 1 - .76 * cu; c.gesto.miraX = L(T(c.gesto.miraX, L(gi * re / 30, -.85, .85), k), -1, 1); c.gesto.miraY = L(T(c.gesto.miraY, L(ba * (1 - .64 * cu) / 30, -.6, .7), k), -1, 1);
  };
  capa.a = null; capa.cuanto = 1; return capa;
};
// ---- amaga con caminar sin avanzar: pasa el peso de un pie al otro, muy poquito. capa.k = 0 nada, 1 completo. Sirve igual para el niño.
export const amagar = ({ ritmo = .62 } = {}) => {
  let f = 0, k = 0; const capa = c => {
    k += (capa.k - k) * (1 - Math.exp(-c.dt * 4)); if (k < .004) return; f += c.dt * ritmo * 6.283; const s = Math.sin(f), q = (n, o) => { const d = c.pose[n] ||= {}; for (const i in o) d[i] = (d[i] || 0) + o[i] * k * (c.quieto ? .4 : 1); };
    q('cadera', { ladea: s * 1.3, x: s * .006, y: -Math.abs(Math.cos(f)) * .003 }); q('pecho', { ladea: -s * 1.6, gira: s * 1.6 }); q('cabeza', { ladea: s * .8 });
    for (const [l, m] of [['L', Math.max(0, -s)], ['R', Math.max(0, s)]]) q('pierna' + l, { adelante: m * 5, rodilla: m * 10, pie: m * 5 }); q('brazoL', { adelante: s * 2.5 }); q('brazoR', { adelante: -s * 2.5 });
  }; capa.k = 0; return capa;
};
