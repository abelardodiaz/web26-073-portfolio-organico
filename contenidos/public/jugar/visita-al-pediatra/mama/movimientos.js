// Posturas, caras y miradas de la mamá. Son datos: cambian aquí y sirven para otra mamá con el mismo cuerpo.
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
// ---- sentada. Mide las piernas sola: con cualquier silla de adulto los pies quedan planos en el piso.
export const CUERPO = { cadera: .865, muslo: .35, rodilla: .46, bajaMuslo: .055, gluteo: .13 };
export function sentada(asiento = .44, { atras = -.03, recarga = -3, C = CUERPO } = {}) {
  const h = asiento + C.gluteo - C.bajaMuslo, a = Math.acos(L((h - C.rodilla) / C.muslo, -.2, .95)) * 180 / Math.PI, rod = a + 3, p = { adelante: a + recarga, abre: .5, giro: 2, rodilla: rod, pie: a - rod };
  return con({ cadera: { inclina: recarga, y: asiento + C.gluteo - C.cadera, z: atras }, columna: { inclina: 2 }, pecho: { inclina: 3 }, cuello: { inclina: 1 }, brazoL: { abre: 14, adelante: 26, giro: 20, codo: 46, dedos: .3 }, brazoR: { abre: 14, adelante: 26, giro: 20, codo: 46, dedos: .3 }, piernaL: p, piernaR: { ...p } });
}
// ---- caras: calma, ternura y sonrisas. Se agregan a las que ya saben usar los demás.
export const CARAS = {
  serena: { fondo: {}, gesto: { bocaW: 17, bocaC: 5.5, abreI: .94, abreD: .94, cejaIy: .1, cejaDy: .1, cejaIa: .1, cejaDa: .1, rubor: .6 }, pose: { cabeza: { ladea: 2 } }, vida: { ritmo: .22, curioso: .5 } },
  tierna: { fondo: {}, gesto: { bocaW: 18, bocaC: 7, abreI: .85, abreD: .85, cejaIy: .22, cejaDy: .22, cejaIa: .34, cejaDa: .34, iris: 1.04, rubor: .8, brillo: .7 }, pose: { cabeza: { ladea: 6, inclina: 2 } }, vida: { ritmo: .2, aire: .9, curioso: .15 } },
  sonrie: { fondo: {}, gesto: { bocaW: 20, bocaA: 8, bocaC: 7.5, abreI: .92, abreD: .92, cejaIy: .3, cejaDy: .3, cejaIa: .12, cejaDa: .12, rubor: .8, brillo: .5 }, pose: { cabeza: { ladea: 4 } }, vida: { ritmo: .25, curioso: .4 } },
  // "¡tú puedes!": cierra los ojos de gusto un momento y se queda sonriendo
  anima: { fondo: {}, golpe: { ms: 1200, gesto: { felizI: 1, felizD: 1, cejaIy: .5, cejaDy: .5, bocaW: 21, bocaA: 15, bocaC: 7, rubor: .95 }, pose: { cabeza: { ladea: 6, inclina: -2 }, brazoL: { hombro: 3 }, brazoR: { hombro: 3 } } }, gesto: { bocaW: 20, bocaA: 8, bocaC: 7.5, cejaIy: .4, cejaDy: .4, rubor: .85, brillo: .8 }, pose: { cabeza: { ladea: 4 } }, vida: { ritmo: .28, curioso: .3 } },
  // le importa lo que él siente, sin asustarlo
  comprende: { fondo: {}, gesto: { bocaW: 14, bocaC: 2.6, abreI: .9, abreD: .9, cejaIy: .15, cejaDy: .15, cejaIa: .62, cejaDa: .62, rubor: .5, brillo: .3 }, pose: { cabeza: { ladea: 7, inclina: 2 } }, vida: { ritmo: .2, curioso: .15 } },
};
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
// ---- el pelo suelto se mece cuando mueve la cabeza
export const pelo = (per, nombres = ['melenaL', 'melenaR', 'melenaA']) => {
  const hu = nombres.map(n => per.huesos[n]).filter(Boolean), Q = new THREE.Quaternion(), A = new THREE.Quaternion(), e = new THREE.Vector3(); let hay = false, x = 0, z = 0, vx = 0, vz = 0;
  return (dt, quieto) => {
    if (!dt) return; per.huesos.head.getWorldQuaternion(Q); if (hay) { A.invert().premultiply(Q); const s = A.w < 0 ? -2 : 2; e.set(A.x, A.y, A.z).multiplyScalar(s / dt); } A.copy(Q); hay = true;
    const g = quieto ? 0 : 1, n = Math.max(1, Math.ceil(dt / .012)), h = dt / n; for (let i = 0; i < n; i++) { vx += (-L(e.x, -4, 4) * 5 * g - x * 70 - vx * 8) * h; x += vx * h; vz += ((-L(e.z, -4, 4) * 5 - L(e.y, -5, 5) * 2.2) * g - z * 70 - vz * 8) * h; z += vz * h; }
    hu.forEach((b, i) => { b.rotation.x = L(x, -.16, i === 2 ? .05 : .16); b.rotation.z = L(z, -.16, .16); });
  };
};
