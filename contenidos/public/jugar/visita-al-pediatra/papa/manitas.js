// De la mano: calcula un punto entre los dos y acomoda el brazo de cada uno. Los dos siguen respirando y meciéndose.
// La mano de él va pegada a la de ella, así el agarre no se abre aunque se muevan. Cómo se agarran: AGARRES.manitas en motor/agarres.js.
import * as THREE from 'three';
import { alcanzar } from '../movimientos/alcanzar.js';
import { ponDedos } from '../motor/dedos.js';
import { AGARRES, prende, marco } from '../motor/agarres.js';
const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
// cierra los dedos de una mano (0 abiertos, 1 puño) sin tocar lo demás; misma cuenta que pose() del motor
export const cierraDedos = ponDedos;
// alto: cuánto suben o bajan las manos; frente: qué tan adelante
export function crearManitas(papa, nino, { alto = 0, frente = 0, agarre = AGARRES.manitas.papa } = {}) {
  papa.grupo.updateMatrixWorld(true); nino.grupo.updateMatrixWorld(true); const a = v(), b = v(); papa.grupo.worldToLocal(nino.grupo.getWorldPosition(a)); const s = a.x >= 0 ? 1 : -1, lado = s > 0 ? 'L' : 'R';
  papa.grupo.getWorldPosition(b); const ln = nino.huesos.armL.getWorldPosition(v()).distanceTo(b) < nino.huesos.armR.getWorldPosition(v()).distanceTo(b) ? 'L' : 'R', sn = ln === 'L' ? 1 : -1, brazo = alcanzar(nino, ln), { ella, el } = agarre;
  const M = { punto: v(), dedos: v(), palma: v(), apoyo: [0, 0, 0], codo: [.35 * s, -.4, -1], forma: ella.forma, ayuda: { ladea: 3 }, viaMundo: v() }, N = { codo: [.6 * sn, -1, -.5] };
  const arma = (r, [u, x, z], hacia, f) => r.set(0, u, 0).addScaledVector(hacia, x).addScaledVector(f, z);
  const o = {
    lado, ln, papa: M, nino: N, peso: 0,
    paso(dt, va) {
      o.peso = Math.min(1, Math.max(0, o.peso + (va ? 1 : -1) * dt / .8)); if (!o.peso) return; const w = o.peso * o.peso * (3 - 2 * o.peso);
      const hm = papa.huesos['arm' + lado].getWorldPosition(v()), hn = nino.huesos['arm' + ln].getWorldPosition(v()), f = papa.grupo.getWorldDirection(v()), haciaEl = v().subVectors(hn, hm).setY(0).normalize(); f.addScaledVector(haciaEl, -f.dot(haciaEl)).normalize();
      M.punto.lerpVectors(hm, hn, .47); M.punto.y = papa.grupo.position.y; M.punto.add(arma(v(), ella.lugar, haciaEl, f)).add(v(0, alto, 0)).addScaledVector(f, frente);
      M.viaMundo.copy(haciaEl).multiplyScalar(-.05).addScaledVector(f, .08); arma(M.dedos, ella.dedos, haciaEl, f).normalize(); arma(M.palma, ella.palma, haciaEl, f).normalize();
      Object.assign(N, prende({ matrixWorld: marco(lado, M) }, el, s)); brazo({ ...N, peso: w }); ponDedos(nino, ln, el.forma, w);
    },
  }; return o;
}
