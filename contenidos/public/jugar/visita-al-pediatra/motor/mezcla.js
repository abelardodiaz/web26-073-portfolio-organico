// Numeros que se mueven suave. Una pose o un gesto es un objeto con numeros (puede tener objetos adentro).
export const T = (a, b, t) => a + (b - a) * t, L = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), suave = t => { t = L(t); return t * t * (3 - 2 * t); };
export const plano = (o, pre = '', r = {}) => { for (const k in o) typeof o[k] === 'object' ? plano(o[k], pre + k + '.', r) : r[pre + k] = o[k]; return r; };
export const arma = f => { const r = {}; for (const k in f) { const [a, b] = k.split('.'); b ? (r[a] ||= {})[b] = f[k] : r[a] = f[k]; } return r; };
// suma(p, d, k): agrega d*k encima de p, sin borrar lo que ya habia
export function suma(p, d, k = 1) { for (const n in d) typeof d[n] === 'object' ? suma(p[n] ||= {}, d[n], k) : p[n] = (p[n] || 0) + d[n] * k; return p; }
// Resorte: cada numero persigue su meta. fuerza = que tan rapido, freno 1 = sin rebote, .6 = rebota tantito. Se puede cambiar la meta a media vuelta.
export function resorte(inicio, { fuerza = 12, freno = 1 } = {}) {
  const x = plano(inicio), v = {}; let meta = { ...x };
  return {
    fuerza, freno,
    ve(m) { meta = plano(m); for (const k in meta) if (!(k in x)) x[k] = 0; },
    salta() { for (const k in x) { x[k] = meta[k] || 0; v[k] = 0; } },
    paso(dt) { const n = Math.max(1, Math.ceil(dt / .012)), h = dt / n, w = this.fuerza; for (const k in x) { let a = x[k], b = v[k] || 0; const m = meta[k] || 0; for (let i = 0; i < n; i++) { b += (w * w * (m - a) - 2 * this.freno * w * b) * h; a += b * h; } x[k] = a; v[k] = b; } return arma(x); },
  };
}
