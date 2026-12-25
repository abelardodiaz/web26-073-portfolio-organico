// Lleva una mano desde donde esté hasta su punto por un camino en el aire, sin brincos y rodeando lo que haya en medio.
// (alcanzar.js mezcla ángulos; entre posturas muy distintas eso da giros raros, por eso aquí se mezcla el lugar, la dirección de la mano y el codo.)
import * as THREE from 'three';
import { alcanzar, enMano } from '../movimientos/alcanzar.js';
import { L, suave } from '../motor/mezcla.js';
const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), q = () => new THREE.Quaternion(), S = Math.SQRT1_2;
const base = (a, b) => { const c = v().crossVectors(a, b).normalize(); return new THREE.Matrix4().makeBasis(a, v().crossVectors(c, a), c); }, recto = (p, e) => p.addScaledVector(e, -p.dot(e)).normalize();
export function viajar(per, lado) {
  const alcanza = alcanzar(per, lado), s = lado === 'L' ? 1 : -1, H = per.huesos, d0 = v(S * s, -S, 0), n0 = v(-S * s, -S, 0), de0 = base(d0, n0).transpose();
  // o: lo mismo que alcanzar(), más viaMundo (cuánto se desvía a medio camino) y medio: { dedos, palma }, por dónde da la vuelta la mano si gira mucho (a menos de unos 130° del principio y del final: con casi media vuelta, cualquier movimiento chiquito cambia el camino corto de lado y la mano brinca). w: 0 = como estaba, 1 = llegó
  return (o, w) => {
    if (w <= 0) return true; if (w >= 1) return alcanza({ ...o, peso: 1 }); per.grupo.updateMatrixWorld(true);
    const Q0 = H['hand' + lado].getWorldQuaternion(q()), M = H['hand' + lado].getWorldPosition(v()), A = H['arm' + lado].getWorldPosition(v()), E = H['fore' + lado].getWorldPosition(v()), k = per.grupo.getWorldScale(v()).x, inv = per.grupo.getWorldQuaternion(q()).invert();
    const mira = o => { const fd = v().copy(o.dedos).normalize(); return q().setFromRotationMatrix(base(fd, recto(v().copy(o.palma), fd)).multiply(de0)); }, Q1 = mira(o), Qm = o.medio && mira(o.medio), Q = Qm ? Q0.clone().slerp(Qm, w).slerp(Qm.clone().slerp(Q1, w), w) : Q0.clone().slerp(Q1, w), ap = o.apoyo || [.08, 0, .02];
    const punto = M.clone().add(enMano(lado, ap).multiplyScalar(k).applyQuaternion(Q0)).lerp(o.punto, w); if (o.viaMundo) punto.addScaledVector(o.viaMundo, Math.sin(Math.PI * w));
    const u = M.clone().sub(A).normalize(), c0 = E.sub(A).addScaledVector(u, -E.dot(u)); c0.normalize().applyQuaternion(inv); const c1 = v(...o.codo).normalize(), codo = c0.lerp(c1, w);
    return alcanza({ ...o, punto, dedos: d0.clone().applyQuaternion(Q), palma: n0.clone().applyQuaternion(Q), codo: codo.toArray(), peso: suave(L(w * 5)) });
  };
}
