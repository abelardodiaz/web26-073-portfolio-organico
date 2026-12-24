// Apoya una mano sobre el muslo y la deja ahi aunque el cuerpo respire, se asuste o brinque. Acomoda solo hombro y codo.
import * as THREE from 'three';
import { ponDedos } from '../motor/dedos.js';
import { AGARRES } from '../motor/agarres.js';
const v = () => new THREE.Vector3(), q = () => new THREE.Quaternion(), R = Math.SQRT1_2;
const base = (x, y) => new THREE.Matrix4().makeBasis(x, y, v().crossVectors(x, y));
// lugar: punto junto al muslo, contado desde la cadera de la pierna con el personaje parado (y negativo = hacia la rodilla, z = enfrente). posada: muñeca, dirección y dedos medidos contra la pierna
export function apoyar(per, { posada = AGARRES.posada.nino, lugar = posada.pos, dedos = posada.dedos, palma: haciaPalma = posada.palma, forma = posada.forma, codo = [.75, -.35, -.55] } = {}) {
  const lados = [['L', 1], ['R', -1]].map(([l, s]) => {
    const D = v().set(R * s, -R, 0), NN = v().set(-R, -R * s, 0), h = per.huesos, m = p => v().set(p[0] * s, p[1], p[2]);
    const f = m(dedos).normalize(), palma = m(haciaPalma); palma.addScaledVector(f, -palma.dot(f)).normalize();
    // en descanso: dedos hacia D, palma hacia adentro
    const de = base(D, v().set(-R * s, -R, 0)), a = base(f, palma), giro = q().setFromRotationMatrix(a.multiply(de.invert()));
    return { l, s, D, NN, arm: h['arm' + l], fore: h['fore' + l], hand: h['hand' + l], thigh: h['thigh' + l], lugar: m(lugar), polo: m(codo).normalize(), giro, a: h['fore' + l].position.length(), b: h['hand' + l].position.length() };
  });
  return (peso = 1) => {
    if (peso <= 0) return; per.grupo.updateMatrixWorld(true); const qg = per.grupo.getWorldQuaternion(q());
    for (const o of lados) {
      const S = o.arm.getWorldPosition(v()), W = o.thigh.localToWorld(o.lugar.clone()), d = W.clone().sub(S), l = Math.min(d.length(), (o.a + o.b) * .995); d.normalize();
      const polo = o.polo.clone().applyQuaternion(qg); polo.addScaledVector(d, -polo.dot(d)).normalize();
      const c = (o.a * o.a + l * l - o.b * o.b) / (2 * o.a * l), al = Math.sqrt(Math.max(0, 1 - c * c)), E = S.clone().addScaledVector(d, o.a * c).addScaledVector(polo, o.a * al), W2 = S.clone().addScaledVector(d, l);
      const u = E.clone().sub(S).normalize(), w = W2.sub(E).normalize(), eje = v().crossVectors(u, w).normalize();
      const Q = q().setFromRotationMatrix(base(u, eje).multiply(base(o.D, o.NN).invert())), cod = q().setFromAxisAngle(o.NN, Math.acos(Math.min(1, Math.max(-1, u.dot(w)))));
      const la = o.arm.parent.getWorldQuaternion(q()).invert().multiply(Q); o.arm.quaternion.slerp(la, peso); o.fore.quaternion.slerp(cod, peso);
      const mano = o.thigh.getWorldQuaternion(q()).multiply(o.giro); o.hand.quaternion.slerp(Q.multiply(cod).invert().multiply(mano), peso); ponDedos(per, o.l, forma, peso); o.arm.updateMatrixWorld(true);
    }
  };
}
