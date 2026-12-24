// Gestos de cariño: dónde pone la mano la mamá sobre el niño. Todo va pegado a los huesos del niño: si él respira o brinca, la mano lo sigue.
// Los puntos están en medidas del niño PARADO en su archivo (metros) y para su lado izquierdo (+x); del otro lado se reflejan solos.
import * as THREE from 'three';
import { AGARRES, prende } from '../motor/agarres.js';
const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
// base de un hueso con el personaje parado
const enReposo = b => { const p = v(); for (let h = b; h && h.isBone; h = h.parent) p.add(h.userData.base); return p; };
// via: por dónde entra y sale la mano, para no atravesarlo: [hacia él, arriba, al frente], en metros.
// agarre: muñeca, dirección y dedos ya medidos contra su cuerpo (motor/agarres.js); el que no lo trae usa punto, dedos, palma y cierra.
// lado: 'cerca' (el de ella) o 'lejos'. punto, dedos (hacia dónde apuntan), palma (hacia dónde mira): en ejes del hueso del niño.
// apoyo: qué parte de su mano toca. cierra: dedos (0 abiertos, 1 puño). ayuda: lo que se inclina ella para alcanzar.
export const GESTOS = {
  hombro: { via: [-.12, .16, .1], hueso: 'chest', lado: 'cerca', agarre: AGARRES.hombro.mama, codo: [.05, -1.1, -.36], ayuda: { ladea: 5 } },
  cabeza: { tarda: 1.1, via: [-.07, .06, .15], hueso: 'head', lado: 'cerca', punto: [.0, 1.195, -.002], dedos: [-.96, -.04, .37], palma: [.09, -1.1, -.55], apoyo: [.06, 0, .016], cierra: .14, codo: [-.1, .87, -.19], codoPie: [.8, -.5, -.8], ayuda: { ladea: 3 }, acaricia: .022 },
  mano: { via: [-.1, .12, .1], mano: true, lado: 'cerca', agarre: AGARRES.encima.mama, codo: [.14, -.64, .32], ayuda: { ladea: 3, inclina: 4 } },
};
export function sobre(nino, nombre, mama) {
  const g = GESTOS[nombre], hu = nino.huesos, a = v(), b = v(), base = {}, r = { punto: v(), dedos: v(), palma: v(), apoyo: g.apoyo || [.045, 0, .014], codo: null, cierra: g.cierra, ayuda: g.ayuda, forma: g.agarre?.forma, via: g.via, tarda: g.tarda, viaMundo: v() };
  mama.grupo.updateMatrixWorld(true); nino.grupo.updateMatrixWorld(true);
  mama.grupo.worldToLocal(nino.grupo.getWorldPosition(a)); r.lado = a.x >= 0 ? 'L' : 'R'; const sm = a.x >= 0 ? 1 : -1; const abajo = mama.huesos.armL.getWorldPosition(v()).y - hu.head.getWorldPosition(v()).y > .2, cod = abajo && g.codoPie || g.codo; r.codo = [cod[0] * sm, cod[1], cod[2]];   // si él le queda abajo, el codo va hacia atrás
  mama.grupo.getWorldPosition(b); const dl = hu.armL.getWorldPosition(v()).distanceTo(b), dr = hu.armR.getWorldPosition(v()).distanceTo(b), s = (dl < dr) === (g.lado === 'cerca') ? 1 : -1, l = s > 0 ? 'L' : 'R';
  const hueso = hu[g.mano ? 'hand' + l : g.hueso]; if (!g.mano && !g.agarre) base.r = enReposo(hueso); let t = 0;
  // se llama en cada cuadro, después de mover al niño
  r.sigue = dt => {
    t += dt; nino.grupo.updateMatrixWorld(true); r.viaMundo.set(g.via[0] * sm, g.via[1], g.via[2]).applyQuaternion(mama.grupo.getWorldQuaternion(new THREE.Quaternion()));
    if (g.agarre) { const o = prende(hueso, g.agarre, s); r.punto.copy(o.punto); r.dedos.copy(o.dedos); r.palma.copy(o.palma); r.apoyo = o.apoyo; }
    else if (g.mano) {   // encima de la mano que él tiene en la pierna
      const q = hueso.getWorldQuaternion(new THREE.Quaternion()), k = Math.SQRT1_2, d = v(k * s, -k, 0).applyQuaternion(q), n = v(-k * s, -k, 0).applyQuaternion(q);     // dedos y palma de él
      hueso.getWorldPosition(r.punto).addScaledVector(d, .036).addScaledVector(n, -.0125); r.palma.copy(n); const e = g.dedosM; r.dedos.set(e[0] * sm, e[1], e[2]).transformDirection(mama.grupo.matrixWorld);
    } else {
      const m = g.acaricia ? Math.sin(t * 2.4) * g.acaricia : 0; hueso.localToWorld(r.punto.set(g.punto[0] * s, g.punto[1], g.punto[2]).sub(base.r).add(a.set(m * .4 * s, -Math.abs(m) * .12, m)));
      r.dedos.set(g.dedos[0] * s, g.dedos[1], g.dedos[2]).transformDirection(hueso.matrixWorld); r.palma.set(g.palma[0] * s, g.palma[1], g.palma[2]).transformDirection(hueso.matrixWorld);
    } return r;
  }; r.sigue(0); return r;
}
