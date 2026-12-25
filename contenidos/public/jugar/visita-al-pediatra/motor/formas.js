// Formas básicas con orillas redondas para armar objetos. Cada una se pinta con col(geo, luz, sombra) y se unen con junta([...]).
import * as THREE from 'three';
const M = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion(), U = new THREE.Vector3(1, 1, 1), G = Math.PI / 180, hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
// sombra automática: el mismo color, más oscuro y tirando a morado
export const sombra = h => '#' + hex(h).map((v, i) => Math.round(v * [.80, .72, .84][i] + [6, 2, 12][i]).toString(16).padStart(2, '0')).join('');
export function col(g, luz, som = sombra(luz), linea = 1) { const n = g.attributes.position.count, a = new Uint8Array(n * 3), s = new Uint8Array(n * 3), A = hex(luz), S = hex(som); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { a[i * 3 + k] = A[k]; s[i * 3 + k] = S[k]; } g.setAttribute('aA', new THREE.BufferAttribute(a, 3, true)); g.setAttribute('aS', new THREE.BufferAttribute(s, 3, true)); g.setAttribute('aG', new THREE.BufferAttribute(new Float32Array(n).fill(linea), 1)); return g; }
export const en = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => g.applyMatrix4(M.compose(new THREE.Vector3(x, y, z), Q.setFromEuler(E.set(rx * G, ry * G, rz * G)), typeof s === 'number' ? U.clone().multiplyScalar(s) : new THREE.Vector3(...s)));
export function caja(w, h, d, r = .012, k = 3) {
  const N = 2 * k + 1, g = new THREE.BoxGeometry(1, 1, 1, N, N, N), p = g.attributes.position, n = g.attributes.normal, H = [w / 2, h / 2, d / 2]; r = Math.min(r, ...H);
  for (let i = 0; i < p.count; i++) { const q = [p.getX(i), p.getY(i), p.getZ(i)].map((v, a) => { const j = Math.round((v + .5) * N), m = j <= k ? -1 : 1, t = j <= k ? 1 - j / k : 1 - (N - j) / k; return m * (H[a] - r + r * Math.tan(t * Math.PI / 4)); }), c = q.map((v, a) => Math.min(H[a] - r, Math.max(r - H[a], v))), f = q.map((v, a) => v - c[a]), l = Math.hypot(...f) || 1; p.setXYZ(i, c[0] + f[0] / l * r, c[1] + f[1] / l * r, c[2] + f[2] / l * r); n.setXYZ(i, f[0] / l, f[1] / l, f[2] / l); }
  return g;
}
// torno: perfil [[radio, altura], ...] que gira; las esquinas se redondean solas
export function torno(perfil, seg = 28, r = .006) {
  const o = []; perfil.forEach((p, i) => { const a = perfil[i - 1], b = perfil[i + 1]; if (!a || !b) return o.push(new THREE.Vector2(...p)); const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]), k = Math.min(r, la * .45, lb * .45); for (let j = 0; j <= 3; j++) { const t = j / 3, A = [p[0] + (a[0] - p[0]) / la * k, p[1] + (a[1] - p[1]) / la * k], B = [p[0] + (b[0] - p[0]) / lb * k, p[1] + (b[1] - p[1]) / lb * k]; o.push(new THREE.Vector2(...[0, 1].map(q => (1 - t) ** 2 * A[q] + 2 * t * (1 - t) * p[q] + t * t * B[q]))); } }); return new THREE.LatheGeometry(o, seg);
}
export const cilindro = (r, h, b = .004, seg = 28, r2 = r) => torno([[0, 0], [r, 0], [r2, h], [0, h]], seg, b);
export const bola = (rx, ry = rx, rz = rx, a = 28, b = 18) => en(new THREE.SphereGeometry(1, a, b), 0, 0, 0, 0, 0, 0, [rx, ry, rz]);
export const curva = pts => new THREE.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : new THREE.Vector3(...p)), false, 'centripetal');
export const tubo = (pts, r = .008, seg = 40, lados = 10, tapas = true) => { const c = curva(pts), t = new THREE.TubeGeometry(c, seg, r, lados); return tapas ? junta([t, en(new THREE.SphereGeometry(r, 12, 8), ...c.getPoint(0)), en(new THREE.SphereGeometry(r, 12, 8), ...c.getPoint(1))]) : t; };
export function junta(gs) {
  const o = new THREE.BufferGeometry(), at = Object.keys(gs[0].attributes).filter(k => gs.every(g => g.attributes[k])); let ni = 0, nv = 0; for (const g of gs) { ni += g.index ? g.index.count : g.attributes.position.count; nv += g.attributes.position.count; }
  for (const k of at) { const a = gs[0].attributes[k], T = a.array.constructor, r = new T(nv * a.itemSize); let q = 0; for (const g of gs) { r.set(g.attributes[k].array, q); q += g.attributes[k].array.length; } o.setAttribute(k, new THREE.BufferAttribute(r, a.itemSize, a.normalized)); }
  const I = new (nv > 65535 ? Uint32Array : Uint16Array)(ni); let q = 0, b = 0; for (const g of gs) { const n = g.attributes.position.count, x = g.index; for (let i = 0; i < (x ? x.count : n); i++) I[q++] = b + (x ? x.array[i] : i); b += n; } o.setIndex(new THREE.BufferAttribute(I, 1)); return o;
}
