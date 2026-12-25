// Estetoscopio aparte: cuelga del cuello, o va en los oidos y la mano. La manguera se dobla sola en cada cuadro.
//   const est = crearEstetoscopio(doctora);  est.orejas = 0 a 1;  est.mano = 0 a 1;  est.actualiza()  (despues de pose y alcanzar)
// orejas: 0 colgado en el cuello, 1 puesto en los oidos.  mano: 0 la campana cuelga, 1 la campana en la mano.  est.lado: 'R' o 'L'.
import * as THREE from 'three';
import { materialObjeto, objeto } from '../motor/dibujo.js';
import { enMano } from '../movimientos/alcanzar.js';
import { AGARRES } from '../motor/agarres.js';
const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), L = x => Math.min(1, Math.max(0, x)), suave = t => { t = L(t); return t * t * (3 - 2 * t); };
// tubo que se vuelve a formar con cada lista de puntos, sin crear memoria nueva
function manguera(mat, radio, n = 40, k = 8) {
  const g = new THREE.BufferGeometry(), P = new THREE.BufferAttribute(new Float32Array((n + 1) * k * 3), 3), N = new THREE.BufferAttribute(new Float32Array((n + 1) * k * 3), 3), I = [];
  P.setUsage(THREE.DynamicDrawUsage); N.setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', P); g.setAttribute('normal', N);
  for (let j = 0; j < n; j++) for (let i = 0; i < k; i++) { const a = j * k + i, b = j * k + (i + 1) % k; I.push(a, b, a + k, b, b + k, a + k); } g.setIndex(I);
  const o = objeto(g, mat); o.traverse(m => m.frustumCulled = false); const c = new THREE.CatmullRomCurve3([v(), v()], false, 'centripetal'), p = v(), q = v(), t = v(), t0 = v(), u = v(), b = v(), w = v();
  o.forma = pts => {
    c.points = pts; c.getPoint(0, p); c.getPoint(.01, q); t0.subVectors(q, p).normalize(); u.set(0, 0, 1); if (Math.abs(t0.z) > .9) u.set(1, 0, 0); u.addScaledVector(t0, -u.dot(t0)).normalize();
    for (let j = 0; j <= n; j++) {
      const s = j / n; c.getPoint(s, p); c.getPoint(Math.min(1, s + .01), q); c.getPoint(Math.max(0, s - .01), t); t.subVectors(q, t).normalize(); u.addScaledVector(t, -u.dot(t)).normalize(); b.crossVectors(t, u);
      for (let i = 0; i < k; i++) { const a = i / k * Math.PI * 2; w.copy(u).multiplyScalar(Math.cos(a)).addScaledVector(b, Math.sin(a)); const e = j * k + i; N.setXYZ(e, w.x, w.y, w.z); P.setXYZ(e, p.x + w.x * radio, p.y + w.y * radio, p.z + w.z * radio); }
    } P.needsUpdate = N.needsUpdate = true;
  }; return o;
}
const torno = (pts, n = 28) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), n).rotateX(Math.PI / 2);
export const COLORES_ESTETO = { manguera: ['#4a6be0', '#2c429e'], metal: ['#f1f4fc', '#a5b0cf'], aro: ['#ffcb2e', '#ee9a2b'], membrana: ['#dfe6fa', '#aab4d6'], oliva: ['#4a5374', '#2b3150'] };
export function crearEstetoscopio(per, { colores = {}, radio = .0052, lugares = {} } = {}) {
  const C = { ...COLORES_ESTETO, ...colores }, m = k => materialObjeto(C[k], k === 'aro' ? '#7a4a10' : '#232a4a', .0012), g = new THREE.Group(), met = m('metal');
  // donde va cada parte, en medidas del personaje parado: [hueso, x, y, z]
  const R = {
    colgado: [['chest', .076, 1.115, .121], ['chest', .083, 1.2, .112], ['chest', .092, 1.275, .062], ['neck', .084, 1.334, -.02], ['neck', .046, 1.352, -.082], ['neck', -.046, 1.352, -.082], ['neck', -.084, 1.334, -.02], ['chest', -.094, 1.275, .06], ['chest', -.097, 1.2, .103], ['chest', -.101, 1.085, .116]],
    campana: ['chest', -.101, 1.035, .112], olivas: [['chest', .046, .975, .118], ['chest', .104, .975, .104]], oidos: [['head', .1085, 1.4345, .003], ['head', -.1085, 1.4345, .003]], union: ['chest', 0, 1.205, .158], ...lugares,
  };
  const tubo = manguera(m('manguera'), radio, 56), bin = [manguera(met, radio * .72, 26), manguera(met, radio * .72, 26)], oliva = [0, 1].map(() => objeto(new THREE.SphereGeometry(.0085, 14, 10), m('oliva'))), y = objeto(new THREE.CapsuleGeometry(radio * 1.5, .012, 4, 12), m('manguera'));
  const campana = new THREE.Group(); campana.name = 'campana'; // +z = lado que toca el pecho, +y = por donde sale la manguera
  campana.add(objeto(torno([[0, -.0085], [.006, -.0085], [.0085, -.006], [.016, -.0035], [.0225, .002], [.0235, .005], [.0225, .0075], [0, .0075]]), met)); const aro = objeto(new THREE.TorusGeometry(.0222, .0032, 8, 32), m('aro')); aro.position.z = .005; campana.add(aro);
  const me = objeto(torno([[0, .0085], [.018, .0085], [.0195, .0072]]), m('membrana')); me.children[1].visible = false; campana.add(me); const cue = objeto(new THREE.CylinderGeometry(.0042, .0042, .018, 10), met); cue.position.set(0, .024, -.003); campana.add(cue);
  g.add(tubo, ...bin, ...oliva, y, campana); per.grupo.add(g);
  const inv = new THREE.Matrix4(), Mx = new THREE.Matrix4(), rest = {}; let acum = n => { let b = per.huesos[n], p = v(); while (b.isBone) { p.add(b.userData.base); b = b.parent; } return p; }; for (const n of ['chest', 'neck', 'head']) rest[n] = acum(n);
  const pt = ([n, x, y, z]) => v(x, y, z).sub(rest[n]).applyMatrix4(Mx.multiplyMatrices(inv, per.huesos[n].matrixWorld));
  const e = {
    grupo: g, campana, orejas: 0, mano: 0, lado: 'R', agarre: AGARRES.campana.lugar, largo: .62,
    actualiza() {
      per.grupo.updateMatrixWorld(true); inv.copy(per.grupo.matrixWorld).invert(); const o = suave(e.orejas), ma = suave(e.mano), A = R.colgado.map(pt), M = per.huesos['hand' + e.lado];
      // campana
      const qc = per.huesos.chest.getWorldQuaternion(new THREE.Quaternion()).premultiply(per.grupo.getWorldQuaternion(new THREE.Quaternion()).invert()), pc = pt(R.campana), Mm = new THREE.Matrix4().multiplyMatrices(inv, M.matrixWorld);
      const pm = enMano(e.lado, e.agarre).applyMatrix4(Mm), z = enMano(e.lado, AGARRES.campana.frente).transformDirection(Mm), up = enMano(e.lado, AGARRES.campana.manguera).transformDirection(Mm); up.addScaledVector(z, -up.dot(z)).normalize();   // va fija a los dedos que la agarran
      const qm = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(v().crossVectors(up, z), up, z)); campana.position.lerpVectors(pc, pm, ma); campana.quaternion.copy(qc).slerp(qm, ma);
      const boca = v(0, .034, -.003).applyQuaternion(campana.quaternion).add(campana.position), dir = v(0, 1, 0).applyQuaternion(campana.quaternion);
      // manguera: de la union (donde nacen los dos tubos de metal) a la campana
      const U = A[0].clone().lerp(pt(R.union), o), n = A.length, cuelga = Math.max(.03, e.largo - U.distanceTo(boca)) * .42, B1 = U.clone().add(v(0, -.09 - cuelga * .5, .01)), B2 = boca.clone().addScaledVector(dir, .05 + cuelga * .45), pts = [U];
      for (let i = 1; i < n; i++) {
        const s = i / (n - 1), k = 1 - s, uso = v().addScaledVector(U, k * k * k).addScaledVector(B1, 3 * k * k * s).addScaledVector(B2, 3 * k * s * s).addScaledVector(boca, s * s * s);
        const col = i === n - 1 ? boca.clone() : A[i].clone().lerp(boca, ma * Math.max(0, (i - 5) / (n - 6)) * .8);           // con la campana en la mano y sin ponerselo en los oidos, solo se mueve ese lado
        pts.push(i === n - 1 ? boca.clone() : col.lerp(uso, o));
      }
      tubo.forma(pts); const baja = v().subVectors(pts[1], U).normalize(); y.position.copy(U); y.quaternion.setFromUnitVectors(v(0, 1, 0), baja);
      for (let i = 0; i < 2; i++) {
        const s = i ? -1 : 1, c = pt(R.olivas[i]), h = pt(R.oidos[i]), fin = c.clone().lerp(h, o), a = U.clone().addScaledVector(baja, -.012);
        const c1 = c.clone().lerp(A[0], .72).add(v((i ? 1 : -1) * .02, 0, .004)), c2 = c.clone().add(v((i ? 1 : -1) * .008, .03, .008)), h1 = pt(['neck', s * .052, 1.262, .125]), h2 = pt(['head', s * .112, 1.385, .032]);
        bin[i].forma([a, c1.lerp(h1, o), c2.lerp(h2, o), fin]); oliva[i].position.copy(fin);
      }
    },
  };
  return e;
}
