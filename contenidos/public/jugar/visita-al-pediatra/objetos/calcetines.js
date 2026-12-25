// Pies con calcetines para el niño: el modelo solo trae el tobillo, porque siempre usa tenis. Van pegados a sus huesos.
//   const c = crear(nino.per);  c.ver(true) los enseña.  c.paso(dt)  c.mueve() mueve el dedito que se asoma.  c.quita() los despega del niño (al salir de la viñeta)
import * as THREE from 'three';
import { col, en, junta, bola } from '../motor/formas.js';
import { pieza } from '../motor/material.js';
// un pie es una fila de rebanadas de talón a punta: [z, medio ancho, altura de arriba]. Abajo es plano, en SUELA
export const SUELA = .017;
const CORTES = [[-.0455, .004, .036], [-.0435, .015, .05], [-.038, .0225, .06], [-.026, .0275, .071], [-.01, .029, .076], [.008, .0288, .074], [.026, .0292, .064], [.044, .032, .0535], [.06, .0352, .0465], [.074, .0362, .0425], [.086, .0345, .0395], [.0945, .029, .036], [.0995, .019, .0315], [.1015, .005, .027]];
const N = 26;
function tramo(a, b) {   // las rebanadas de la a a la b, cosidas
  const P = [], I = []; for (let i = a; i <= b; i++) { const [z, w, y] = CORTES[i], m = (y + SUELA) / 2, h = (y - SUELA) / 2, k = Math.min(1, Math.max(h / .012, .2)); for (let j = 0; j <= N; j++) { const t = j / N * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = s < 0 ? .62 : .92; P.push(w * Math.sign(c) * Math.abs(c) ** e, m + h * k * Math.sign(s) * Math.abs(s) ** (s < 0 ? .62 : 1), z); } }
  // las dos puntas del pie se cierran
  const nv = P.length / 3; if (b === CORTES.length - 1) { const [z, , y] = CORTES[b]; P.push(0, (y + SUELA) / 2, z + .0006); for (let j = 0; j < N; j++) I.push((b - a) * (N + 1) + j, (b - a) * (N + 1) + j + 1, nv); }
  for (let i = 0; i < b - a; i++) for (let j = 0; j < N; j++) { const p = i * (N + 1) + j, q = p + N + 1; I.push(p, p + 1, q, p + 1, q + 1, q); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setIndex(I); g.computeVertexNormals();
  const n = g.attributes.normal, u = (i, j) => { const x = n.getX(i) + n.getX(j), y = n.getY(i) + n.getY(j), z = n.getZ(i) + n.getZ(j), l = Math.hypot(x, y, z) || 1; for (const k of [i, j]) n.setXYZ(k, x / l, y / l, z / l); }; for (let i = 0; i <= b - a; i++) u(i * (N + 1), i * (N + 1) + N);
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); return g;
}
export function crear(per, { colores = {}, asoma = 'L' } = {}) {
  const A = per.ajustes.colores, C = { tela: A.calcetines, punta: ['#63c98f', '#3f9a72'], piel: A.piel, ...colores }, base = n => { const p = new THREE.Vector3(); for (let h = per.huesos[n]; h?.isBone; h = h.parent) p.add(h.userData.base); return p; }, pies = {}; let dedo = null, t = 0, k = 0, si = false;
  for (const [l, s] of [['L', 1], ['R', -1]]) {
    const g = new THREE.Group(), b = base('foot' + l); g.add(pieza(junta([col(tramo(0, 3), ...C.punta), col(tramo(3, 8), ...C.tela), col(tramo(8, 13), ...C.punta)]), { tinta: '#4a3f66' }));
    if (l === asoma) {   // el dedo gordo se sale por un hoyito
      dedo = new THREE.Group(); dedo.add(pieza(junta([col(en(bola(.0125, .0115, .021, 22, 16), 0, 0, .012), ...C.piel), col(en(bola(.0085, .0045, .0085, 16, 10), 0, .0082, .0215), '#fff0e4', '#ecc0a8')]), { tinta: '#6b2f35', grosor: .0014 }));
      const orilla = pieza(col(new THREE.TorusGeometry(.0128, .0021, 8, 24), '#2c7a57', '#21604a'), { tinta: '#184636', grosor: .0008 }); orilla.position.set(-s * .0165, .031, .0935); orilla.rotation.set(-.45, -s * .12, 0); dedo.position.set(-s * .0165, .0305, .088); g.add(orilla, dedo);
    }
    g.position.set(s * .064, 0, 0).sub(b); g.visible = false; per.huesos['foot' + l].add(g); pies[l] = g;
  }
  return { pies, ver(v) { si = v; for (const g of Object.values(pies)) g.visible = v; }, get visto() { return si; }, dedo, mueve() { k = 1; }, quita() { for (const g of Object.values(pies)) { g.removeFromParent(); g.traverse(m => { m.geometry?.dispose(); for (const x of [m.material].flat()) x?.dispose(); }); } },
    paso(dt) { t += dt; k *= Math.exp(-dt * .9); dedo.rotation.x = -.5 + Math.sin(t * 13) * .38 * k; dedo.rotation.y = Math.sin(t * 7) * .22 * k; } };
}
