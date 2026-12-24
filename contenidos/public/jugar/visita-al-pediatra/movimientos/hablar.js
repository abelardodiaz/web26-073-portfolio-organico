// Hablar: convierte un texto en español en formas de boca, y las va siguiendo con la voz. No necesita sonido.
import { T, L, suma } from '../motor/mezcla.js';
// forma: [medio ancho, abre, comisura, redonda]
const F = { a: [17, 20, 1, .15], e: [19, 13, 3, 0], i: [20, 8.5, 4, 0], o: [12, 16.5, 0, .95], u: [8.5, 10, 0, 1], m: [15.5, 0, 2, 0], f: [16, 2.2, 1, 0], l: [16, 7.5, 1.5, 0], s: [18, 4, 2.5, 0], r: [15, 6.5, 1, .15], _: [16, 0, 4, 0] };
const LETRA = { b: 'm', p: 'm', m: 'm', v: 'm', f: 'f', l: 'l', n: 'l', d: 'l', t: 'l', 'ñ': 'l', s: 's', z: 's', c: 's', x: 's', y: 'i', j: 'r', g: 'r', k: 'r', q: 'r', r: 'r', w: 'u' };
// devuelve { partes: [{ t0, t1, f, letra }], dura } en segundos, a ritmo normal
export function boca(texto) {
  const s = texto.toLowerCase(), P = []; let t = 0; const pon = (f, d, i, fuerza = 1) => { P.push({ t0: t, t1: t += d, f, i, fuerza }); };
  for (let i = 0; i < s.length; i++) {
    const c = s[i], n = s[i + 1] || '', base = c.normalize('NFD')[0], fin = !/[a-zñáéíóúü]/.test(n);
    if (c === 'ñ') pon('l', .06, i); else if ('aeiou'.includes(base)) { if (base === 'u' && (s[i - 1] === 'q' || s[i - 1] === 'g' && c === 'u') && /[eiéí]/.test(n)) continue; pon(base, (c !== base || fin) ? .135 : .105, i, c !== base ? 1.15 : 1); }
    else if (c === 'h' || (c === 'l' || c === 'r') && s[i - 1] === c) continue;
    else if (LETRA[c]) pon(LETRA[c], LETRA[c] === 'm' ? .075 : .055, i);
    else if (/[.?!…]/.test(c)) pon('_', i === s.length - 1 ? .12 : .36, i); else if (/[,;:]/.test(c)) pon('_', .24, i); else if (c === ' ') pon('_', .015, i);
  }
  return { partes: P, dura: t };
}
// capa de boca. di(texto) arranca; oye(i) dice "la voz ya va en la letra i"; calla() termina.
export const hablar = () => {
  let g = null, x = 0, vel = 1, k = 0, forma = [...F._], activo = false, avisa = null, fijo = false, cab = 0;
  const capa = c => {
    if (activo) { x += c.dt * vel; if (x >= g.dura) { x = g.dura; if (!fijo) capa.calla(); } if (g) avisa?.((g.partes.find(p => p.t1 > x) || g.partes.at(-1)).i); }
    k += ((activo ? 1 : 0) - k) * (1 - Math.exp(-c.dt * (activo ? 24 : 13))); if (k < .004 && !activo) return;
    const p = activo ? g.partes.find(p => p.t1 > x + .035) || { f: '_', fuerza: 1 } : { f: '_', fuerza: 1 }, m = F[p.f], r = 1 - Math.exp(-c.dt * 30), v = c.vida.voz, e = c.gesto;
    for (let i = 0; i < 4; i++) forma[i] += (m[i] - forma[i]) * r;
    const base = e.bocaC; e.bocaW = T(e.bocaW, forma[0] * T(1, v, .35), k); e.bocaA = T(e.bocaA, forma[1] * v * (p.fuerza || 1), k); e.bocaC = T(base, T(forma[2], base, .55), k); e.bocaO = T(e.bocaO, forma[3], k); e.onda *= 1 - k * .75;
    cab += (forma[1] / 20 - cab) * (1 - Math.exp(-c.dt * 9)); suma(c.pose, { cabeza: { inclina: -3.4 * cab * k, ladea: Math.sin(c.t * 2.1) * 2 * k }, pecho: { inclina: -.8 * cab * k } }); const y = cab * .22 * k; e.cejaIy += y; e.cejaDy += y;
  };
  Object.assign(capa, {
    di(texto, { velocidad = 1, letra, espera = false } = {}) { g = boca(texto); x = 0; vel = velocidad; fijo = espera; avisa = letra; activo = true; return g.dura / velocidad; },
    // la voz del telefono avisa en que palabra va: se corrige el reloj de la boca
    oye(i) { if (!activo) return; const p = g.partes.find(q => q.i >= i); if (p) { const d = p.t0 - x; x = Math.max(0, x + (Math.abs(d) > .2 ? d : d * .6)); } },
    calla() { activo = false; fijo = false; },
  });
  Object.defineProperty(capa, 'activo', { get: () => activo });   // aparte: Object.assign copiaria el valor, no el aviso vivo
  return capa;
};
