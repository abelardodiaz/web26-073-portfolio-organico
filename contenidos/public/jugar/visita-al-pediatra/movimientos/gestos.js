// Gestos con las manos: señalar, encoger los hombros y taparse la cara. Sirven para cualquier personaje con estos huesos.
//   const g = gestos(per);   ...capas: [..., g.capa]...   g.haz('encoge', { dura: 1.4 });   g.paso(dt) en cada cuadro, después de pose() y de lo que tenga en las manos
//   haz(nombre, { dura, lado, a, manos }):  dura: segundos (0 = se queda hasta suelta()). lado: con qué mano señala. a: qué señala, un Vector3 o una función que lo da.
//   por y alza: hacia dónde sale el brazo (en ejes del personaje) y qué tanto lo estira, si no va derecho a lo que señala. tarda: segundos en llegar.
//   manos: false = solo el cuerpo, por ejemplo encogerse con un juguete en las manos.
// Un gesto nuevo es un renglón más en GESTOS.
import * as THREE from 'three';
import { FORMAS, ponDedos, entre } from '../motor/dedos.js';
import { L, suave, suma } from '../motor/mezcla.js';
import { viajar } from '../mama/viaje.js';
const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
// Los lugares se miden con el personaje parado, en metros, para su lado izquierdo (+x); el derecho es el espejo. Van pegados al hueso: si respira o voltea, la mano lo sigue.
// punto: la muñeca. dedos: hacia dónde apuntan. palma: hacia dónde mira. codo: hacia dónde se va el codo. medio: [dedos, palma] a la mitad del camino, cuando la mano da casi media vuelta (ver mama/viaje.js). cuerpo(k): lo que se le suma a la postura. cara: lo que cambia en la cara.
export const GESTOS = {
  encoge: {
    tarda: .42, hueso: 'chest', punto: [.188, .665, .115], dedos: [.72, .12, .68], palma: [-.1, 1, .12], medio: [[.1, 0, 1], [-1, 0, 0]], codo: [.5, -1, -.35], forma: FORMAS.ofrece,
    cuerpo: k => ({ brazoL: { hombro: 15 * k }, brazoR: { hombro: 15 * k }, cabeza: { ladea: 7 * k, inclina: -2 * k }, cuello: { inclina: 2 * k } }),
  },
  // asoma: a los tantos segundos abre los dedos y baja las manos para espiar
  tapa: {
    tarda: .5, hueso: 'head', punto: [.066, .938, .134], dedos: [-.22, .97, -.06], palma: [-.38, 0, -.92], medio: [[-.45, .1, .9], [-.9, -.1, -.4]], codo: [.75, -.9, .5], forma: FORMAS.tapa, via: [.03, -.02, .10],
    asoma: { a: 1.05, tarda: .35, baja: .066, forma: FORMAS.asoma },
    cuerpo: (k, e) => ({ brazoL: { hombro: 9 * k }, brazoR: { hombro: 9 * k }, pecho: { inclina: 4 * k * (1 - .5 * e) }, cabeza: { inclina: 7 * k * (1 - e) } }),
    cara: (c, k, e) => { const x = 1 - .96 * suave(k * 1.6) * (1 - e); c.abreI *= x; c.abreD *= x; },   // aprieta los ojos mientras se tapa
  },
  // alza: qué tanto estira el brazo (1 = todo). El índice sale derechito de la muñeca hacia lo que señala
  senala: { tarda: .5, una: true, alza: .74, codo: [.7, -1, -.1], forma: FORMAS.senala, cuerpo: (k, e, s) => ({ [s > 0 ? 'brazoL' : 'brazoR']: { hombro: 7 * k }, pecho: { gira: 5 * s * k } }) },
};
export function gestos(per) {
  const mano = { L: viajar(per, 'L'), R: viajar(per, 'R') }, base = {}; let fila = [];
  // dónde está cada hueso con el personaje parado
  for (const n in per.huesos) { const p = v(); for (let h = per.huesos[n]; h?.isBone; h = h.parent) p.add(h.userData.base); base[n] = p; }
  const tam = per.huesos.foreL.position.length() + per.huesos.handL.position.length();
  const meta = (g, x, s) => {
    const l = s > 0 ? 'L' : 'R', m = (a, b) => v(a[0] * s, a[1], a[2]).transformDirection(b.matrixWorld);
    if (g.una) {   // señalar: del hombro hacia allá, con el codo tantito doblado
      const H = per.huesos['arm' + l].getWorldPosition(v()), k = per.grupo.getWorldScale(v()).x, a = typeof x.a === 'function' ? x.a() : x.a, d = a.clone().sub(H).normalize(), por = x.por ? v(...x.por).transformDirection(per.grupo.matrixWorld) : d, punto = H.addScaledVector(por, tam * k * (x.alza || g.alza)), dedos = a.clone().sub(punto).normalize();
      return { punto, dedos, palma: m(x.palma || [-1, -.5, 0], per.grupo), apoyo: [0, 0, 0], codo: [g.codo[0] * s, g.codo[1], g.codo[2]] };
    }
    const h = per.huesos[g.hueso], e = x.asoma || 0, p = v(g.punto[0] * s, g.punto[1] - (g.asoma ? g.asoma.baja * e : 0), g.punto[2]).sub(base[g.hueso]);
    return { punto: h.localToWorld(p), dedos: m(g.dedos, h), palma: m(g.palma, h), apoyo: [0, 0, 0], codo: [g.codo[0] * s, g.codo[1], g.codo[2]], medio: g.medio && { dedos: m(g.medio[0], h), palma: m(g.medio[1], h) }, viaMundo: g.via && m(g.via, per.grupo).multiplyScalar(Math.hypot(...g.via)) };
  };
  return {
    haz(nombre, { dura = 0, lado = 'L', manos = true, ...o } = {}) { for (const x of fila) x.va = 0; fila.push({ g: GESTOS[nombre], nombre, k: 0, t: 0, va: 1, dura, s: lado === 'L' ? 1 : -1, manos, ...o }); },
    suelta() { for (const x of fila) x.va = 0; }, limpia() { fila = []; },
    get haciendo() { return fila.find(x => x.va)?.nombre || null; },
    // qué tanto está hecho (0 a 1)
    get k() { return Math.max(0, ...fila.map(x => suave(x.k))); },
    capa(c) {
      for (const x of fila) { x.t += c.dt; if (x.dura && x.t > x.dura) x.va = 0; x.k = L(x.k + (x.va ? 1 : -1) * c.dt / (x.tarda || x.g.tarda)); if (x.g.asoma) x.asoma = suave((x.t - x.g.asoma.a) / x.g.asoma.tarda); suma(c.pose, x.g.cuerpo(suave(x.k), x.asoma || 0, x.s), c.quieto ? .6 : 1); x.g.cara?.(c.gesto, suave(x.k), x.asoma || 0); }
      fila = fila.filter(x => x.va || x.k > 0);
    },
    paso() {
      for (const x of fila) { if (!x.manos || x.k <= 0) continue; const w = suave(x.k); per.grupo.updateMatrixWorld(true);
        for (const s of x.g.una ? [x.s] : [1, -1]) { const l = s > 0 ? 'L' : 'R'; mano[l](meta(x.g, x, s), w); ponDedos(per, l, x.asoma ? entre(x.g.forma, x.g.asoma.forma, x.asoma) : x.g.forma, w); } }
      per.grupo.updateMatrixWorld(true);
    },
  };
}
