// Gestos de cariño: dónde pone la mano el papá sobre el niño. Todo va pegado a los huesos del niño: si él respira o brinca, la mano lo sigue.
// Los puntos están en medidas del niño PARADO en su archivo (metros) y para su lado izquierdo (+x); del otro lado se reflejan solos.
import * as THREE from 'three';
import { AGARRES, prende } from '../motor/agarres.js';
const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
// base de un hueso con el personaje parado
const enReposo = b => { const p = v(); for (let h = b; h && h.isBone; h = h.parent) p.add(h.userData.base); return p; };
// agarre: muñeca, dirección y dedos ya medidos contra su cuerpo (motor/agarres.js); el que no lo trae usa punto, dedos, palma y cierra.
// lado: 'cerca' (el del papá) o 'lejos'. punto, dedos (hacia dónde apuntan), palma (hacia dónde mira): en ejes del hueso del niño.
// apoyo: qué parte de su mano toca. cierra: dedos (0 abiertos, 1 puño). ayuda: lo que se inclina él para alcanzar.
export const GESTOS = {
  hombro: { hueso: 'chest', lado: 'cerca', agarre: AGARRES.hombro.papa, codo: [.12, -.83, -1.68], ayuda: { ladea: 9, inclina: -4 } },
  abrazo: { hueso: 'chest', lado: 'lejos', punto: [.15, .785, -.034], dedos: [.28, -.83, .74], palma: [-.88, .07, .38], apoyo: [.05, 0, .024], cierra: .2, codo: [1.55, .21, -1.79], ayuda: { ladea: 9, inclina: -4 } },
  cabeza: { hueso: 'head', lado: 'cerca', punto: [.058, 1.188, -.014], dedos: [-1.24, -.15, .12], palma: [.22, -1.05, .05], apoyo: [.06, 0, .018], cierra: .14, codo: [-.78, .79, -1.19], ayuda: { ladea: 6 }, acaricia: .022 },
  mano: { mano: true, lado: 'cerca', agarre: AGARRES.encima.papa, codo: [.84, -.21, .86], ayuda: { inclina: 4 } },
};
export function sobre(nino, nombre, papa) {
  const g = GESTOS[nombre], hu = nino.huesos, a = v(), b = v(), c = v(), base = {}, r = { punto: v(), dedos: v(), palma: v(), apoyo: g.apoyo || [.045, 0, .014], codo: null, cierra: g.cierra, ayuda: g.ayuda, forma: g.agarre?.forma };
  papa.grupo.updateMatrixWorld(true); nino.grupo.updateMatrixWorld(true);
  papa.grupo.worldToLocal(nino.grupo.getWorldPosition(a)); r.lado = a.x >= 0 ? 'L' : 'R'; const sm = a.x >= 0 ? 1 : -1; r.codo = [g.codo[0] * sm, g.codo[1], g.codo[2]];
  papa.grupo.getWorldPosition(b); const dl = hu.armL.getWorldPosition(v()).distanceTo(b), dr = hu.armR.getWorldPosition(v()).distanceTo(b), s = (dl < dr) === (g.lado === 'cerca') ? 1 : -1, l = s > 0 ? 'L' : 'R';
  const hueso = hu[g.mano ? 'hand' + l : g.hueso]; if (!g.mano && !g.agarre) base.r = enReposo(hueso); let t = 0;
  // se llama en cada cuadro, después de mover al niño
  r.sigue = dt => {
    t += dt; nino.grupo.updateMatrixWorld(true);
    if (g.agarre) { const o = prende(hueso, g.agarre, s); r.punto.copy(o.punto); r.dedos.copy(o.dedos); r.palma.copy(o.palma); r.apoyo = o.apoyo; }
    else if (g.mano) {   // encima de la mano que él tiene en la pierna
      const q = hueso.getWorldQuaternion(new THREE.Quaternion()), k = Math.SQRT1_2, d = c.set(k * s, -k, 0).applyQuaternion(q).clone(), n = v(-k * s, -k, 0).applyQuaternion(q);     // dedos y palma de él
      hueso.getWorldPosition(r.punto).addScaledVector(d, .036).addScaledVector(n, -.0125); r.palma.copy(n); papa.grupo.getWorldDirection(b); r.dedos.copy(d).addScaledVector(b, .35).normalize();
    } else {
      const m = g.acaricia ? Math.sin(t * 2.4) * g.acaricia : 0; hueso.localToWorld(r.punto.set(g.punto[0] * s, g.punto[1], g.punto[2]).sub(base.r).add(a.set(m * .4 * s, -Math.abs(m) * .12, m)));
      r.dedos.set(g.dedos[0] * s, g.dedos[1], g.dedos[2]).transformDirection(hueso.matrixWorld); r.palma.set(g.palma[0] * s, g.palma[1], g.palma[2]).transformDirection(hueso.matrixWorld);
    } return r;
  }; r.sigue(0); return r;
}
