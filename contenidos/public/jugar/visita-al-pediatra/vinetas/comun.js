// Lo que comparten las viñetas: poner muebles, montar personajes, brinquitos al tocar y cosas pendientes por tiempo.
import * as THREE from 'three';
import { crearActor } from '../motor/actor.js';
import { hablar } from '../movimientos/hablar.js';
import { mirar } from '../movimientos/vida.js';
import { mirarA } from '../doctora/movimientos.js';
export const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const G = Math.PI / 180;
// muebles: { nombre: [módulo, x, y, z, giro, opciones] }
export function amuebla(cuadro, muebles) { const cosas = {}; for (const [n, [m, x, y, z, g = 0, op]] of Object.entries(muebles)) { const o = cosas[n] = m.crear(op); o.grupo.position.set(x, y, z); o.grupo.rotation.y = g * G; cuadro.pon(o); } return cosas; }
// monta un personaje { per, datos, puntos, tela } y le da vida. punto([hueso, x, y, z]) = lugar del cuerpo, medido parado, llevado al mundo.
export function monta(cuadro, p, { x, z, giro, postura, capas = [], despues, quieto }) {
  const g = p.per.grupo, base = Object.fromEntries(p.datos.huesos.map(h => [h.n, h.r])), boca = hablar(), ojos = mirar(), ve = mirarA(p.per); g.position.set(x, 0, z); g.rotation.set(0, giro * G, 0); cuadro.pon(g);
  const a = crearActor(p.per, { postura, capas: [...capas, ojos, ve, boca], despues, quieto }), paso = a.paso; let primera = true;
  return Object.assign(a, { boca, ojos, ve, ficha: p, cuerpo: g, punto: ([h, a, b, c]) => p.per.huesos[h].localToWorld(v(a - base[h][0], b - base[h][1], c - base[h][2])), mira: q => { ve.a = q; },
    paso(dt) { const c = paso(dt); if (p.tela && (c || primera)) { p.per.cara(p.tela.c); p.tela.t.needsUpdate = true; primera = false; } g.updateMatrixWorld(true); return c; } });
}
// monta a mamá, papá u otro adulto que ya trae sus movimientos en p.m (sienta, toca, deLaMano, mira...)
export function montaAdulto(cuadro, p, { x, z, giro }) {
  const m = p.m, g = m.grupo, base = Object.fromEntries(p.datos.huesos.map(h => [h.n, h.r])); g.position.set(x, 0, z); g.rotation.set(0, giro * G, 0); cuadro.pon(g); g.updateMatrixWorld(true);
  return { m, per: p.per, ficha: p, cuerpo: g, boca: m.voz, ojos: { ve() { } }, t: 0, siente: n => m.siente(n), get expresion() { return m.actor.expresion; }, mira: (q, c) => m.mira(q, c), punto: ([h, a, b, c]) => p.per.huesos[h].localToWorld(v(a - base[h][0], b - base[h][1], c - base[h][2])), paso(dt) { this.t += dt; m.paso(dt); g.updateMatrixWorld(true); } };
}
// alguien que habla sin verse (la voz detrás de la puerta). punto: a dónde apunta el globo.
export function voz(donde) { const boca = hablar(), c = { t: 0, pose: {}, gesto: { bocaW: 0, bocaA: 0, bocaC: 0, bocaO: 0, onda: 0, cejaIy: 0, cejaDy: 0 }, vida: { voz: 1 } }; return { boca, expresion: 'tranquilo', siente(n) { this.expresion = n; }, ojos: { ve() { } }, t: 0, ficha: { puntos: { sobreCabeza: 0, boca: 0 } }, punto: donde, paso(dt) { this.t += dt; boca({ ...c, dt, t: this.t }); } }; }
// luego(s, f): hace f dentro de s segundos. borra() quita lo pendiente.
export function agenda() { let t = 0, L = []; return { get t() { return t; }, luego(s, f) { L.push([t + s, f]); }, borra() { L = []; }, paso(dt) { t += dt; const ya = L.filter(c => c[0] <= t); L = L.filter(c => c[0] > t); for (const c of ya) c[1](); } }; }
// brinquito de un objeto cuando lo tocan. Respeta el giro y el tamaño que tenía.
export function brincos(cosas) { const B = {}; let t = 0; return { toca(n) { const g = cosas[n].grupo; B[n] ||= { k: 0, z: g.rotation.z, s: g.scale.x }; B[n].k = 1; return true; }, paso(dt) { t += dt; for (const n in B) { const b = B[n], g = cosas[n].grupo; b.k *= Math.exp(-dt * 3.4); const s = 1 + Math.abs(Math.sin(t * 11)) * .07 * b.k; g.rotation.z = b.z + Math.sin(t * 17) * .13 * b.k; g.scale.set(b.s / s, b.s * s, b.s / s); if (b.k < .01) { g.rotation.z = b.z; g.scale.setScalar(b.s); delete B[n]; } } } }; }
export const suave = (a, b, vel, dt) => a + (b - a) * (1 - Math.exp(-dt * vel));
