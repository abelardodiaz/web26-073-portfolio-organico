// Los dedos. Una forma de mano son puros ángulos en grados, así que sirve para el niño, mamá, papá, la doctora o quien venga.
//   ind, med, anu, men: [nudillo, articulación, punta, abre]     cuánto se dobla cada parte; abre: hacia el pulgar (+) o hacia el meñique (-)
//   pul: [opone, cierra, gira, nudillo, punta]                   opone: baja enfrente de la palma. cierra: se junta (+) con los dedos. gira: voltea la yema
// Para una mano nueva (señalar, taparse la cara, encogerse...) basta con agregar un renglón.
import * as THREE from 'three';
export const FORMAS = {
  abierta: { ind: [3, 4, 3, 7], med: [2, 4, 3, 1], anu: [4, 5, 3, -5], men: [6, 6, 4, -12], pul: [6, 0, 0, 4, 2] },
  suelta: { ind: [16, 20, 10, 3], med: [22, 26, 13, 0], anu: [27, 31, 15, -3], men: [31, 34, 16, -7], pul: [26, 8, 6, 10, 14] },
  puno: { ind: [78, 98, 58, 1], med: [82, 102, 60, 0], anu: [85, 102, 60, -1], men: [88, 98, 58, -3], pul: [86, -20, 45, 36, 24] },
  // gestos (movimientos/gestos.js)
  senala: { ind: [2, 4, 2, 0], med: [74, 96, 56, 0], anu: [80, 100, 58, -1], men: [84, 96, 56, -3], pul: [78, -14, 40, 34, 26] },
  ofrece: { ind: [6, 10, 6, 6], med: [10, 14, 8, 1], anu: [14, 18, 10, -5], men: [16, 20, 10, -12], pul: [4, -14, 0, 4, 4] },
  tapa: { ind: [10, 12, 8, 1], med: [10, 12, 8, 0], anu: [12, 14, 8, -1], men: [16, 16, 10, -3], pul: [20, 4, 0, 10, 8] },
  asoma: { ind: [8, 10, 6, 13], med: [8, 10, 6, 5], anu: [10, 12, 8, -6], men: [14, 16, 10, -16], pul: [12, -8, 0, 8, 6] },
};
const G = Math.PI / 180, S = Math.SQRT1_2, NOM = ['ind', 'med', 'anu', 'men'], NN = new THREE.Vector3(-S, -S, 0), D = new THREE.Vector3(S, -S, 0), YEMA = [-.62, .78];
const mz = (a, b, t) => { const r = {}; for (const k in a) r[k] = a[k].map((x, i) => x + (b[k][i] - x) * t); return r; };
// del número de siempre (0 abierta, .3 suelta, 1 puño) a una forma
export const forma = d => typeof d !== 'number' ? d.pul ? d : { ...FORMAS.suelta, ...d } : d <= .3 ? mz(FORMAS.abierta, FORMAS.suelta, Math.max(0, d) / .3) : mz(FORMAS.suelta, FORMAS.puno, (Math.min(1, d) - .3) / .7);
export const entre = (a, b, t) => mz(forma(a), forma(b), t);
// ejes de cada dedo, medidos una vez en la mano izquierda parada
const ejes = per => per.ejesDedos ||= (() => {
  const e = {}, v = () => new THREE.Vector3(), base = n => per.huesos[n]?.userData.base;
  for (const n of [...NOM, 'pul']) { const u = v().copy(base(n + '2L')).normalize(); if (n === 'pul') { const w = v().copy(base('pul3L') || u).normalize(), y = v(0, 0, 0).addScaledVector(NN, YEMA[1]); y.z += YEMA[0]; const eje = d => { const p = y.clone().addScaledVector(d, -y.dot(d)).normalize(); return v().crossVectors(d, p).normalize(); }; e.pul = { u, dobla: [eje(u), eje(w)] }; } else e[n] = { dobla: v().crossVectors(u, NN).normalize(), abre: Math.atan2(u.z, u.dot(D)) / G }; }
  return e;
})();
// ponDedos(per, lado, d, k): d = número o forma; k = cuánto (0 deja la mano como estaba, 1 la pone completa)
export function ponDedos(per, l, d, k = 1) {
  if (k <= 0) return; const f = forma(d), E = ejes(per), q = (e, g) => new THREE.Quaternion().setFromAxisAngle(e, g * G);
  const pon = (n, a) => { const h = per.huesos[n + l]; if (!h) return; if (l === 'R') { a.y *= -1; a.z *= -1; } k >= 1 ? h.quaternion.copy(a) : h.quaternion.slerp(a, k); };
  for (const n of NOM) { const [a, b, c, s] = f[n], e = E[n]; pon(n + '1', q(NN, s - e.abre).multiply(q(e.dobla, a))); pon(n + '2', q(e.dobla, b)); pon(n + '3', q(e.dobla, c)); }
  const [o, c, g, a, b] = f.pul, e = E.pul; pon('pul1', q(D, o).multiply(q(NN, -c)).multiply(q(e.u, g))); pon('pul2', q(e.dobla[0], a)); pon('pul3', q(e.dobla[1], b));
}
