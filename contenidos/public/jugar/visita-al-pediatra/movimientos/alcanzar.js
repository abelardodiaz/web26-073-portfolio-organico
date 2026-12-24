// Una mano que llega sola a un punto del mundo (o sigue a otro personaje). Se llama despues de pose() y acomoda hombro, codo y muñeca.
//   const alcanza = alcanzar(per, 'R');   alcanza({ punto, dedos, palma, apoyo, codo, peso })
// punto: a donde llega (Vector3, mundo). dedos: hacia donde apuntan. palma: hacia donde mira la palma. codo: hacia donde se va el codo (en ejes del personaje).
// apoyo: que parte de la mano toca el punto [hacia los dedos, hacia el pulgar, hacia la palma], en medidas de mano. peso: 0 = pose, 1 = llega.
// Devuelve false si el punto queda demasiado lejos: entonces hay que acercar o inclinar al personaje.
import * as THREE from 'three';
const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), S = Math.SQRT1_2;
const base = (a, b) => { const c = v().crossVectors(a, b).normalize(); return new THREE.Matrix4().makeBasis(a, v().crossVectors(c, a), c); };
const giro = (a0, b0, a1, b1) => new THREE.Quaternion().setFromRotationMatrix(base(a1, b1).multiply(base(a0, b0).transpose()));
const recto = (p, eje) => p.addScaledVector(eje, -p.dot(eje)).normalize();
export function enMano(lado, [a, t, n]) { const s = lado === 'L' ? 1 : -1; return v((a - n) * S * s, -(a + n) * S, t); }   // punto de la mano -> espacio del hueso de la mano
export function alcanzar(per, lado = 'R') {
  const s = lado === 'L' ? 1 : -1, [A, F, M] = ['arm', 'fore', 'hand'].map(n => per.huesos[n + lado]), d0 = v(S * s, -S, 0), n0 = v(-S * s, -S, 0), t0 = v(0, 0, 1);
  const pon = (h, q) => { h.quaternion.copy(h.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(q)); h.updateMatrixWorld(true); };
  return ({ punto, dedos, palma, apoyo = [.08, 0, .02], codo = [.6 * s, -1, -.2], peso = 1, tuerce = .7 }) => {
    if (peso <= 0) return true; per.grupo.updateMatrixWorld(true);
    const antes = [A, F, M].map(h => h.quaternion.clone()), qg = per.grupo.getWorldQuaternion(new THREE.Quaternion()), k = per.grupo.getWorldScale(v()).x, H = A.getWorldPosition(v());
    const fd = (dedos ? v().copy(dedos) : v().subVectors(punto, H)).normalize(), pl = recto(palma ? v().copy(palma) : v(0, -1, 0), fd), qM = giro(d0, n0, fd, pl);
    const mu = v().copy(punto).sub(enMano(lado, apoyo).multiplyScalar(k).applyQuaternion(qM)), L1 = F.position.length() * k, L2 = M.position.length() * k;
    const u = mu.sub(H), largo = u.length(), d = Math.min(largo, (L1 + L2) * .995); u.normalize(); const polo = recto(v(...codo).applyQuaternion(qg), u);
    const an = Math.acos(Math.min(1, Math.max(-1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)))), d1 = v().addScaledVector(u, Math.cos(an)).addScaledVector(polo, Math.sin(an)), d2 = v().addScaledVector(u, d).addScaledVector(d1, -L1).normalize(), fl = polo.clone().negate();
    pon(A, giro(d0, t0, d1, recto(fl.clone(), d1)));
    pon(F, giro(d0, t0, d2, recto(fl.clone(), d2)).slerp(giro(d0, n0, d2, recto(pl.clone(), d2)), tuerce)); pon(M, qM);     // el antebrazo acompaña el giro de la mano
    if (peso < 1) [A, F, M].forEach((h, i) => { h.quaternion.copy(antes[i].slerp(h.quaternion, peso)); }), A.updateMatrixWorld(true);
    return largo <= L1 + L2;
  };
}
